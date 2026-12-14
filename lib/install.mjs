// Installs SkillsVilla's OWN skills into an agent's skills directory.
// It never downloads anything and never installs third-party skills: those
// are installed by the user through each project's documented mechanism.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, p, exists } from './util.mjs';
import { targetDir, MARKER, AGENTS } from './agents.mjs';
import { discoverNativeSkills } from './catalog.mjs';

export const CORE_SKILLS = ['skillsvilla-orchestrator', 'skillsvilla-skill-generator'];

function resolveSkills(selection) {
  const all = discoverNativeSkills();
  const byId = Object.fromEntries(all.map(s => [s.id, s]));
  let ids;
  if (!selection || selection === 'core') ids = CORE_SKILLS;
  else if (selection === 'all') ids = all.map(s => s.id);
  else ids = [...new Set([...CORE_SKILLS, ...String(selection).split(',').map(s => s.trim()).filter(Boolean)])];
  const unknown = ids.filter(id => !byId[id]);
  if (unknown.length) throw new Error(`Unknown skill(s): ${unknown.join(', ')}`);
  return ids.map(id => byId[id]);
}

/**
 * Plan and (unless dryRun) perform an install.
 * Returns { target, actions:[{skill, dest, action}] }.
 */
export function install({ agent, scope = 'user', projectDir = process.cwd(), skills = 'core', dryRun = false }) {
  if (!AGENTS[agent] || AGENTS[agent].scanOnly) throw new Error(`Unsupported install target "${agent}". Supported: ${Object.keys(AGENTS).filter(a => !AGENTS[a].scanOnly).join(', ')}`);
  const target = targetDir(agent, scope, projectDir);
  const actions = [];
  for (const skill of resolveSkills(skills)) {
    const src = path.dirname(path.join(ROOT, skill.path));
    const dest = path.join(target, skill.id);
    let action = 'install';
    if (exists(dest)) {
      if (exists(path.join(dest, MARKER))) action = 'update';
      else { actions.push({ skill: skill.id, dest, action: 'skip-foreign', note: 'a skill with this name exists and was not installed by SkillsVilla; left untouched' }); continue; }
    }
    actions.push({ skill: skill.id, dest, action });
    if (dryRun) continue;
    if (action === 'update') fs.rmSync(dest, { recursive: true, force: true });
    fs.mkdirSync(target, { recursive: true });
    fs.cpSync(src, dest, { recursive: true });
    fs.writeFileSync(path.join(dest, MARKER), ROOT + '\n');
  }
  return { target, actions, dryRun };
}

/** Remove only skill directories that carry the SkillsVilla marker. */
export function uninstall({ agent, scope = 'user', projectDir = process.cwd(), dryRun = false }) {
  const target = targetDir(agent, scope, projectDir);
  const actions = [];
  let entries = [];
  try { entries = fs.readdirSync(target, { withFileTypes: true }); } catch { return { target, actions, dryRun }; }
  for (const e of entries) {
    const dir = path.join(target, e.name);
    if (e.isDirectory() && exists(path.join(dir, MARKER))) {
      actions.push({ skill: e.name, dest: dir, action: 'remove' });
      if (!dryRun) fs.rmSync(dir, { recursive: true, force: true });
    }
  }
  return { target, actions, dryRun };
}

export { p };
