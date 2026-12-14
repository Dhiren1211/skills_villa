// Composition: ordering, handoffs, dependencies, parallel stages, conflicts,
// on the real catalog and on synthetic catalogs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plan, stageOrder, matchTrigger } from '../../lib/planner.mjs';

const stageOf = (r, id) => r.stages.find(s => s.skills.includes(id))?.stage;

test('full-stack plan orders producers before consumers', () => {
  const r = plan('Build a task management application.', { scan: false });
  assert.ok(stageOf(r, 'product-planning') < stageOf(r, 'database-design'));
  assert.ok(stageOf(r, 'database-design') < stageOf(r, 'backend-development'));
  assert.ok(stageOf(r, 'ui-ux-design') < stageOf(r, 'frontend-development'));
  assert.ok(stageOf(r, 'frontend-development') < stageOf(r, 'testing-strategy'));
  assert.ok(stageOf(r, 'backend-development') < stageOf(r, 'testing-strategy'));
});

test('independent skills share a stage and are marked parallelizable', () => {
  const r = plan('Build a task management application.', { scan: false });
  assert.equal(stageOf(r, 'database-design'), stageOf(r, 'ui-ux-design'));
  const st = r.stages.find(s => s.skills.includes('database-design'));
  assert.equal(st.parallel_ok, true);
});

test('handoffs connect outputs to inputs', () => {
  const r = plan('Build a task management application.', { scan: false });
  const h = (from, to, artifact) => r.handoffs.some(x => x.from === from && x.to === to && x.artifact === artifact);
  assert.ok(h('ui-ux-design', 'frontend-development', 'ux-spec'));
  assert.ok(h('database-design', 'backend-development', 'data-model'));
  assert.ok(h('product-planning', 'ui-ux-design', 'requirements'));
});

test('research pipeline is strictly sequential', () => {
  const r = plan('Research the latest developments in AI agents.', { scan: false });
  assert.deepEqual(r.stages.map(s => s.skills), [['research-planning'], ['web-discovery'], ['source-verification'], ['research-synthesis']]);
});

test('declared conflicts are reported with a resolution', () => {
  const r = plan('Design a premium SaaS dashboard.', { scan: false });
  const c = r.conflicts.find(x => x.between.includes('design-system') && x.between.includes('accessibility'));
  assert.ok(c, 'design-system vs accessibility conflict reported');
  assert.match(c.resolution, /Contrast wins/);
});

test('phase order only applies to skills without data dependencies', () => {
  // security-review has no producer among agent skills, so it runs after earlier phases.
  const r = plan('Build an AI agent that sends email to customers with payment data and external tools', { scan: false });
  assert.ok(r.skills.some(s => s.id === 'security-review'));
  assert.ok(stageOf(r, 'security-review') > stageOf(r, 'agent-architecture'));
});

// ---------- synthetic catalogs ----------
// Tiny catalogs produce small BM25 scores; lower the absolute threshold.
const SMALL = { minAbsolute: 0.5 };
const mk = (id, o = {}) => ({ id, name: id, description: `${id} skill`, category: 'x', kind: 'domain', availability: 'bundled', path: `skills/x/${id}/SKILL.md`, tags: [id], triggers: [], capabilities: [], depends_on: [], inputs: [], outputs: [], conflicts: [], ...o });

test('depends_on pulls in missing prerequisites and orders them first', () => {
  const catalog = {
    skills: [
      mk('alpha-widget', { triggers: ['alpha widget'], depends_on: ['beta-setup'] }),
      mk('beta-setup'),
    ],
    workflows: [],
  };
  const r = plan('make an alpha widget', { scan: false, includeExternal: false, catalog, thresholds: SMALL });
  assert.deepEqual(r.skills.map(s => s.id).sort(), ['alpha-widget', 'beta-setup']);
  assert.ok(stageOf(r, 'beta-setup') < stageOf(r, 'alpha-widget'));
  assert.match(r.skills.find(s => s.id === 'beta-setup').reasons[0], /dependency of alpha-widget/);
});

test('unknown dependencies produce a warning, not a crash', () => {
  const catalog = { skills: [mk('gamma-tool', { triggers: ['gamma tool'], depends_on: ['ghost'] })], workflows: [] };
  const r = plan('use the gamma tool', { scan: false, includeExternal: false, catalog, thresholds: SMALL });
  assert.ok(r.warnings.some(w => /ghost/.test(w)));
});

test('dependency cycles are detected', () => {
  const edges = new Map([['a', new Set(['b'])], ['b', new Set(['a'])], ['c', new Set()]]);
  const { stages, cycle } = stageOrder(['a', 'b', 'c'], edges);
  assert.deepEqual(stages[0], ['c']);
  assert.deepEqual(cycle.sort(), ['a', 'b']);
});

test('overlapping outputs are reported as conflicts', () => {
  const catalog = {
    skills: [mk('one-writer', { triggers: ['release notes'], outputs: ['notes'] }), mk('two-writer', { triggers: ['release notes'], outputs: ['notes'] })],
    workflows: [],
  };
  const r = plan('write release notes', { scan: false, includeExternal: false, catalog, thresholds: SMALL });
  assert.ok(r.conflicts.some(c => c.source === 'overlap' && /notes/.test(c.topic)));
});

test('required inputs without a producer are requested from the user', () => {
  const catalog = { skills: [mk('verify-x', { triggers: ['verify x'], inputs: ['source-list', 'context?'] })], workflows: [] };
  const r = plan('verify x claims', { scan: false, includeExternal: false, catalog, thresholds: SMALL });
  assert.deepEqual(r.user_inputs.map(u => u.artifact), ['source-list']);
});

test('parallel_safe:false prevents parallel marking', () => {
  const catalog = {
    skills: [mk('p-one', { triggers: ['shared task'] }), mk('p-two', { triggers: ['shared task'], parallel_safe: false })],
    workflows: [],
  };
  const r = plan('do the shared task', { scan: false, includeExternal: false, catalog, thresholds: SMALL });
  assert.equal(r.stages.length, 1);
  assert.equal(r.stages[0].parallel_ok, false);
});

test('workflow suppression and exclusivity', () => {
  const wf = (id, trigger, o = {}) => ({ id, name: id, description: '', triggers: [trigger], suppresses: [], phases: [{ name: 'P', steps: [{ skill: `${id}-skill`, required: true, reason: 'r' }] }], ...o });
  const catalog = {
    skills: [mk('w1-skill'), mk('w2-skill'), mk('w3-skill')],
    workflows: [wf('w1', 'build + thing'), wf('w2', 'build + thing', { suppresses: ['w1'] }), wf('w3', '^study', { exclusive: true })],
  };
  let r = plan('build a thing', { scan: false, includeExternal: false, catalog, thresholds: SMALL });
  assert.deepEqual(r.workflows.map(w => w.id), ['w2']);
  r = plan('study how to build a thing', { scan: false, includeExternal: false, catalog, thresholds: SMALL });
  assert.deepEqual(r.workflows.map(w => w.id), ['w3']);
  r = plan('build a thing and study it', { scan: false, includeExternal: false, catalog, thresholds: SMALL });
  assert.ok(!r.workflows.some(w => w.id === 'w3'), 'leading-verb trigger must not match mid-sentence');
});

test('trigger DSL', () => {
  assert.ok(matchTrigger('build|create + app|application', 'Please create an application'));
  assert.ok(!matchTrigger('build|create + app|application', 'Design an application'));
  assert.ok(matchTrigger('landing page', 'Build landing pages')); // plural folds
  assert.ok(matchTrigger('ecommerce', 'an e-commerce store'));
  assert.ok(!matchTrigger('^research', 'build a tool that does research'));
});
