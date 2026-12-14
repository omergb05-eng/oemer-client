#!/usr/bin/env node
// Produces build/stripped.html: a readable view of a (huge) HTML file.
// Any line longer than MAX chars is truncated and marked with …[TRUNC n].
// Usage: node tools/strip.mjs [input=dist/doenergame.html] [output=build/stripped.html] [max=1500]
import fs from 'node:fs';
import path from 'node:path';
const [,, inArg, outArg, maxArg] = process.argv;
const input = inArg || (fs.existsSync('dist/doenergame.html') ? 'dist/doenergame.html' : 'legacy/doenerladen_3.original.html');
const output = outArg || 'build/stripped.html';
const MAX = +maxArg || 1500;
const lines = fs.readFileSync(input, 'utf8').split('\n');
const out = lines.map(l => l.length > MAX ? l.slice(0, MAX) + `…[TRUNC ${l.length - MAX}]` : l);
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, out.join('\n'));
console.log(`stripped ${input} -> ${output} (${lines.length} lines)`);
