#!/usr/bin/env node
// Checks that external https links cited in SkillsVilla's own markdown files
// resolve. Network-dependent, so it is NOT part of `npm run check`.
// Usage: node scripts/check-external-links.mjs [--timeout 15000]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const timeout = Number(process.argv[process.argv.indexOf('--timeout') + 1]) || 15000;
const dirs = ['core', 'generators', 'skills', 'templates', 'integrations', 'docs'];

function mdFiles(dir, acc = []) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return acc; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) mdFiles(full, acc);
    else if (e.name.endsWith('.md')) acc.push(full);
  }
  return acc;
}

const links = new Map();
for (const f of [...dirs.flatMap(d => mdFiles(path.join(root, d))), path.join(root, 'README.md')]) {
  if (!fs.existsSync(f)) continue;
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/https:\/\/[^\s)>"'`]+/g)) {
    const url = m[0].replace(/[.,;:]+$/, '');
    if (!links.has(url)) links.set(url, new Set());
    links.get(url).add(path.relative(root, f).split(path.sep).join('/'));
  }
}

async function check(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(url, { method, redirect: 'follow', signal: AbortSignal.timeout(timeout), headers: { 'user-agent': 'skillsvilla-link-check' } });
      if (res.ok) return { status: res.status, ok: true };
      if (method === 'GET') return { status: res.status, ok: false };
    } catch (err) {
      if (method === 'GET') return { status: err.name, ok: false };
    }
  }
}

const results = await Promise.all([...links.keys()].map(async u => ({ url: u, ...(await check(u)) })));
let broken = 0;
for (const r of results.sort((a, b) => a.url.localeCompare(b.url))) {
  if (r.ok) continue;
  const blocked = [401, 403, 429].includes(r.status);
  if (!blocked) broken++;
  console.log(`${blocked ? 'BLOCKED' : 'BROKEN '} ${r.status}  ${r.url}\n         in ${[...links.get(r.url)].join(', ')}`);
}
console.log(`${results.length} links checked: ${results.filter(r => r.ok).length} ok, ${broken} broken, ${results.length - broken - results.filter(r => r.ok).length} blocked (bot protection; verify manually)`);
process.exit(broken ? 1 : 0);
