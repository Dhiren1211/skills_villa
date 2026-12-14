// Scaffolds a new skill from templates/. Used by `skillsvilla new` and by the
// skillsvilla-skill-generator skill. The scaffold intentionally contains
// placeholders that FAIL validation until a human or agent replaces them.
import fs from 'node:fs';
import path from 'node:path';
import { p, readJson, exists, NAME_RE } from './util.mjs';

export const PLACEHOLDER = /\{\{[a-z_]+\}\}|TODO\(skillsvilla\)/;

export function scaffold({ name, category, source = 'skillsvilla', dryRun = false }) {
  if (!name || !NAME_RE.test(name) || name.length > 64) throw new Error(`Invalid skill name "${name}": use lowercase letters, digits and single hyphens (max 64)`);
  const categories = readJson(p('catalog', 'categories.json')).categories.map(c => c.id);
  if (!categories.includes(category)) throw new Error(`Unknown category "${category}". Add it to catalog/categories.json first. Known: ${categories.join(', ')}`);
  if (!['skillsvilla', 'generated'].includes(source)) throw new Error('source must be "skillsvilla" or "generated"');
  const dest = p('skills', category, name);
  if (exists(dest)) throw new Error(`Skill already exists: skills/${category}/${name}`);

  const title = name.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
  const md = fs.readFileSync(p('templates', 'SKILL.md'), 'utf8')
    .replace(/\{\{name\}\}/g, name)
    .replace(/\{\{title\}\}/g, title);
  const meta = readJson(p('templates', 'skill.json'));
  meta.name = name;
  meta.title = title;
  meta.category = category;
  meta.source = source;
  if (!dryRun) {
    fs.mkdirSync(dest, { recursive: true });
    fs.writeFileSync(path.join(dest, 'SKILL.md'), md);
    fs.writeFileSync(path.join(dest, 'skill.json'), JSON.stringify(meta, null, 2) + '\n');
  }
  return { dest, files: ['SKILL.md', 'skill.json'] };
}
