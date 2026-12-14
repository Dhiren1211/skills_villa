// Agent environments: where each agent discovers skills, how to install
// SkillsVilla into them, and a read-only scan of what is actually installed.
//
// Locations are taken from each agent's own documentation (see
// integrations/*/README.md). "verified" records whether SkillsVilla has
// tested the location end-to-end, not merely read about it.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT, exists, parseFrontmatter } from './util.mjs';

export const AGENTS = {
  'claude-code': {
    label: 'Claude Code',
    user: '.claude/skills',
    project: '.claude/skills',
    pluginCache: '.claude/plugins',
    docs: 'https://code.claude.com/docs/en/skills',
  },
  codex: {
    label: 'OpenAI Codex',
    user: '.agents/skills',
    project: '.agents/skills',
    docs: 'https://developers.openai.com/codex/skills',
  },
  cursor: {
    label: 'Cursor',
    user: '.cursor/skills',
    project: '.cursor/skills',
    docs: 'https://cursor.com/docs/skills',
  },
  agents: {
    label: 'Generic Agent Skills host (.agents/skills)',
    user: '.agents/skills',
    project: '.agents/skills',
    docs: 'https://agentskills.io/specification',
  },
  gemini: {
    label: 'Gemini CLI (scan only)',
    user: '.gemini/skills',
    project: '.gemini/skills',
    scanOnly: true,
  },
  opencode: {
    label: 'OpenCode (scan only)',
    user: '.config/opencode/skills',
    project: '.opencode/skills',
    scanOnly: true,
  },
};

export const MARKER = '.skillsvilla-home';

function homeDir() {
  return process.env.SKILLSVILLA_SCAN_HOME || os.homedir();
}

/** Resolve the skills directory for an agent + scope. */
export function targetDir(agent, scope, projectDir = process.cwd()) {
  const def = AGENTS[agent];
  if (!def) throw new Error(`Unknown agent "${agent}". Known: ${Object.keys(AGENTS).join(', ')}`);
  if (scope === 'user') return path.join(homeDir(), def.user);
  if (scope === 'project') return path.join(path.resolve(projectDir), def.project);
  throw new Error(`Unknown scope "${scope}" (use "user" or "project")`);
}

function listSkillDirs(dir) {
  const out = [];
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (!e.isDirectory() && !e.isSymbolicLink()) continue;
    const md = path.join(dir, e.name, 'SKILL.md');
    if (exists(md)) out.push(md);
  }
  return out;
}

function skillName(mdPath) {
  try {
    const { data } = parseFrontmatter(fs.readFileSync(mdPath, 'utf8'));
    return data?.name || path.basename(path.dirname(mdPath));
  } catch {
    return path.basename(path.dirname(mdPath));
  }
}

/** Find `skills/<name>/SKILL.md` inside plugin caches (bounded depth). */
function scanPluginCache(root, depth = 0, acc = []) {
  if (depth > 6) return acc;
  let entries;
  try { entries = fs.readdirSync(root, { withFileTypes: true }); } catch { return acc; }
  for (const e of entries) {
    if (!e.isDirectory() || e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const full = path.join(root, e.name);
    if (e.name === 'skills') acc.push(...listSkillDirs(full));
    else scanPluginCache(full, depth + 1, acc);
  }
  return acc;
}

/**
 * Read-only scan of skills installed for known agents.
 * Returns Map<skillName, [{agents:[...], scope, path}]>.
 */
export function scanInstalled({ projectDir = process.cwd(), includePlugins = true } = {}) {
  const found = new Map();
  // One record per path; agents sharing a location (codex and the generic
  // host both read .agents/skills) are listed together.
  const add = (name, rec) => {
    if (!found.has(name)) found.set(name, []);
    const list = found.get(name);
    const same = list.find(r => r.path === rec.path);
    if (same) { if (!same.agents.includes(rec.agent)) same.agents.push(rec.agent); }
    else list.push({ agents: [rec.agent], scope: rec.scope, path: rec.path });
  };
  const home = homeDir();
  for (const [agent, def] of Object.entries(AGENTS)) {
    for (const scope of ['user', 'project']) {
      const dir = scope === 'user' ? path.join(home, def.user) : path.join(path.resolve(projectDir), def.project);
      for (const md of listSkillDirs(dir)) add(skillName(md), { agent, scope, path: md });
    }
    if (includePlugins && def.pluginCache) {
      for (const md of scanPluginCache(path.join(home, def.pluginCache))) add(skillName(md), { agent, scope: 'plugin', path: md });
    }
  }
  return found;
}

/**
 * Turn scan results into searchable entries (name + description read from
 * each installed SKILL.md). Used to suggest skills the host already has but
 * the SkillsVilla catalog does not know about.
 */
export function installedEntries(installed, { exclude = new Set() } = {}) {
  const out = [];
  for (const [name, recs] of installed) {
    if (exclude.has(name)) continue;
    const rec = recs[0];
    if (exists(path.join(path.dirname(rec.path), MARKER))) continue; // SkillsVilla's own copies
    let description = '';
    try { description = parseFrontmatter(fs.readFileSync(rec.path, 'utf8')).data?.description || ''; } catch { /* unreadable */ }
    out.push({ id: `installed:${name}`, name, description: String(description).slice(0, 500), tags: [], triggers: [], capabilities: [], availability: 'installed', path: rec.path, agents: recs.flatMap(r => r.agents) });
  }
  return out;
}

/** Locate the SkillsVilla home recorded next to an installed skill. */
export function readMarker(skillDir) {
  const f = path.join(skillDir, MARKER);
  return exists(f) ? fs.readFileSync(f, 'utf8').trim() : null;
}

export { ROOT as SKILLSVILLA_HOME };
