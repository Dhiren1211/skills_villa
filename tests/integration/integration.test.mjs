// Integration: CLI end to end, installation into temporary agent homes,
// installed-skill detection, report verification and plugin manifests.
// Nothing here touches the real home directory: SKILLSVILLA_SCAN_HOME points
// every user-scope path at a temporary folder.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { p, readJson, parseFrontmatter } from '../../lib/util.mjs';
import { verifyReport } from '../../lib/report.mjs';
import { plan } from '../../lib/planner.mjs';

const CLI = p('bin', 'skillsvilla.mjs');
const tmp = (name) => fs.mkdtempSync(path.join(os.tmpdir(), `sv-${name}-`));

function run(args, { home, cwd } = {}) {
  const r = spawnSync(process.execPath, [CLI, ...args], {
    encoding: 'utf8',
    cwd: cwd || p(),
    env: { ...process.env, SKILLSVILLA_SCAN_HOME: home || tmp('home') },
  });
  return { code: r.status, out: r.stdout + r.stderr };
}

test('CLI: help, search, show, checklist, plan --json', () => {
  assert.equal(run(['help']).code, 0);
  const s = run(['search', 'keyword research for seo']);
  assert.equal(s.code, 0);
  assert.match(s.out.split('\n')[0], /keyword-research/);
  const sh = run(['show', 'accessibility']);
  assert.match(sh.out, /SKILL\.md: .*accessibility[\\/]SKILL\.md/);
  const ext = run(['show', 'ppt-master:ppt-master']);
  assert.match(ext.out, /NOT bundled/);
  const cl = run(['checklist', 'testing-strategy']);
  assert.equal(cl.code, 0);
  assert.match(cl.out, /- \[ \]/);
  const pl = run(['plan', 'Design a premium SaaS dashboard.', '--json']);
  const json = JSON.parse(pl.out);
  assert.deepEqual(json.skills.map(s => s.id).sort(), ['accessibility', 'design-system', 'ui-ux-design']);
  for (const s of json.skills) assert.ok(fs.existsSync(s.readable_path), s.readable_path);
});

test('CLI: unknown command and unknown skill fail with non-zero exit', () => {
  assert.notEqual(run(['nope']).code, 0);
  assert.notEqual(run(['show', 'no-such-skill']).code, 0);
});

test('install (project scope) copies core skills with a home marker; status detects them', () => {
  const project = tmp('project');
  const home = tmp('home');
  const r = run(['install', '--agent', 'claude-code', '--scope', 'project', '--project', project], { home });
  assert.equal(r.code, 0, r.out);
  for (const id of ['skillsvilla-orchestrator', 'skillsvilla-skill-generator']) {
    const dir = path.join(project, '.claude', 'skills', id);
    const { data } = parseFrontmatter(fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8'));
    assert.equal(data.name, id);
    assert.equal(fs.readFileSync(path.join(dir, '.skillsvilla-home'), 'utf8').trim(), p());
    assert.ok(fs.existsSync(path.join(dir, 'references')));
  }
  // The recorded home really contains the planner the installed skill tells agents to run.
  assert.ok(fs.existsSync(path.join(p(), 'bin', 'skillsvilla.mjs')));
  const st = run(['status', '--project', project, '--json'], { home });
  const found = JSON.parse(st.out);
  assert.ok(found['skillsvilla-orchestrator'][0].agents.includes('claude-code'));
  // The plan reports the install location for selected skills too.
  const pl = run(['install', '--agent', 'claude-code', '--scope', 'project', '--project', project, '--skills', 'accessibility'], { home });
  assert.equal(pl.code, 0);
  const planned = JSON.parse(run(['plan', 'Run an accessibility audit for WCAG', '--json', '--project', project], { home }).out);
  assert.ok(planned.skills.find(s => s.id === 'accessibility').installed_in.some(x => /claude-code:project/.test(x)));
});

test('install (user scope) per agent goes to that agent\'s documented folder', () => {
  const expected = { 'claude-code': '.claude/skills', codex: '.agents/skills', cursor: '.cursor/skills', agents: '.agents/skills' };
  for (const [agent, rel] of Object.entries(expected)) {
    const home = tmp(agent);
    const r = run(['install', '--agent', agent], { home });
    assert.equal(r.code, 0, r.out);
    assert.ok(fs.existsSync(path.join(home, rel, 'skillsvilla-orchestrator', 'SKILL.md')), `${agent} -> ${rel}`);
  }
});

test('dry run changes nothing; re-install updates; foreign skills are never overwritten', () => {
  const home = tmp('home');
  const dry = run(['install', '--agent', 'cursor', '--dry-run'], { home });
  assert.match(dry.out, /\[dry run\]/);
  assert.ok(!fs.existsSync(path.join(home, '.cursor')));

  assert.equal(run(['install', '--agent', 'cursor'], { home }).code, 0);
  assert.match(run(['install', '--agent', 'cursor'], { home }).out, /update\s+skillsvilla-orchestrator/);

  // A user's own skill with a colliding name must be left alone.
  const foreign = path.join(home, '.cursor', 'skills', 'accessibility');
  fs.mkdirSync(foreign, { recursive: true });
  fs.writeFileSync(path.join(foreign, 'SKILL.md'), '---\nname: accessibility\ndescription: mine\n---\n');
  const r = run(['install', '--agent', 'cursor', '--skills', 'accessibility'], { home });
  assert.equal(r.code, 2);
  assert.match(r.out, /skip-foreign/);
  assert.match(fs.readFileSync(path.join(foreign, 'SKILL.md'), 'utf8'), /description: mine/);

  // Uninstall removes only SkillsVilla-marked folders.
  const un = run(['uninstall', '--agent', 'cursor'], { home });
  assert.equal(un.code, 0);
  assert.ok(!fs.existsSync(path.join(home, '.cursor', 'skills', 'skillsvilla-orchestrator')));
  assert.ok(fs.existsSync(path.join(foreign, 'SKILL.md')));
});

test('install refuses scan-only and unknown agents', () => {
  assert.notEqual(run(['install', '--agent', 'gemini']).code, 0);
  assert.notEqual(run(['install', '--agent', 'nonsense']).code, 0);
});

test('scaffolded skills fail validation until filled in', () => {
  // Scaffold into a throwaway copy of the repo so the real tree is untouched.
  const copy = tmp('repo');
  for (const d of ['bin', 'lib', 'catalog', 'templates', 'core', 'generators', 'skills', 'workflows']) fs.cpSync(p(d), path.join(copy, d), { recursive: true });
  const cli = path.join(copy, 'bin', 'skillsvilla.mjs');
  const exec = (args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', cwd: copy });
  assert.equal(exec(['new', 'webgpu-shader-pipeline', '--category', 'development', '--generated']).status, 0);
  const v = exec(['validate']);
  assert.notEqual(v.status, 0);
  assert.match(v.stdout, /webgpu-shader-pipeline.*placeholders/);
  assert.notEqual(exec(['new', 'Bad Name', '--category', 'development']).status, 0);
  assert.notEqual(exec(['new', 'x-y', '--category', 'no-such-category']).status, 0);
});

test('verify-report accepts honest reports and rejects impossible claims', () => {
  const installed = new Map();
  const honest = [
    'Skills used: ui-ux-design (read SKILL.md), design-system (read SKILL.md), accessibility (read SKILL.md + references)',
    'Unavailable: none',
    'Validation: all checklists passed',
    'Limitations: none',
  ].join('\n');
  const planA = plan('Design a premium SaaS dashboard.', { scan: false });
  const ok = verifyReport(honest, { plan: planA, installed });
  assert.equal(ok.ok, true, ok.errors.join('\n'));
  assert.deepEqual(ok.warnings, []);

  const invented = verifyReport('Skills used: webgpu-shader-pipeline (read SKILL.md)\nValidation: ok\nLimitations: none', { installed });
  assert.equal(invented.ok, false);
  assert.match(invented.errors[0], /does not exist/);

  const external = verifyReport('Skills used: ppt-master:ppt-master (read SKILL.md)\nValidation: ok\nLimitations: none', { installed });
  assert.equal(external.ok, false);
  assert.match(external.errors[0], /not installed/);

  const vague = verifyReport('Skills used: copywriting\nValidation: ok\nLimitations: none', { installed, plan: planA });
  assert.equal(vague.ok, true);
  assert.ok(vague.warnings.some(w => /without saying its SKILL.md was read/.test(w)));
  assert.ok(vague.warnings.some(w => /not selected by the plan/.test(w)));

  const planH = plan('Create an advanced WebGPU shader pipeline.', { scan: false });
  const silent = verifyReport('Skills used: none\nValidation: n/a\nLimitations: general knowledge', { plan: planH, installed });
  assert.ok(silent.warnings.some(w => /missing expertise/.test(w)));
});

test('CLI verify-report exit codes', () => {
  const dir = tmp('report');
  const good = path.join(dir, 'good.md');
  const bad = path.join(dir, 'bad.md');
  fs.writeFileSync(good, 'Skills used: copywriting (read SKILL.md)\nValidation: ok\nLimitations: none\n');
  fs.writeFileSync(bad, 'Skills used: imaginary-skill (read SKILL.md)\n');
  assert.equal(run(['verify-report', good, '--query', 'Write a cold email for our product']).code, 0);
  assert.equal(run(['verify-report', bad]).code, 1);
});

test('Claude Code plugin manifests are consistent with the repository', () => {
  const plugin = readJson(p('.claude-plugin', 'plugin.json'));
  const market = readJson(p('.claude-plugin', 'marketplace.json'));
  assert.equal(plugin.name, 'skillsvilla');
  assert.equal(market.plugins[0].name, plugin.name);
  for (const dir of plugin.skills) {
    const abs = p(dir);
    const skills = fs.readdirSync(abs).filter(d => fs.existsSync(path.join(abs, d, 'SKILL.md')));
    assert.ok(skills.length >= 1, `${dir} contains skills`);
  }
  assert.equal(plugin.version, readJson(p('package.json')).version);
});

test('orchestrator home resolution: ../../bin exists relative to core skill', () => {
  const skillDir = p('core', 'skillsvilla-orchestrator');
  assert.ok(fs.existsSync(path.join(skillDir, '..', '..', 'bin', 'skillsvilla.mjs')));
});
