#!/usr/bin/env node
// SkillsVilla CLI: discovery, planning, validation and installation.
import fs from 'node:fs';
import { ROOT } from '../lib/util.mjs';
import { loadAll, findSkill, absPath, writeCatalog, buildCatalog } from '../lib/catalog.mjs';
import { SkillIndex } from '../lib/search.mjs';
import { plan } from '../lib/planner.mjs';
import { extractSection, readJson, p, parseFrontmatter } from '../lib/util.mjs';
import { scanInstalled, AGENTS } from '../lib/agents.mjs';
import { install, uninstall } from '../lib/install.mjs';
import { validateRepo, checkDuplicates } from '../lib/validate.mjs';
import { indexUpstream } from '../lib/upstream.mjs';
import { scaffold } from '../lib/scaffold.mjs';
import { verifyReport } from '../lib/report.mjs';

const HELP = `SkillsVilla — skill discovery, routing and orchestration

Usage: skillsvilla <command> [options]

Discovery (metadata only; cheap on context)
  search <query>            Rank catalog skills for a query
      --external            include third-party (upstream) skills
      --limit N             number of results (default 8)
  plan <query>              Full execution plan: skills, order, handoffs, conflicts, gaps
      --no-external         do not suggest external candidates
      --project DIR         project directory to scan for installed skills
  show <id>                 Metadata and file paths of one skill
      --body                also print the full SKILL.md (discovery level 3)
  checklist <id>            Print a skill's Quality Checklist
  list [--category C]       Categories and skills
  status [--project DIR]    Skills actually installed for each agent (read-only scan)
  verify-report <file>      Check an agent's skill report for impossible claims
      --query "<request>"   also compare against the plan for this request
  home                      Print the SkillsVilla home directory

Installation (SkillsVilla's own skills only; never downloads)
  install --agent <${Object.keys(AGENTS).filter(a => !AGENTS[a].scanOnly).join('|')}>
      --scope user|project  (default user)   --project DIR
      --skills core|all|id,id  (default core)   --dry-run
  uninstall --agent <agent> [--scope ...] [--dry-run]

Maintenance
  new <name> --category C [--generated]   Scaffold a skill from templates/
  build-catalog [--check]                 Regenerate catalog/skills.json
  validate                                Validate skills, catalog, workflows, docs
  check-duplicates                        Detect duplicate / overlapping skills
  index-upstream <source-id> <clone-dir>  Index a local clone of a registered source

Global: --json for machine-readable output.`;

function parseArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      if (v !== undefined) flags[k] = v;
      else if (i + 1 < argv.length && !argv[i + 1].startsWith('--') && ['limit', 'project', 'agent', 'scope', 'skills', 'category', 'query'].includes(k)) flags[k] = argv[++i];
      else flags[k] = true;
    } else positional.push(a);
  }
  return { flags, positional };
}

const out = (s = '') => process.stdout.write(s + '\n');
const json = (o) => out(JSON.stringify(o, null, 2));

function printPlan(r) {
  out(`Request: ${r.query}`);
  out(`Mode: ${r.mode}`);
  if (r.mode === 'direct' || r.mode === 'empty') { r.next_steps.forEach(s => out(`  - ${s}`)); return; }
  if (r.workflows.length) out(`Workflows: ${r.workflows.map(w => `${w.id} (trigger "${w.trigger}")`).join('; ')}`);
  if (r.skills.length) {
    out('\nSelected skills:');
    for (const s of r.skills) {
      const inst = s.installed_in.length ? `installed: ${s.installed_in.join(', ')}` : 'not installed in any agent; readable from SkillsVilla home';
      out(`  - ${s.id} [${s.category}${s.phase ? ', ' + s.phase : ''}] ${s.score != null ? 'score ' + s.score : ''}`);
      out(`      why: ${s.reasons.join(' | ')}`);
      out(`      read: ${s.readable_path}`);
      out(`      ${inst}`);
    }
    out('\nExecution order:');
    for (const st of r.stages) out(`  ${st.stage}. ${st.skills.join(', ')}${st.parallel_ok ? '   (independent: may run in parallel if the host supports it)' : ''}`);
  }
  if (r.handoffs.length) { out('\nHandoffs:'); r.handoffs.forEach(h => out(`  - ${h.from} -> ${h.to}: ${h.artifact}`)); }
  if (r.user_inputs.length) { out('\nNeeded from user/project:'); r.user_inputs.forEach(u => out(`  - ${u.artifact} (for ${u.needed_by})`)); }
  if (r.conflicts.length) { out('\nConflicts:'); r.conflicts.forEach(c => out(`  - ${c.between.join(' vs ')}: ${c.topic}\n      resolution: ${c.resolution}`)); }
  if (r.also_relevant.length) { out('\nAlso relevant (not selected):'); r.also_relevant.forEach(a => out(`  - ${a.id} (${a.why})`)); }
  out(`\nCoverage: ${Math.round(r.gaps.coverage * 100)}%${r.gaps.uncovered_terms.length ? ` (uncovered: ${r.gaps.uncovered_terms.join(', ')})` : ''}`);
  if (r.gaps.missing_expertise) out('MISSING EXPERTISE: the catalog does not cover this request well.');
  if (r.gaps.installed_candidates?.length) {
    out('Installed skills outside the catalog that may cover the gap:');
    r.gaps.installed_candidates.forEach(c => out(`  - ${c.id}  ${c.path}\n      ${c.status}`));
  }
  if (r.gaps.external_candidates.length) {
    out('External candidates (third-party, NOT installed by SkillsVilla):');
    r.gaps.external_candidates.forEach(c => out(`  - ${c.id} (${c.license}) ${c.repo}\n      ${c.status}`));
  }
  if (r.warnings.length) { out('\nWarnings:'); r.warnings.forEach(w => out(`  - ${w}`)); }
  out('\nNext steps:');
  r.next_steps.forEach(s => out(`  - ${s}`));
}

function report({ errors, warnings }, label) {
  warnings.forEach(w => out(`warning: ${w}`));
  errors.forEach(e => out(`error: ${e}`));
  out(`${label}: ${errors.length} error(s), ${warnings.length} warning(s)`);
  return errors.length ? 1 : 0;
}

export function main(argv) {
  const [cmd, ...rest] = argv;
  const { flags, positional } = parseArgs(rest);
  const query = positional.join(' ');
  switch (cmd) {
    case 'search': {
      const { skills, external } = loadAll();
      const pool = skills.filter(s => s.kind === 'domain').concat(flags.external ? external : []);
      const hits = new SkillIndex(pool).search(query, { limit: Number(flags.limit) || 8 });
      if (flags.json) return json(hits.map(h => ({ id: h.skill.id, score: h.score, availability: h.skill.availability, category: h.skill.category, description: h.skill.description, matched: h.matched }))), 0;
      if (!hits.length) out('No matching skills. Try `plan` for gap analysis or `search --external`.');
      for (const h of hits) out(`${String(h.score).padStart(6)}  ${h.skill.id}  [${h.skill.category}, ${h.skill.availability}]\n        ${h.skill.description.slice(0, 160)}`);
      return 0;
    }
    case 'plan': {
      const r = plan(query, { includeExternal: !flags['no-external'], projectDir: flags.project || process.cwd() });
      flags.json ? json(r) : printPlan(r);
      return 0;
    }
    case 'show': {
      const s = findSkill(positional[0]);
      if (!s) { out(`Unknown skill "${positional[0]}"`); return 1; }
      if (flags.json) return json(s), 0;
      out(`${s.id} — ${s.name}`);
      out(`category: ${s.category}   availability: ${s.availability}${s.version ? '   version: ' + s.version : ''}`);
      out(`description: ${s.description}`);
      if (s.availability === 'external') {
        out(`source: ${s.repo} @ ${s.commit?.slice(0, 12)} (${s.license})`);
        out(`upstream path: ${s.upstream_path}`);
        out('This skill is NOT bundled. Its instructions are not available until the user installs it from the source above.');
        (s.install || []).forEach(i => out(`  documented install (${i.agent}): ${i.command}`));
        return 0;
      }
      out(`SKILL.md: ${absPath(s.path)}`);
      if (s.references?.length) out(`references: ${s.references.map(absPath).join('\n            ')}`);
      for (const f of ['triggers', 'capabilities', 'inputs', 'outputs', 'depends_on', 'recommends', 'tools_required']) if (s[f]?.length) out(`${f}: ${s[f].join(', ')}`);
      if (flags.body) { out('\n' + '-'.repeat(60)); out(fs.readFileSync(absPath(s.path), 'utf8')); }
      return 0;
    }
    case 'checklist': {
      const s = findSkill(positional[0]);
      if (!s || s.availability !== 'bundled') { out(`No bundled skill "${positional[0]}"`); return 1; }
      const { body } = parseFrontmatter(fs.readFileSync(absPath(s.path), 'utf8'));
      const section = extractSection(body, 'Quality Checklist');
      out(section || '(no Quality Checklist section)');
      return section ? 0 : 1;
    }
    case 'list': {
      const { skills, categories, external } = loadAll();
      const cats = flags.category ? categories.filter(c => c.id === flags.category) : categories;
      if (flags.json) return json(cats.map(c => ({ ...c, skills: skills.filter(s => s.category === c.id).map(s => s.id), external: external.filter(e => e.category === c.id).length }))), 0;
      for (const c of cats) {
        const own = skills.filter(s => s.category === c.id);
        const ext = external.filter(e => e.category === c.id).length;
        out(`${c.id} — ${c.description}`);
        out(`   bundled: ${own.map(s => s.id).join(', ') || '(none)'}${ext ? `   | external indexed: ${ext}` : ''}`);
      }
      return 0;
    }
    case 'status': {
      const installed = scanInstalled({ projectDir: flags.project || process.cwd() });
      const { skills } = loadAll();
      const rows = [...installed.entries()].sort((a, b) => a[0].localeCompare(b[0]));
      if (flags.json) return json(Object.fromEntries(rows)), 0;
      out(`Installed skills found (read-only scan of known agent locations): ${rows.length}`);
      for (const [name, recs] of rows) {
        const ours = skills.some(s => s.id === name) ? ' [SkillsVilla]' : '';
        for (const r of recs) out(`  ${name}${ours}  ${r.agents.join('/')}:${r.scope}  ${r.path}`);
      }
      return 0;
    }
    case 'verify-report': {
      const text = fs.readFileSync(positional[0], 'utf8');
      const r = verifyReport(text, { plan: flags.query ? plan(flags.query, { includeExternal: false }) : null });
      if (flags.json) return json(r), r.ok ? 0 : 1;
      r.warnings.forEach(w => out(`warning: ${w}`));
      r.errors.forEach(e => out(`error: ${e}`));
      out(`verify-report: ${r.ok ? 'OK' : 'FAILED'} (${r.used.length} skill(s) claimed, ${r.errors.length} error(s), ${r.warnings.length} warning(s))`);
      return r.ok ? 0 : 1;
    }
    case 'home':
      out(ROOT);
      return 0;
    case 'install':
    case 'uninstall': {
      if (!flags.agent) { out('--agent is required'); return 1; }
      const fn = cmd === 'install' ? install : uninstall;
      const r = fn({ agent: flags.agent, scope: flags.scope || 'user', projectDir: flags.project || process.cwd(), skills: flags.skills || 'core', dryRun: !!flags['dry-run'] });
      if (flags.json) return json(r), 0;
      out(`${r.dryRun ? '[dry run] ' : ''}${cmd} -> ${r.target}`);
      r.actions.forEach(a => out(`  ${a.action.padEnd(12)} ${a.skill}${a.note ? '  (' + a.note + ')' : ''}`));
      if (!r.actions.length) out('  nothing to do');
      return r.actions.some(a => a.action === 'skip-foreign') ? 2 : 0;
    }
    case 'new': {
      const r = scaffold({ name: positional[0], category: flags.category, source: flags.generated ? 'generated' : 'skillsvilla', dryRun: !!flags['dry-run'] });
      out(`Scaffolded ${r.dest}`);
      out('Fill every {{placeholder}} and TODO(skillsvilla) in SKILL.md and skill.json, then run: skillsvilla validate && skillsvilla build-catalog');
      return 0;
    }
    case 'build-catalog': {
      if (flags.check) {
        const fresh = JSON.stringify(buildCatalog());
        const disk = fs.existsSync(p('catalog', 'skills.json')) ? JSON.stringify(readJson(p('catalog', 'skills.json'))) : '';
        if (fresh !== disk) { out('catalog/skills.json is stale: run `node scripts/build-catalog.mjs`'); return 1; }
        out('catalog/skills.json is up to date');
        return 0;
      }
      const c = writeCatalog();
      out(`catalog/skills.json written: ${c.counts.native} native, ${c.counts.generated} generated, ${c.counts.external} external skills indexed from ${c.counts.external_sources} sources`);
      return 0;
    }
    case 'validate':
      return report(validateRepo(), 'validate');
    case 'check-duplicates':
      return report(checkDuplicates(), 'check-duplicates');
    case 'index-upstream': {
      const r = indexUpstream(positional[0], positional[1]);
      out(`Indexed ${r.skills.length} skills from ${r.repo} @ ${r.commit.slice(0, 12)} -> catalog/upstream/${r.source}.json`);
      return 0;
    }
    case undefined:
    case 'help':
    case '--help':
    case '-h':
      out(HELP);
      return 0;
    default:
      out(`Unknown command "${cmd}"\n`);
      out(HELP);
      return 1;
  }
}

try {
  process.exitCode = main(process.argv.slice(2)) ?? 0;
} catch (err) {
  process.stderr.write(`skillsvilla: ${err.message}\n`);
  process.exitCode = 1;
}
