// Shared helpers: repository paths, JSON IO, SKILL.md frontmatter parsing.
// Zero dependencies by design so the tooling runs anywhere Node >= 18 runs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const p = (...parts) => path.join(ROOT, ...parts);
export const rel = (abs) => path.relative(ROOT, abs).split(path.sep).join('/');

export function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    throw new Error(`Cannot read JSON ${file}: ${err.message}`);
  }
}

export function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}

export function exists(file) {
  try { fs.accessSync(file); return true; } catch { return false; }
}

/** Recursively list files named `name` under dir (skips dot-directories and node_modules). */
export function findFiles(dir, name, acc = []) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return acc; }
  for (const e of entries) {
    if ((e.isDirectory() && e.name.startsWith('.')) || e.name === 'node_modules') continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) findFiles(full, name, acc);
    else if (e.name === name) acc.push(full);
  }
  return acc;
}

/**
 * Parse the YAML frontmatter subset used by Agent Skills:
 * scalar `key: value`, quoted scalars, block scalars (| and >), and one level
 * of nested string maps (used by `metadata:`). Returns { data, body, error }.
 */
export function parseFrontmatter(text) {
  const src = text.replace(/^﻿/, '');
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!m) return { data: null, body: src, error: 'missing YAML frontmatter (file must start with ---)' };
  const lines = m[1].split(/\r?\n/);
  const data = {};
  let error = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const kv = line.match(/^([A-Za-z0-9_-]+):[ \t]*(.*)$/);
    if (!kv) { error = `unparseable frontmatter line ${i + 2}: ${line}`; continue; }
    const key = kv[1];
    let val = kv[2].trim();
    if (/^[|>][-+]?$/.test(val)) {
      const folded = val.startsWith('>');
      const buf = [];
      while (i + 1 < lines.length && (/^\s+\S/.test(lines[i + 1]) || lines[i + 1].trim() === '')) buf.push(lines[++i].trim());
      data[key] = folded ? buf.join(' ').replace(/\s+/g, ' ').trim() : buf.join('\n').trim();
    } else if (val === '') {
      const map = {};
      while (i + 1 < lines.length && /^\s+[A-Za-z0-9_.-]+:/.test(lines[i + 1])) {
        const sub = lines[++i].trim().match(/^([A-Za-z0-9_.-]+):\s*(.*)$/);
        map[sub[1]] = unquote(sub[2].trim());
      }
      data[key] = Object.keys(map).length ? map : '';
    } else {
      data[key] = unquote(val);
    }
  }
  return { data, body: src.slice(m[0].length), error };
}

function unquote(v) {
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    const inner = v.slice(1, -1);
    return v.startsWith('"') ? inner.replace(/\\"/g, '"').replace(/\\n/g, '\n') : inner.replace(/''/g, "'");
  }
  return v;
}

/** Extract the body of a markdown section whose heading contains `title`. */
export function extractSection(markdown, title) {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex(l => /^#{2,3}\s/.test(l) && l.toLowerCase().includes(title.toLowerCase()));
  if (start === -1) return null;
  const level = lines[start].match(/^#+/)[0].length;
  const out = [];
  for (let i = start + 1; i < lines.length; i++) {
    const h = lines[i].match(/^(#+)\s/);
    if (h && h[1].length <= level) break;
    out.push(lines[i]);
  }
  return out.join('\n').trim();
}

export const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
