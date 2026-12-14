// Planner: turns a user request into a skill execution plan.
//
//   intent analysis -> workflow matching -> skill selection -> availability
//   -> dependency resolution (depends_on + input/output handoffs)
//   -> staged order -> conflict detection -> gap detection
//
// The planner is deterministic and metadata-only. It proposes; the agent
// following the orchestrator skill reads the selected SKILL.md files and
// makes the final judgement.
import { loadAll, absPath } from './catalog.mjs';
import { SkillIndex, vocabulary } from './search.mjs';
import { tokens, phraseString, containsPhrase, isGeneric } from './text.mjs';
import { scanInstalled, installedEntries } from './agents.mjs';

export const THRESHOLDS = {
  minAbsolute: 4.0,      // minimum score for a free-search skill to be selected
  relativeToTop: 0.55,   // ...and at least this fraction of the best score
  maxFreeSkills: 4,      // cap on skills selected without a workflow
  minCoverage: 0.5,      // below this fraction of covered domain terms => missing expertise
  externalMin: 3.0,      // minimum score to suggest an external candidate
};

const DIRECT_START = /^\s*(?:please\s+|can you\s+|could you\s+)?(?:explain|define|describe|what\s+(?:is|are|does|do)\b|what's|who\s+(?:is|are)\b|why\s+(?:is|are|do|does)\b|how\s+(?:does|do)\s+.+\s+work|tell me (?:about|what)|what(?:'s| is) the difference)/i;
const DELIVERABLE = /\b(build|create|write|design|implement|generate|make|develop|audit|draft|set up|setup|refactor|fix|optimi[sz]e|plan|deploy|launch|migrate|research|review|produce)\b/i;

/** Classify whether a request needs skills at all. */
export function analyzeIntent(query) {
  const q = String(query || '').trim();
  if (!q) return { kind: 'empty' };
  if (DIRECT_START.test(q)) {
    const rest = q.replace(DIRECT_START, '');
    if (!DELIVERABLE.test(rest)) return { kind: 'direct', reason: 'Informational question with no deliverable: answer directly without activating skills.' };
  }
  return { kind: 'task' };
}

/**
 * Trigger DSL: "alt1|alt2 + alt3|alt4" — every "+"-separated group must have
 * one alternative present as a phrase. A group prefixed with "^" must match
 * within the first two content tokens (the leading verb).
 */
export function matchTrigger(trigger, query) {
  const qp = phraseString(query);
  const leading = ' ' + tokens(query).slice(0, 2).join(' ') + ' ';
  const groups = trigger.split('+').map(g => g.trim()).filter(Boolean);
  for (const g of groups) {
    const lead = g.startsWith('^');
    const alts = (lead ? g.slice(1) : g).split('|').map(a => a.trim()).filter(Boolean);
    const hay = lead ? leading : qp;
    if (!alts.some(a => containsPhrase(hay, a))) return false;
  }
  return groups.length > 0;
}

function matchWorkflows(query, workflows) {
  let matched = workflows
    .map(w => ({ w, trigger: (w.triggers || []).find(t => matchTrigger(t, query)) }))
    .filter(m => m.trigger);
  const suppressed = new Set(matched.flatMap(m => m.w.suppresses || []));
  matched = matched.filter(m => !suppressed.has(m.w.id));
  if (matched.some(m => m.w.exclusive)) matched = matched.filter(m => m.w.exclusive);
  return matched;
}

function stepActive(step, query) {
  if (step.required) return { active: true, why: 'required by workflow' };
  const hit = (step.when || []).find(k => containsPhrase(phraseString(query), k));
  return hit ? { active: true, why: `request mentions "${hit}"` } : { active: false };
}

const parseInput = (s) => ({ name: s.replace(/\?$/, ''), optional: s.endsWith('?') });

/** Build an execution plan for a request. */
export function plan(query, { includeExternal = true, projectDir = process.cwd(), scan = true, catalog = null, thresholds = {} } = {}) {
  const TH = { ...THRESHOLDS, ...thresholds };
  const intent = analyzeIntent(query);
  const result = {
    query,
    mode: null,
    intent: intent.kind,
    workflows: [],
    skills: [],
    stages: [],
    handoffs: [],
    user_inputs: [],
    conflicts: [],
    warnings: [],
    also_relevant: [],
    gaps: { missing_expertise: false, coverage: 1, uncovered_terms: [], installed_candidates: [], external_candidates: [] },
    next_steps: [],
  };
  if (intent.kind === 'empty') {
    result.mode = 'empty';
    result.next_steps.push('Provide a request to plan.');
    return result;
  }
  if (intent.kind === 'direct') {
    result.mode = 'direct';
    result.next_steps.push(intent.reason);
    return result;
  }

  // `catalog` lets tests inject synthetic skills/workflows.
  const { skills, external = [], workflows = [] } = catalog || loadAll();
  const domainSkills = skills.filter(s => s.kind === 'domain');
  const index = new SkillIndex(domainSkills);
  const byId = Object.fromEntries(skills.map(s => [s.id, s]));
  const selected = new Map(); // id -> {skill, reasons:[], required, phaseIndex, workflow}

  // 1. Workflow matching.
  const matched = matchWorkflows(query, workflows);
  matched.forEach(({ w, trigger }) => {
    result.workflows.push({ id: w.id, name: w.name, trigger, path: w.path });
    (w.phases || []).forEach((phase, pi) => {
      for (const step of phase.steps) {
        const { active, why } = stepActive(step, query);
        if (!active) continue;
        const skill = byId[step.skill];
        if (!skill) { result.warnings.push(`Workflow ${w.id} references unknown skill "${step.skill}"`); continue; }
        const cur = selected.get(skill.id);
        const reason = `${w.id} / ${phase.name}: ${step.reason || why}`;
        if (cur) { cur.reasons.push(reason); cur.phaseIndex = Math.min(cur.phaseIndex, pi); }
        else selected.set(skill.id, { skill, reasons: [reason], required: !!step.required, phaseIndex: pi, phase: phase.name, workflow: w.id, score: null });
      }
    });
  });

  // 2. Free search over skill metadata.
  const hits = index.search(query, { limit: 12 });
  const top = hits[0]?.score || 0;
  const strong = hits.filter(h => h.score >= TH.minAbsolute && h.score >= TH.relativeToTop * top);
  if (matched.length === 0) {
    for (const h of strong.slice(0, TH.maxFreeSkills)) {
      selected.set(h.skill.id, { skill: h.skill, reasons: [`matched ${h.matched.concat(h.phrases.map(p => `"${p}"`)).join(', ')}`], required: true, phaseIndex: 0, phase: h.skill.phase, workflow: null, score: h.score });
    }
  } else {
    const topic = matched.some(({ w }) => w.subject === 'topic');
    for (const h of hits) {
      if (selected.has(h.skill.id)) { selected.get(h.skill.id).score = h.score; continue; }
      const meaningful = h.matched.filter(t => !isGeneric(t)).length >= 2 || h.phrases.length > 0;
      if (!topic && meaningful && h.score >= TH.minAbsolute && result.also_relevant.length < 3) {
        result.also_relevant.push({ id: h.skill.id, score: h.score, why: `matched ${h.matched.join(', ')}` });
      }
    }
  }

  // 3. Dependencies declared by selected skills (must be satisfied).
  for (const { skill } of [...selected.values()]) {
    for (const dep of skill.depends_on || []) {
      if (!selected.has(dep)) {
        if (byId[dep]) {
          selected.set(dep, { skill: byId[dep], reasons: [`dependency of ${skill.id}`], required: true, phaseIndex: 0, phase: byId[dep].phase, workflow: null, score: null });
        } else {
          result.warnings.push(`${skill.id} depends on "${dep}", which is not in the catalog`);
        }
      }
    }
  }

  // 4. Availability.
  const installed = scan ? scanInstalled({ projectDir }) : new Map();
  const ids = [...selected.keys()];
  for (const id of ids) {
    const s = selected.get(id);
    result.skills.push({
      id,
      name: s.skill.name,
      category: s.skill.category,
      phase: s.phase || s.skill.phase,
      workflow: s.workflow,
      score: s.score,
      reasons: s.reasons,
      availability: s.skill.availability,
      readable_path: absPath(s.skill.path),
      installed_in: (installed.get(id) || []).map(r => `${r.agents.join('/')}:${r.scope}`),
    });
  }

  // 5. Ordering: depends_on edges, input->output handoffs, workflow phase order.
  const edges = new Map(ids.map(id => [id, new Set()])); // id -> set of prerequisites
  for (const id of ids) {
    const skill = selected.get(id).skill;
    for (const dep of skill.depends_on || []) if (selected.has(dep) && dep !== id) edges.get(id).add(dep);
    for (const raw of skill.inputs || []) {
      const input = parseInput(raw);
      const producers = ids.filter(o => o !== id && (selected.get(o).skill.outputs || []).includes(input.name));
      for (const pr of producers) {
        edges.get(id).add(pr);
        result.handoffs.push({ from: pr, to: id, artifact: input.name });
      }
      if (!producers.length && !input.optional && !result.user_inputs.some(u => u.artifact === input.name)) {
        result.user_inputs.push({ artifact: input.name, needed_by: id });
      }
    }
  }
  // Workflow phase order is a fallback: it only orders a skill that has no
  // data dependency on any other selected skill, so independent work (e.g.
  // database design and UX design) is not serialized by phase alone.
  for (const b of ids) {
    if (edges.get(b).size) continue;
    const sb = selected.get(b);
    for (const a of ids) {
      const sa = selected.get(a);
      if (sb.workflow && sa.workflow === sb.workflow && sa.phaseIndex < sb.phaseIndex) edges.get(b).add(a);
    }
  }
  const { stages, cycle } = stageOrder(ids, edges);
  if (cycle.length) result.warnings.push(`Dependency cycle between ${cycle.join(', ')}; run them in listed order and reconcile outputs manually.`);
  result.stages = stages.map((group, i) => ({
    stage: i + 1,
    skills: group,
    parallel_ok: group.length > 1 && group.every(id => selected.get(id).skill.parallel_safe !== false),
  }));

  // 6. Conflicts: declared conflicts + overlapping outputs.
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = selected.get(ids[i]).skill, b = selected.get(ids[j]).skill;
    for (const [x, y] of [[a, b], [b, a]]) {
      for (const c of x.conflicts || []) {
        if (c.skill === y.id) result.conflicts.push({ between: [x.id, y.id], topic: c.topic, resolution: c.resolution, source: 'declared' });
      }
    }
    const shared = (a.outputs || []).filter(o => (b.outputs || []).includes(o));
    if (shared.length) result.conflicts.push({ between: [a.id, b.id], topic: `both produce ${shared.join(', ')}`, resolution: 'Assign one owner for the artifact; the other skill reviews or extends it instead of producing a competing version.', source: 'overlap' });
  }

  // 7. Gap detection: which domain terms of the request does nothing cover?
  // Topic workflows (research) treat the remaining words as the subject of
  // the work, not as expertise that a skill must cover.
  const topicSubject = matched.some(({ w }) => w.subject === 'topic');
  const content = topicSubject ? [] : [...new Set(tokens(query))].filter(t => !isGeneric(t));
  const covered = new Set();
  const vocabs = ids.map(id => vocabulary(selected.get(id).skill));
  for (const { w } of matched) {
    const wv = new Set(tokens([w.name, w.description, ...(w.triggers || []), ...(w.phases || []).flatMap(p => p.steps.flatMap(s => s.when || []))].join(' ').replace(/[|+^]/g, ' ')));
    vocabs.push(wv);
  }
  for (const t of content) if (vocabs.some(v => v.has(t))) covered.add(t);
  const coverage = content.length ? covered.size / content.length : 1;
  result.gaps.coverage = Math.round(coverage * 100) / 100;
  result.gaps.uncovered_terms = content.filter(t => !covered.has(t));
  result.gaps.missing_expertise = ids.length === 0 || coverage < TH.minCoverage;

  // 8. Candidates for uncovered work: skills already installed in the host
  //    but absent from the catalog, then third-party skills (never
  //    auto-installed, only suggested).
  const uncovered = result.gaps.uncovered_terms;
  const fallbackQuery = uncovered.length ? uncovered.join(' ') : (result.gaps.missing_expertise ? query : null);
  if (fallbackQuery && installed.size) {
    const known = new Set([...skills.map(s => s.id), ...external.map(e => e.name)]);
    for (const h of gapCandidates(installedEntries(installed, { exclude: known }), uncovered, fallbackQuery, TH.externalMin, 3)) {
      result.gaps.installed_candidates.push({ id: h.skill.name, score: h.score, matched: h.matched, path: h.skill.path, status: 'installed in this environment but not in the SkillsVilla catalog: read its SKILL.md before relying on it' });
    }
  }
  if (includeExternal && fallbackQuery && external.length) {
    for (const h of gapCandidates(external, uncovered, fallbackQuery, TH.externalMin, 5)) {
      const inst = installed.get(h.skill.name) || [];
      result.gaps.external_candidates.push({
        id: h.skill.id,
        score: h.score,
        matched: h.matched,
        repo: h.skill.repo,
        license: h.skill.license,
        status: inst.length ? `a skill named "${h.skill.name}" is installed (${inst.map(r => r.path).join(', ')}); verify it is this source before use` : 'not installed: requires user authorization to install',
      });
    }
  }

  // 9. Mode + next steps.
  if (ids.length === 0) result.mode = 'missing';
  else if (result.gaps.missing_expertise) result.mode = 'partial';
  else result.mode = ids.length === 1 ? 'single' : 'composed';

  if (ids.length) {
    result.next_steps.push('Read the full SKILL.md of each selected skill (readable_path) before executing it; do not act on names alone.');
    if (result.stages.length > 1) result.next_steps.push('Execute stages in order; pass each handoff artifact to the next skill.');
    if (result.user_inputs.length) result.next_steps.push(`Collect from the user or the existing project: ${result.user_inputs.map(u => u.artifact).join(', ')}.`);
    if (result.conflicts.length) result.next_steps.push('Resolve listed conflicts using core/skillsvilla-orchestrator/references/conflict-resolution.md.');
    result.next_steps.push('Validate against each skill\'s Quality Checklist (`skillsvilla checklist <id>`).');
  }
  if (result.gaps.missing_expertise) {
    result.next_steps.push(`No catalog skill covers: ${result.gaps.uncovered_terms.join(', ') || 'this request'}. Say so explicitly; do not claim a skill was used.`);
    if (result.gaps.installed_candidates.length) result.next_steps.push('Installed skills outside the catalog may help: read them before relying on them.');
    if (result.gaps.external_candidates.length) result.next_steps.push('External candidates exist but are not installed; ask the user before installing anything.');
    result.next_steps.push('Offer to create a specialized skill with skillsvilla-skill-generator, or proceed with general knowledge and label it as such.');
  }
  return result;
}

/**
 * Search a pool for skills that cover uncovered request terms. The rarest
 * uncovered term the pool knows is the anchor: a candidate must match it, or
 * at least two uncovered terms, so generic words cannot carry a match.
 */
function gapCandidates(pool, uncovered, q, minScore, limit) {
  if (!pool.length) return [];
  const index = new SkillIndex(pool);
  const anchor = uncovered.filter(t => index.knows(t)).sort((a, b) => index.idf(b) - index.idf(a))[0];
  const relevant = (h) => !uncovered.length || h.matched.includes(anchor) || h.matched.filter(t => uncovered.includes(t)).length >= 2;
  return index.search(q, { limit: 15 }).filter(h => h.score >= minScore && relevant(h)).slice(0, limit);
}

/** Kahn topological sort into stages. Ties keep insertion order. */
export function stageOrder(ids, edges) {
  const remaining = new Set(ids);
  const done = new Set();
  const stages = [];
  while (remaining.size) {
    const ready = ids.filter(id => remaining.has(id) && [...edges.get(id)].every(d => done.has(d) || !remaining.has(d) && !ids.includes(d)));
    if (!ready.length) {
      const cycle = [...remaining];
      stages.push(cycle);
      return { stages, cycle };
    }
    stages.push(ready);
    for (const id of ready) { remaining.delete(id); done.add(id); }
  }
  return { stages, cycle: [] };
}
