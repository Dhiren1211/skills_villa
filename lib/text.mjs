// Text normalization for skill search: tokenizing, light stemming, stopwords.

// Function words and request filler. These never signal a domain.
export const STOPWORDS = new Set(`
a an the and or but if then else of to in on at by for with without from into onto over under about as is are was were be been being
am do does did doing have has had having i me my mine we our ours you your yours he she it its they them their this that these those
can could would should will shall may might must please help want need like just also so very really some any each every all both
what which who whom whose when where why how there here than too not no nor only own same such more most other few again further
once up down out off via per etc e g ie eg let lets let's using use sure get got able
`.split(/\s+/).filter(Boolean));

// Words that carry little routing signal on their own. They are kept for
// scoring but ignored when measuring how much of a request the selected
// skills cover (gap detection).
export const GENERIC = new Set(`
build create make develop design write produce generate implement do set setup start improve add update fix help turn convert transform
advanced simple basic modern beautiful premium professional good great best better high quality full complete quick fast
small large big latest recent current new
app application website site page web system tool tools platform product service project solution thing stuff
feature features work way part type kind thing things company business startup team user users customer customers
my our their your
deliverable deliverables constraint constraints objective objectives goal goals requirement requirements request output outputs
`.split(/\s+/).filter(Boolean));

/** Very light English stemmer: enough to merge plurals and -ing/-ed forms. */
export function stem(w) {
  if (w.length <= 3) return w;
  if (/ies$/.test(w) && w.length > 4) return w.slice(0, -3) + 'y';
  if (/sses$/.test(w)) return w.slice(0, -2);
  if (/(ss|us|is|ys)$/.test(w)) return w;
  if (/s$/.test(w)) return w.slice(0, -1);
  if (/ing$/.test(w) && w.length > 5) {
    const base = w.slice(0, -3);
    return /(.)\1$/.test(base) && !/(ll|ss)$/.test(base) ? base.slice(0, -1) : base;
  }
  if (/ed$/.test(w) && w.length > 4) {
    const base = w.slice(0, -2);
    return /(.)\1$/.test(base) && !/(ll|ss)$/.test(base) ? base.slice(0, -1) : base;
  }
  return w;
}

// Multi-word and hyphenated forms folded into single tokens before splitting.
const FOLDS = [
  [/\be-?commerce\b/g, 'ecommerce'],
  [/\bweb\s?gpu\b/g, 'webgpu'],
  [/\bfront[\s-]?end\b/g, 'frontend'],
  [/\bback[\s-]?end\b/g, 'backend'],
  [/\bfull[\s-]?stack\b/g, 'fullstack'],
  [/\bgo[\s-]to[\s-]market\b/g, 'gtm'],
  [/\ba11y\b/g, 'accessibility'],
  [/\bui\/ux\b/g, 'ui ux'],
  [/\bai\b/g, 'ai'],
  [/\bllms?\b/g, 'llm'],
  [/\bmodel context protocol\b/g, 'mcp'],
  [/\bretrieval[\s-]augmented generation\b/g, 'rag'],
  [/\bsearch engine optimi[sz]ation\b/g, 'seo'],
  [/\bon[\s-]page\b/g, 'onpage'],
  [/\boptimi[sz]/g, 'optimiz'],
];

export function normalize(text) {
  let t = String(text || '').toLowerCase();
  for (const [re, rep] of FOLDS) t = t.replace(re, rep);
  return t;
}

/** Tokens with stopwords removed and stemming applied. */
export function tokens(text) {
  return normalize(text)
    .split(/[^a-z0-9+#]+/)
    .filter(t => t && !STOPWORDS.has(t) && !/^\d+$/.test(t))
    .map(stem);
}

/** Normalized space-joined token string, used for phrase matching. */
export function phraseString(text) {
  return ' ' + tokens(text).join(' ') + ' ';
}

export function containsPhrase(haystackPhraseString, phrase) {
  const needle = tokens(phrase).join(' ');
  if (!needle) return false;
  return haystackPhraseString.includes(' ' + needle + ' ');
}

const GENERIC_STEMS = new Set([...GENERIC].map(stem));

export function isGeneric(token) {
  return GENERIC.has(token) || GENERIC_STEMS.has(token);
}
