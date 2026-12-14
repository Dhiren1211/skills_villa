// Validation of skills, metadata, catalog, workflows, sources and docs.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, p, rel, readJson, exists, findFiles, parseFrontmatter, NAME_RE } from './util.mjs';
import { NATIVE_DIRS, buildCatalog, loadWorkflows, readNativeSkill } from './catalog.mjs';
import { AGENTS } from './agents.mjs';
import { tokens, normalize } from './text.mjs';
import { PLACEHOLDER } from './scaffold.mjs';

export const REQUIRED_SECTIONS = [
  'Purpose', 'When to Use', 'When Not to Use', 'Required Inputs', 'Prerequisites',
  'Execution Instructions', 'Best Practices', 'Common Mistakes', 'Expected Outputs',
  'Quality Checklist', 'Examples', 'References',
];
export const PHASES = ['planning', 'research', 'strategy', 'design', 'development', 'content', 'optimization', 'validation', 'orchestration'];
const META_ARRAYS = ['tags', 'triggers', 'capabilities', 'depends_on', 'recommends', 'tools_required', 'inputs', 'outputs'];
const SEMVER = /^\d+\.\d+\.\d+$/;
const ARTIFACT = /^[a-z0-9]+(-[a-z0-9]+)*\??$/;

/** Validate one skill directory. Returns {errors, warnings}. */
export function validateSkillDir(dir, { categories = null, knownIds = null, requireSections = true } = {}) {
  const errors = [];
  const warnings = [];
  const where = rel(dir) || dir;
  const md = path.join(dir, 'SKILL.md');
  if (!exists(md)) return { errors: [`${where}: missing SKILL.md`], warnings };
  const text = fs.readFileSync(md, 'utf8');
  const { data, body, error } = parseFrontmatter(text);
  if (error) errors.push(`${where}/SKILL.md: ${error}`);
  if (!data) return { errors, warnings };

  const name = data.name;
  if (!name) errors.push(`${where}: frontmatter "name" is required`);
  else {
    if (!NAME_RE.test(name)) errors.push(`${where}: name "${name}" must be lowercase a-z, 0-9 and single hyphens, not starting/ending with a hyphen`);
    if (name.length > 64) errors.push(`${where}: name exceeds 64 characters`);
    if (name !== path.basename(dir)) errors.push(`${where}: name "${name}" must match directory name "${path.basename(dir)}"`);
  }
  const desc = data.description;
  if (!desc || typeof desc !== 'string') errors.push(`${where}: frontmatter "description" is required`);
  else {
    if (desc.length > 1024) errors.push(`${where}: description is ${desc.length} chars (max 1024)`);
    if (desc.length < 80) warnings.push(`${where}: description is short (${desc.length} chars); say what the skill does AND when to use it`);
    if (!/\buse (when|for|to|this)|\bwhen\b/i.test(desc)) warnings.push(`${where}: description should state when to use the skill`);
  }
  if (data.compatibility && String(data.compatibility).length > 500) errors.push(`${where}: compatibility exceeds 500 characters`);
  if (data.metadata && typeof data.metadata !== 'object') errors.push(`${where}: metadata must be a map of string keys to string values`);
  const allowed = new Set(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools']);
  for (const k of Object.keys(data)) if (!allowed.has(k)) warnings.push(`${where}: non-standard frontmatter key "${k}" may be ignored by some agents`);

  if (PLACEHOLDER.test(text)) errors.push(`${where}/SKILL.md: contains unfilled template placeholders ({{...}} or TODO(skillsvilla))`);
  const lines = text.split('\n').length;
  if (lines > 500) errors.push(`${where}/SKILL.md: ${lines} lines (keep under 500; move detail into references/)`);

  if (requireSections) {
    const headings = body.split('\n').filter(l => /^##\s/.test(l)).map(l => l.replace(/^##\s+(\d+\.\s*)?/, '').trim().toLowerCase());
    for (const s of REQUIRED_SECTIONS) if (!headings.some(h => h.startsWith(s.toLowerCase()))) errors.push(`${where}/SKILL.md: missing section "## ${s}"`);
    const checklist = body.split(/^##\s+(?:\d+\.\s*)?Quality Checklist/im)[1];
    if (checklist && !/- \[ \]/.test(checklist.split(/^##\s/m)[0])) errors.push(`${where}/SKILL.md: Quality Checklist must contain "- [ ]" items`);
  }

  errors.push(...checkLinks(md));

  const metaPath = path.join(dir, 'skill.json');
  if (!exists(metaPath)) errors.push(`${where}: missing skill.json metadata`);
  else {
    let meta;
    try { meta = readJson(metaPath); } catch (e) { errors.push(`${where}/skill.json: ${e.message}`); }
    if (PLACEHOLDER.test(fs.readFileSync(metaPath, 'utf8'))) errors.push(`${where}/skill.json: contains unfilled template placeholders`);
    if (meta) {
      if (meta.name && meta.name !== name) errors.push(`${where}/skill.json: name "${meta.name}" differs from SKILL.md name "${name}"`);
      if (!meta.category) errors.push(`${where}/skill.json: "category" is required`);
      else if (categories && !categories.has(meta.category)) errors.push(`${where}/skill.json: unknown category "${meta.category}" (add it to catalog/categories.json)`);
      if (!meta.version || !SEMVER.test(meta.version)) errors.push(`${where}/skill.json: "version" must be semver (x.y.z)`);
      if (meta.phase && !PHASES.includes(meta.phase)) errors.push(`${where}/skill.json: phase "${meta.phase}" must be one of ${PHASES.join(', ')}`);
      if (meta.source && !['skillsvilla', 'generated'].includes(meta.source)) errors.push(`${where}/skill.json: source must be "skillsvilla" or "generated"`);
      for (const f of META_ARRAYS) {
        if (meta[f] !== undefined && (!Array.isArray(meta[f]) || meta[f].some(v => typeof v !== 'string'))) errors.push(`${where}/skill.json: "${f}" must be an array of strings`);
      }
      for (const f of ['tags', 'triggers', 'capabilities']) if (!meta[f]?.length) errors.push(`${where}/skill.json: "${f}" must list at least one entry`);
      for (const f of ['inputs', 'outputs']) for (const a of meta[f] || []) if (!ARTIFACT.test(a)) errors.push(`${where}/skill.json: ${f} entry "${a}" must be a kebab-case artifact name (suffix ? = optional input)`);
      if (meta.conflicts !== undefined) {
        if (!Array.isArray(meta.conflicts)) errors.push(`${where}/skill.json: "conflicts" must be an array`);
        else for (const c of meta.conflicts) if (!c.skill || !c.topic || !c.resolution) errors.push(`${where}/skill.json: each conflict needs skill, topic and resolution`);
      }
      if (knownIds) {
        for (const ref of [...(meta.depends_on || []), ...(meta.recommends || []), ...(meta.conflicts || []).map(c => c.skill)]) {
          if (!knownIds.has(ref)) errors.push(`${where}/skill.json: references unknown skill "${ref}"`);
        }
        if ((meta.depends_on || []).includes(name)) errors.push(`${where}/skill.json: skill depends on itself`);
      }
    }
  }
  return { errors, warnings };
}

/** Check that relative markdown links in a file resolve. */
export function checkLinks(mdFile) {
  const errors = [];
  const text = fs.readFileSync(mdFile, 'utf8').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  const re = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let m;
  while ((m = re.exec(text))) {
    const target = m[1];
    if (/^(https?:|mailto:|#|<)/.test(target)) continue;
    const clean = decodeURI(target.split('#')[0]);
    if (!clean) continue;
    if (!exists(path.resolve(path.dirname(mdFile), clean))) errors.push(`${rel(mdFile)}: broken link -> ${target}`);
  }
  return errors;
}

/** Full repository validation. */
export function validateRepo() {
  const errors = [];
  const warnings = [];
  const categories = new Set(readJson(p('catalog', 'categories.json')).categories.map(c => c.id));
  const skillFiles = NATIVE_DIRS.flatMap(d => findFiles(p(d), 'SKILL.md'));
  const ids = new Map();
  for (const f of skillFiles) {
    const id = path.basename(path.dirname(f));
    if (ids.has(id)) errors.push(`duplicate skill id "${id}": ${rel(ids.get(id))} and ${rel(f)}`);
    ids.set(id, f);
  }
  const knownIds = new Set(ids.keys());
  for (const f of skillFiles) {
    const r = validateSkillDir(path.dirname(f), { categories, knownIds });
    errors.push(...r.errors);
    warnings.push(...r.warnings);
  }

  // Skills must live in skills/<category>/<name> with matching category.
  for (const f of findFiles(p('skills'), 'SKILL.md')) {
    const parts = rel(f).split('/');
    if (parts.length !== 4) { errors.push(`${rel(f)}: domain skills must be at skills/<category>/<name>/SKILL.md`); continue; }
    const meta = exists(path.join(path.dirname(f), 'skill.json')) ? readJson(path.join(path.dirname(f), 'skill.json')) : {};
    if (meta.category && meta.category !== parts[1]) errors.push(`${rel(f)}: folder category "${parts[1]}" differs from skill.json category "${meta.category}"`);
  }

  // Catalog freshness.
  const built = buildCatalog();
  const onDisk = exists(p('catalog', 'skills.json')) ? readJson(p('catalog', 'skills.json')) : null;
  if (!onDisk) errors.push('catalog/skills.json is missing: run `node scripts/build-catalog.mjs`');
  else if (JSON.stringify(onDisk) !== JSON.stringify(JSON.parse(JSON.stringify(built)))) errors.push('catalog/skills.json is stale: run `node scripts/build-catalog.mjs`');

  // Categories.
  const catList = readJson(p('catalog', 'categories.json')).categories;
  const seenCat = new Set();
  for (const c of catList) {
    if (!c.id || !NAME_RE.test(c.id)) errors.push(`categories.json: invalid id "${c.id}"`);
    if (seenCat.has(c.id)) errors.push(`categories.json: duplicate id "${c.id}"`);
    seenCat.add(c.id);
    if (!c.description) errors.push(`categories.json: "${c.id}" needs a description`);
  }

  // Workflows.
  const wfIds = new Set();
  for (const w of loadWorkflows()) {
    const where = w.path;
    if (!w.id || !NAME_RE.test(w.id)) errors.push(`${where}: invalid workflow id`);
    if (wfIds.has(w.id)) errors.push(`${where}: duplicate workflow id "${w.id}"`);
    wfIds.add(w.id);
    if (w.id !== path.basename(path.dirname(path.join(ROOT, where)))) errors.push(`${where}: id "${w.id}" must match its folder name`);
    if (!w.triggers?.length) errors.push(`${where}: at least one trigger is required`);
    // Each trigger alternative / when-keyword must survive tokenization intact,
    // otherwise it silently matches something broader (e.g. "mock up" -> "mock").
    const phrases = [
      ...(w.triggers || []).flatMap(t => t.split('+').flatMap(g => g.replace(/^\s*\^/, '').split('|'))),
      ...(w.phases || []).flatMap(ph => (ph.steps || []).flatMap(s => s.when || [])),
    ].map(s => s.trim()).filter(Boolean);
    for (const ph of phrases) {
      const words = normalize(ph).split(/[^a-z0-9+#]+/).filter(Boolean).length;
      const toks = tokens(ph);
      if (!toks.length) errors.push(`${where}: trigger/when "${ph}" contains only stopwords and can never match`);
      else if (toks.length < words) warnings.push(`${where}: trigger/when "${ph}" reduces to "${toks.join(' ')}" (stopwords dropped); it may match more than intended`);
    }
    if (!w.phases?.length) errors.push(`${where}: at least one phase is required`);
    for (const ph of w.phases || []) {
      if (!ph.name || !ph.steps?.length) errors.push(`${where}: each phase needs a name and steps`);
      for (const st of ph.steps || []) {
        if (!knownIds.has(st.skill)) errors.push(`${where}: step references unknown skill "${st.skill}"`);
        if (!st.required && !st.when?.length) errors.push(`${where}: optional step "${st.skill}" needs "when" keywords`);
        if (!st.reason) warnings.push(`${where}: step "${st.skill}" has no reason`);
      }
    }
    for (const s of w.suppresses || []) if (!loadWorkflows().some(x => x.id === s)) errors.push(`${where}: suppresses unknown workflow "${s}"`);
    if (!exists(path.join(path.dirname(path.join(ROOT, where)), 'README.md'))) errors.push(`${where}: workflow folder needs a README.md`);
  }

  // Sources and upstream indexes.
  const sources = readJson(p('catalog', 'sources.json')).sources;
  const srcIds = new Set();
  for (const s of sources) {
    const where = `sources.json:${s.id}`;
    if (!s.id || !NAME_RE.test(s.id)) errors.push(`${where}: invalid id`);
    if (srcIds.has(s.id)) errors.push(`${where}: duplicate id`);
    srcIds.add(s.id);
    for (const f of ['name', 'repo', 'category', 'status', 'license']) if (!s[f]) errors.push(`${where}: "${f}" is required`);
    if (!['verified', 'moved', 'pending-verification', 'unavailable'].includes(s.status)) errors.push(`${where}: invalid status "${s.status}"`);
    if (s.status === 'verified') {
      if (!/^[0-9a-f]{40}$/.test(s.commit || '')) errors.push(`${where}: verified sources need the full inspected commit SHA`);
      if (!s.inspected_at) errors.push(`${where}: verified sources need inspected_at`);
      if (!Array.isArray(s.risks)) errors.push(`${where}: verified sources need a risks list (may be empty)`);
    }
    if (s.category && !categories.has(s.category)) errors.push(`${where}: unknown category "${s.category}"`);
  }
  const upDir = p('catalog', 'upstream');
  if (exists(upDir)) {
    for (const f of fs.readdirSync(upDir).filter(x => x.endsWith('.json'))) {
      const idx = readJson(path.join(upDir, f));
      const src = sources.find(s => s.id === idx.source);
      if (!src) { errors.push(`catalog/upstream/${f}: unknown source "${idx.source}"`); continue; }
      if (f !== `${idx.source}.json`) errors.push(`catalog/upstream/${f}: file must be named ${idx.source}.json`);
      if (src.commit && idx.commit !== src.commit) errors.push(`catalog/upstream/${f}: commit ${idx.commit} differs from sources.json ${src.commit}`);
      const names = new Set();
      for (const s of idx.skills) {
        if (!s.name || !s.path) errors.push(`catalog/upstream/${f}: entries need name and path`);
        if (names.has(s.name)) errors.push(`catalog/upstream/${f}: duplicate skill "${s.name}"`);
        names.add(s.name);
      }
    }
  }

  // Docs: links and install assumptions.
  const docs = findFiles(ROOT, 'README.md').concat(['CONTRIBUTING.md', 'SECURITY.md'].map(f => p(f)).filter(exists));
  for (const f of findFiles(p('integrations'), 'README.md').concat(findFiles(p('examples'), 'README.md'))) if (!docs.includes(f)) docs.push(f);
  const mdFiles = new Set(docs);
  for (const dir of ['core', 'generators', 'templates', 'docs', 'examples', 'tests']) for (const f of findMd(p(dir))) mdFiles.add(f);
  for (const f of mdFiles) {
    if (f.includes(`${path.sep}tests${path.sep}fixtures`)) continue;
    errors.push(...checkLinks(f));
    const t = fs.readFileSync(f, 'utf8');
    for (const m of t.matchAll(/--agent[ =]([a-z-]+)/g)) {
      if (!AGENTS[m[1]] || AGENTS[m[1]].scanOnly) errors.push(`${rel(f)}: documents unsupported install target "--agent ${m[1]}"`);
    }
  }
  return { errors, warnings, counts: { skills: skillFiles.length, workflows: wfIds.size, sources: sources.length } };
}

function findMd(dir, acc = []) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return acc; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) findMd(full, acc);
    else if (e.name.endsWith('.md')) acc.push(full);
  }
  return acc;
}

/** Duplicate / near-duplicate detection across native and external skills. */
export function checkDuplicates() {
  const errors = [];
  const warnings = [];
  const native = NATIVE_DIRS.flatMap(d => findFiles(p(d), 'SKILL.md')).map(readNativeSkill);
  const byId = new Map();
  for (const s of native) {
    if (byId.has(s.id)) errors.push(`duplicate skill id "${s.id}": ${byId.get(s.id).path} and ${s.path}`);
    byId.set(s.id, s);
  }
  const sets = native.map(s => new Set(tokens(`${s.description} ${s.capabilities.join(' ')}`)));
  for (let i = 0; i < native.length; i++) for (let j = i + 1; j < native.length; j++) {
    const a = sets[i], b = sets[j];
    const inter = [...a].filter(t => b.has(t)).length;
    const jac = inter / (a.size + b.size - inter || 1);
    if (jac >= 0.5) errors.push(`near-duplicate skills ${native[i].id} and ${native[j].id} (similarity ${jac.toFixed(2)}): merge or sharpen their boundaries`);
    else if (jac >= 0.35) warnings.push(`similar skills ${native[i].id} and ${native[j].id} (similarity ${jac.toFixed(2)}): check their "When Not to Use" sections`);
  }
  const trig = new Map();
  for (const s of native) for (const t of s.triggers) {
    const k = t.toLowerCase();
    if (trig.has(k) && trig.get(k) !== s.id) warnings.push(`trigger "${t}" is shared by ${trig.get(k)} and ${s.id}`);
    trig.set(k, s.id);
  }
  return { errors, warnings, count: native.length };
}
