#!/usr/bin/env node
// Wrapper for `skillsvilla check-duplicates` so it can run without a global install.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../bin/skillsvilla.mjs', import.meta.url));
const r = spawnSync(process.execPath, [cli, 'check-duplicates', ...process.argv.slice(2)], { stdio: 'inherit' });
process.exit(r.status ?? 1);
