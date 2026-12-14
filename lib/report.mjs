// Verifies an agent's skill report against the catalog and (optionally) the
// plan it was given. This is a mechanical honesty check: it cannot prove a
// skill was followed, but it catches claims that cannot be true.
//
// Expected report lines (see the orchestrator's Expected Outputs):
//   Skills used: ui-ux-design (read SKILL.md), accessibility (read SKILL.md + references/x.md)
//   Unavailable: webgpu-shader-pipeline: not installed
import { loadAll } from './catalog.mjs';
import { scanInstalled } from './agents.mjs';

function parseList(line) {
  // Split on commas that are not inside parentheses.
  const items = [];
  let depth = 0, cur = '';
  for (const ch of line) {
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) { items.push(cur); cur = ''; } else cur += ch;
  }
  items.push(cur);
  return items.map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^([a-z0-9][a-z0-9:-]*)\s*(?:\((.*)\))?/i);
    return m ? { id: m[1].toLowerCase(), detail: m[2] || '' } : null;
  }).filter(Boolean);
}

export function parseReport(text) {
  const get = (label) => {
    const m = text.match(new RegExp(`^\\s*${label}\\s*:\\s*(.*)$`, 'im'));
    return m && !/^(none|n\/a|-)?\s*$/i.test(m[1]) ? parseList(m[1]) : [];
  };
  return { used: get('Skills used'), unavailable: get('Unavailable'), hasValidation: /^\s*Validation\s*:/im.test(text), hasLimitations: /^\s*Limitations\s*:/im.test(text) };
}

/**
 * @param {string} text   the agent's final report
 * @param {object} [opts] { plan, catalog, installed }
 * @returns {{ok:boolean, errors:string[], warnings:string[], used:object[]}}
 */
export function verifyReport(text, { plan = null, catalog = null, installed = null } = {}) {
  const errors = [];
  const warnings = [];
  const report = parseReport(text);
  const { skills, external } = catalog || loadAll();
  const inst = installed || scanInstalled();
  if (!/^\s*Skills used\s*:/im.test(text)) errors.push('report has no "Skills used:" line');
  if (!report.hasValidation) warnings.push('report has no "Validation:" line');
  if (!report.hasLimitations) warnings.push('report has no "Limitations:" line');

  for (const u of report.used) {
    const bundled = skills.find(s => s.id === u.id);
    const ext = external.find(s => s.id === u.id || s.name === u.id);
    if (!bundled && !ext && !inst.has(u.id)) {
      errors.push(`claims to have used "${u.id}", which does not exist in the catalog or any installed skill folder`);
      continue;
    }
    if (!bundled && ext && !inst.has(ext.name)) {
      errors.push(`claims to have used external skill "${u.id}", which is not installed: its instructions were not available`);
      continue;
    }
    if (!/read|loaded/i.test(u.detail)) warnings.push(`"${u.id}" is listed as used without saying its SKILL.md was read`);
    if (plan && plan.skills && !plan.skills.some(s => s.id === u.id)) warnings.push(`"${u.id}" was not selected by the plan; the report should say why it was added`);
  }
  if (plan?.gaps?.missing_expertise && report.used.length === 0 && report.unavailable.length === 0) {
    warnings.push('the plan reported missing expertise but the report lists nothing as unavailable');
  }
  return { ok: errors.length === 0, errors, warnings, used: report.used };
}
