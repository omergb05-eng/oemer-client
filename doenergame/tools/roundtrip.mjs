#!/usr/bin/env node
// Round-trip proof: building src/ WITHOUT v2 code must reproduce the original
// legacy file byte-for-byte. Run after any change to the split/build tooling.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
const orig = 'legacy/doenerladen_3.original.html';
const rebuilt = 'build/legacy-rebuild.html';
execFileSync(process.execPath, ['tools/build.mjs', '--no-v2'], { stdio: 'inherit' });
const a = fs.readFileSync(orig), b = fs.readFileSync(rebuilt);
const h = x => crypto.createHash('sha256').update(x).digest('hex');
if (a.equals(b)) { console.log(`ROUNDTRIP OK  sha256=${h(a)}  (${a.length} bytes)`); process.exit(0); }
let i = 0; while (i < a.length && a[i] === b[i]) i++;
console.error(`ROUNDTRIP FAILED: sizes ${a.length} vs ${b.length}, first diff at byte ${i}`);
console.error('orig   :', JSON.stringify(a.slice(Math.max(0, i - 80), i + 80).toString()));
console.error('rebuilt:', JSON.stringify(b.slice(Math.max(0, i - 80), i + 80).toString()));
process.exit(1);
