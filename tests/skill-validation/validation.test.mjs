// Validation: the repository must be clean, and the validator must reject
// each class of broken skill in tests/fixtures/bad-skills.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { validateRepo, validateSkillDir, checkDuplicates } from '../../lib/validate.mjs';
import { parseFrontmatter, extractSection, p, readJson } from '../../lib/util.mjs';
import { buildCatalog } from '../../lib/catalog.mjs';

const categories = new Set(readJson(p('catalog', 'categories.json')).categories.map(c => c.id));
const knownIds = new Set(buildCatalog().skills.map(s => s.id));
const bad = (name) => validateSkillDir(p('tests', 'fixtures', 'bad-skills', name), { categories, knownIds });
const has = (errors, re) => errors.some(e => re.test(e));

test('repository validates with zero errors', () => {
  const r = validateRepo();
  assert.deepEqual(r.errors, []);
  assert.ok(r.counts.skills >= 30);
  assert.ok(r.counts.workflows >= 7);
  assert.ok(r.counts.sources >= 30);
});

test('no duplicate or near-duplicate skills', () => {
  const r = checkDuplicates();
  assert.deepEqual(r.errors, []);
});

test('catalog/skills.json is up to date with skill folders', () => {
  assert.deepEqual(readJson(p('catalog', 'skills.json')), JSON.parse(JSON.stringify(buildCatalog())));
});

test('rejects invalid names', () => {
  const r = bad('Bad_Name');
  assert.ok(has(r.errors, /must be lowercase/), r.errors.join('\n'));
});

test('rejects name/folder mismatch', () => {
  assert.ok(has(bad('name-mismatch').errors, /must match directory name/));
});

test('rejects missing template sections and missing metadata', () => {
  const r = bad('missing-sections');
  assert.ok(has(r.errors, /missing section "## When to Use"/));
  assert.ok(has(r.errors, /missing section "## Quality Checklist"/));
  assert.ok(has(r.errors, /missing skill.json/));
});

test('rejects unfilled template placeholders', () => {
  assert.ok(has(bad('placeholder-left').errors, /unfilled template placeholders/));
});

test('rejects invalid metadata and broken links', () => {
  const e = bad('bad-metadata').errors;
  for (const re of [/version.*semver/, /unknown category/, /phase "lunch"/, /"tags" must be an array/, /"triggers" must list/, /unknown skill "no-such-skill"/, /kebab-case artifact/, /each conflict needs/, /broken link/]) {
    assert.ok(has(e, re), `expected ${re} in:\n${e.join('\n')}`);
  }
});

test('frontmatter parser handles block scalars, quotes and nested metadata', () => {
  const { data, body, error } = parseFrontmatter('---\nname: x-y\ndescription: >\n  folded line one\n  line two\nlicense: "MIT"\nmetadata:\n  author: someone\n  version: "1.0"\n---\n# Body\n');
  assert.equal(error, null);
  assert.equal(data.name, 'x-y');
  assert.equal(data.description, 'folded line one line two');
  assert.equal(data.license, 'MIT');
  assert.deepEqual(data.metadata, { author: 'someone', version: '1.0' });
  assert.match(body, /^# Body/);
  assert.match(parseFrontmatter('no frontmatter').error, /missing YAML frontmatter/);
});

test('extractSection returns a section body up to the next same-level heading', () => {
  const md = '## 1. Purpose\nA\n### Sub\nB\n## 2. Next\nC';
  assert.equal(extractSection(md, 'Purpose'), 'A\n### Sub\nB');
});

test('every native skill stays under 500 lines and every description under 1024 chars', () => {
  for (const s of buildCatalog().skills) {
    const lines = fs.readFileSync(p(s.path), 'utf8').split('\n').length;
    assert.ok(lines < 500, `${s.id}: ${lines} lines`);
    assert.ok(s.description.length <= 1024, s.id);
  }
});
