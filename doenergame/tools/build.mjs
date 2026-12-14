#!/usr/bin/env node
// DönerGame build: assembles src/ into one self-contained HTML file.
//   node tools/build.mjs            -> dist/doenergame.html (production)
//   node tools/build.mjs --dev      -> dist/doenergame.dev.html (debug API always on)
//   node tools/build.mjs --no-v2    -> build/legacy-rebuild.html (legacy only, no v2 code)
//   node tools/build.mjs --check    -> also runs syntax checks on the assembled scripts
//   --out=<file>                    -> custom output path
// Zero dependencies. Plain Node >= 18.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import os from 'node:os';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, 'src');
const args = process.argv.slice(2);
const has = f => args.includes(f);
const dev = has('--dev');
const noV2 = has('--no-v2');
const check = has('--check');
const outArg = (args.find(a => a.startsWith('--out=')) || '').slice(6);
const out = outArg ? path.resolve(outArg) : path.join(ROOT, noV2 ? 'build/legacy-rebuild.html' : dev ? 'dist/doenergame.dev.html' : 'dist/doenergame.html');

const read = p => fs.readFileSync(path.join(SRC, p), 'utf8');
const exists = p => fs.existsSync(path.join(SRC, p));

function expandAssets(s) {
  return s.replace(/\{\{asset:([\w./-]+)\}\}/g, (_, name) => read(`assets/${name}.b64`));
}

// ---------- v2 parts ----------
function v2List(file) {
  if (!exists(file)) return [];
  return JSON.parse(read(file)).filter(x => typeof x === 'string' && !x.startsWith('#'));
}
function v2Css() {
  if (noV2) return '';
  const files = v2List('css/_v2_order.json');
  if (!files.length) return '';
  return '\n' + files.map(f => read(`css/${f}`)).join('\n');
}
function v2Html() {
  if (noV2) return '';
  const files = v2List('html/_v2_order.json');
  if (!files.length) return '';
  return '\n' + files.map(f => read(`html/${f}`)).join('\n');
}
function v2Js() {
  if (noV2) return '';
  const files = v2List('js/v2/_order.json');
  if (!files.length) return '';
  const parts = files.map(f => {
    const code = read(`js/v2/${f}`);
    return `  // ---- v2/${f} ----\n${code}`;
  });
  const flags = `  const DG_BUILD = ${JSON.stringify({ dev, time: process.env.SOURCE_DATE_EPOCH ? +process.env.SOURCE_DATE_EPOCH * 1000 : Date.now() })};`;
  // The whole v2 block is isolated: if it throws, the legacy game still boots.
  return ['  try {', flags, ...parts, "  } catch (e) { console.error('[DG] v2 failed to load', e); }"].join('\n') + '\n';
}

function buildMain() {
  const order = JSON.parse(read('js/main/_order.json'));
  const chunks = [];
  for (const f of order) {
    if (/bootstrap/.test(f)) { const v = v2Js(); if (v) chunks.push(v.replace(/\n$/, '')); }
    chunks.push(expandAssets(read(`js/main/${f}`)));
  }
  return chunks.join('\n');
}

let html = read('index.template.html');
html = html.replace(/\{\{(include:[\w./-]+|V2_CSS|V2_HTML|MAIN)\}\}/g, (_, key) => {
  if (key === 'V2_CSS') return v2Css();
  if (key === 'V2_HTML') return v2Html();
  if (key === 'MAIN') return buildMain();
  const p = key.slice(8);
  const s = read(p);
  return p.startsWith('omobile/') || p.includes('three-bundle') ? s : expandAssets(s);
});
if (/\{\{asset:/.test(html.replace(/<script type="text\/plain" id="omSrc">[\s\S]*$/, ''))) {
  console.error('unexpanded asset placeholder'); process.exit(1);
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
const mb = (Buffer.byteLength(html) / 1048576).toFixed(2);
console.log(`built ${path.relative(ROOT, out)} (${mb} MB)${noV2 ? ' [legacy only]' : ''}${dev ? ' [dev]' : ''}`);

if (check) {
  // Syntax-check every classic <script> block (not the omSrc text block).
  const re = /<script>([\s\S]*?)<\/script>/g;
  let m, i = 0, ok = true;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dgchk-'));
  while ((m = re.exec(html))) {
    const f = path.join(tmp, `s${i++}.js`);
    fs.writeFileSync(f, m[1]);
    try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
    catch (e) { ok = false; console.error(`syntax error in <script> #${i}:\n` + String(e.stderr).split('\n').slice(0, 8).join('\n')); }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  if (!ok) process.exit(1);
  console.log(`check ok: ${i} script blocks parse`);
}
