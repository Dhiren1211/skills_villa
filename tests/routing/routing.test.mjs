// Routing accuracy: each case in cases.json must select the expected skills,
// and every selected skill must resolve to readable instructions with a
// checklist the agent can validate against.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { plan } from '../../lib/planner.mjs';
import { p, parseFrontmatter, extractSection } from '../../lib/util.mjs';

const { cases } = JSON.parse(fs.readFileSync(p('tests', 'routing', 'cases.json'), 'utf8'));
const sorted = (a) => [...a].sort();

for (const c of cases) {
  test(`routing: ${c.id} — "${c.query}"`, () => {
    const r = plan(c.query, { scan: false });
    const ids = r.skills.map(s => s.id);
    if (c.mode) assert.equal(r.mode, c.mode, `mode for "${c.query}" (selected: ${ids.join(', ')})`);
    if (c.exclude_mode) assert.notEqual(r.mode, c.exclude_mode);
    if (c.workflow) assert.deepEqual(sorted(r.workflows.map(w => w.id)), sorted(c.workflow));
    if (c.exact) assert.deepEqual(sorted(ids), sorted(c.exact));
    for (const id of c.include || []) assert.ok(ids.includes(id), `expected ${id} in [${ids.join(', ')}]`);
    for (const id of c.exclude || []) {
      assert.ok(!ids.includes(id), `did not expect ${id} in [${ids.join(', ')}]`);
      assert.ok(!r.workflows.some(w => w.id === id), `did not expect workflow ${id}`);
    }
    for (const t of c.uncovered_include || []) assert.ok(r.gaps.uncovered_terms.includes(t), `expected "${t}" uncovered, got ${r.gaps.uncovered_terms}`);
    for (const id of c.external_include || []) assert.ok(r.gaps.external_candidates.some(x => x.id === id), `expected external candidate ${id}`);
  });
}

test('every selected skill resolves to readable instructions with a checklist', () => {
  const seen = new Set();
  for (const c of cases) {
    for (const s of plan(c.query, { scan: false }).skills) {
      if (seen.has(s.id)) continue;
      seen.add(s.id);
      assert.equal(s.availability, 'bundled');
      const text = fs.readFileSync(s.readable_path, 'utf8');
      const { data, body } = parseFrontmatter(text);
      assert.equal(data.name, s.id);
      assert.ok(extractSection(body, 'Execution Instructions').length > 200, `${s.id} has execution instructions`);
      assert.match(extractSection(body, 'Quality Checklist'), /- \[ \]/, `${s.id} has a checklist`);
    }
  }
  assert.ok(seen.size >= 20, `routing cases exercise ${seen.size} skills`);
});

test('missing-skill plans never select skills and always point to the generator', () => {
  const r = plan('Create an advanced WebGPU shader pipeline.', { scan: false });
  assert.equal(r.skills.length, 0);
  assert.ok(r.gaps.missing_expertise);
  assert.ok(r.next_steps.some(s => /skill-generator/.test(s)));
  assert.ok(r.next_steps.some(s => /do not claim/i.test(s)));
  for (const x of r.gaps.external_candidates) assert.match(x.status, /not installed|verify/);
});

test('direct questions activate nothing', () => {
  for (const q of ['Explain what an API is.', 'What is a database index?', 'Define technical debt']) {
    const r = plan(q, { scan: false });
    assert.equal(r.mode, 'direct', q);
    assert.equal(r.skills.length, 0, q);
  }
});
