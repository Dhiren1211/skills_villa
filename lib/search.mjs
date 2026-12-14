// Skill search: field-weighted BM25 over catalog metadata plus phrase-trigger
// bonuses. Operates on metadata only (discovery levels 1-2), never on full
// SKILL.md bodies, so searching thousands of skills costs no agent context.
import { tokens, phraseString, containsPhrase } from './text.mjs';

const FIELD_WEIGHTS = {
  name: 3,
  id: 3,
  triggers: 2.5,
  tags: 2,
  capabilities: 1.5,
  category: 1.5,
  description: 1,
};

const K1 = 1.2;
const B = 0.6;
const TRIGGER_PHRASE_BONUS = 2.5;

function docTerms(skill) {
  const tf = new Map();
  for (const [field, weight] of Object.entries(FIELD_WEIGHTS)) {
    const value = skill[field];
    const text = Array.isArray(value) ? value.join(' . ') : (value || '');
    const fieldText = field === 'id' ? String(text).replace(/[-:]/g, ' ') : text;
    for (const t of tokens(fieldText)) tf.set(t, (tf.get(t) || 0) + weight);
  }
  return tf;
}

export class SkillIndex {
  constructor(skills) {
    this.skills = skills;
    this.docs = skills.map(docTerms);
    this.lengths = this.docs.map(d => [...d.values()].reduce((a, b) => a + b, 0));
    this.avgLen = this.lengths.reduce((a, b) => a + b, 0) / Math.max(1, this.lengths.length);
    this.df = new Map();
    for (const d of this.docs) for (const t of d.keys()) this.df.set(t, (this.df.get(t) || 0) + 1);
  }

  idf(term) {
    const n = this.skills.length;
    const df = this.df.get(term) || 0;
    return Math.log(1 + (n - df + 0.5) / (df + 0.5));
  }

  /** Return [{skill, score, matched:[terms], phrases:[triggers]}] sorted by score. */
  search(query, { limit = 10, minScore = 0 } = {}) {
    const qTerms = [...new Set(tokens(query))];
    const qPhrase = phraseString(query);
    const results = [];
    this.skills.forEach((skill, i) => {
      const doc = this.docs[i];
      let score = 0;
      const matched = [];
      for (const t of qTerms) {
        const f = doc.get(t);
        if (!f) continue;
        matched.push(t);
        const norm = f * (K1 + 1) / (f + K1 * (1 - B + B * this.lengths[i] / this.avgLen));
        score += this.idf(t) * norm;
      }
      const phrases = (skill.triggers || []).filter(tr => tokens(tr).length > 1 && containsPhrase(qPhrase, tr));
      score += phrases.length * TRIGGER_PHRASE_BONUS;
      if (score > minScore) results.push({ skill, score: Math.round(score * 100) / 100, matched, phrases });
    });
    results.sort((a, b) => b.score - a.score || a.skill.id.localeCompare(b.skill.id));
    return results.slice(0, limit);
  }

  /** Does any document in the index contain this term? */
  knows(term) {
    return this.df.has(term);
  }
}

/** Token vocabulary of a skill (all metadata fields). */
export function vocabulary(skill) {
  return new Set(docTerms(skill).keys());
}
