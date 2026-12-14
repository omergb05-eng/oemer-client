#!/usr/bin/env node
// Splits the monolithic legacy HTML into editable source fragments under src/.
// Run ONCE from the original file. The result must rebuild byte-identically
// (see tools/roundtrip.mjs). Never run it again on a modified build: it would
// overwrite your edits in src/.
//
// Usage: node tools/split.mjs [legacy/doenerladen_3.original.html] [--force]
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const input = args.find(a => !a.startsWith('--')) || 'legacy/doenerladen_3.original.html';
const force = args.includes('--force');
if (fs.existsSync('src/index.template.html') && !force) {
  console.error('src/ already exists. Use --force to overwrite (this destroys edits!).');
  process.exit(1);
}
const text = fs.readFileSync(input, 'utf8');
const L = text.split('\n'); // last element is '' because the file ends with \n
const find = (re, from = 0) => { for (let i = from; i < L.length; i++) if (re.test(L[i])) return i; return -1; };
const findLast = (re, to = L.length - 1, from = 0) => { for (let i = to; i >= from; i--) if (re.test(L[i])) return i; return -1; };

// ---- locate blocks (0-based line indexes) ----
const iStyle = find(/^<style>$/);
const iStyleEnd = find(/^<\/style>$/, iStyle);
const iBody = find(/^<body>$/, iStyleEnd);
const iS1 = find(/^<script>\/\* Three\.js/, iBody);
const iS1End = find(/^<\/script>$/, iS1);
const iS2 = iS1End + 1; // <script>/* DönerPhone-Figur ...
const iS2End = find(/^<\/script>$/, iS2);
const iS3 = iS2End + 1; // <script>
const iS3End = find(/^<\/script>$/, iS3 + 1);
const iOm = iS3End + 1; // <script type="text/plain" id="omSrc">...
if (!/^<script>$/.test(L[iS3]) || !/id="omSrc"/.test(L[iOm])) throw new Error('unexpected layout');
const iOmEnd = find(/@@\/SCRIPT@@><\/body><\/html><\/script>$/, iOm);
// remaining lines: iOmEnd+1 .. end ("</body>", "</html>", "")

// ---- asset extraction ----
const assets = new Map(); // name -> payload
const used = new Set();
function hintFor(before) {
  const b = before.slice(-160);
  let m;
  if ((m = b.match(/id="([\w-]+)"[^<]*$/))) return m[1];
  if ((m = b.match(/(?:const|let|var)\s+([\w$]+)\s*=\s*\{?\s*["']?$/))) return m[1];
  if ((m = b.match(/["']?([\w$ -]+?)["']?\s*:\s*\[?\s*['"]?(?:data:[\w/+.-]+;base64,)?$/))) return m[1].trim().replace(/\s+/g, '_');
  if ((m = b.match(/([.#][\w-]+)[^{}]*\{[^{}]*$/))) return 'css' + m[1].replace(/[.#]/g, '-');
  if ((m = b.match(/([\w$]+)\s*=\s*["']?(?:data:[\w/+.-]+;base64,)?$/))) return m[1];
  return 'blob';
}
function kindFor(before) {
  const m = before.slice(-80).match(/data:(\w+)\/[\w+.-]+;base64,$/);
  if (m) return { audio: 'audio', image: 'images', font: 'fonts' }[m[1]] || 'data';
  if (/GLB/.test(before.slice(-60))) return 'models';
  if (/WASM|_JS\s*=\s*"$/.test(before.slice(-60))) return 'wasm';
  return 'data';
}
function extract(lines, prefix) {
  const re = /[A-Za-z0-9+/]{1500,}={0,2}/g;
  return lines.map(line => {
    if (line.length < 1500) return line;
    return line.replace(re, (payload, offset) => {
      const before = line.slice(0, offset);
      const kind = kindFor(before);
      let base = (prefix + '-' + hintFor(before)).replace(/[^\w.-]/g, '_').slice(0, 60);
      let name = `${kind}/${base}`; let n = 2;
      while (used.has(name)) name = `${kind}/${base}-${n++}`;
      used.add(name);
      assets.set(name, payload);
      return `{{asset:${name}}}`;
    });
  });
}

const W = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const slice = (a, b) => L.slice(a, b + 1); // inclusive

// clean output dirs
if (force) for (const d of ['src/css/10-legacy.css', 'src/html', 'src/js/vendor', 'src/js/main', 'src/assets', 'src/omobile']) fs.rmSync(d, { recursive: true, force: true });

// head (lines before <style>)
const head = slice(0, iStyle - 1).join('\n');
// CSS
W('src/css/10-legacy.css', extract(slice(iStyle + 1, iStyleEnd - 1), 'css').join('\n'));
// between </style> and <body> (normally "</head>")
const midHead = slice(iStyleEnd + 1, iBody - 1).join('\n');
// body markup (from line after <body> up to line before script 1)
W('src/html/body.html', extract(slice(iBody + 1, iS1 - 1), 'body').join('\n'));
// script 1: vendor (keep opening line with comment in the file)
W('src/js/vendor/three-bundle.js', slice(iS1, iS1End - 1).join('\n'));
// script 2: DP3 assets
W('src/js/vendor/dp3-assets.js', extract(slice(iS2, iS2End - 1), 'dp3').join('\n'));
// script 3: main IIFE split at top-level section markers
const mainLines = slice(iS3 + 1, iS3End - 1);
const isMarker = s => /^  \/\/ ={3,}/.test(s);
const cuts = [0];
for (let i = 1; i < mainLines.length; i++) if (isMarker(mainLines[i]) && !isMarker(mainLines[i - 1])) cuts.push(i);
// tail: bootstrap (renderAccountPicker + updateHud + IIFE close) — v2 code is inserted before it
const iTail = (() => { for (let i = mainLines.length - 1; i >= 0; i--) if (/^  renderAccountPicker\(\);$/.test(mainLines[i])) return i; return -1; })();
if (iTail < 0) throw new Error('bootstrap tail not found');
if (!cuts.includes(iTail)) cuts.push(iTail);
cuts.sort((a, b) => a - b);
const order = [];
for (let c = 0; c < cuts.length; c++) {
  const a = cuts[c], b = (cuts[c + 1] ?? mainLines.length) - 1;
  const chunk = mainLines.slice(a, b + 1);
  let title = 'prelude';
  if (c > 0) {
    const t = chunk.slice(0, 3).map(s => s.replace(/^\s*\/\/\s*/, '').replace(/[=╔║╚─]/g, '').trim()).find(s => s.length > 2) || 'section';
    title = t;
  }
  if (a === iTail) title = 'bootstrap';
  const slug = title.normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 40) || 'section';
  const fname = `${String(c * 10).padStart(3, '0')}-${slug}.js`;
  W(`src/js/main/${fname}`, extract(chunk, 'main-' + slug.slice(0, 20)).join('\n'));
  order.push(fname);
}
// omobile document (opaque, verbatim; keep the <script type="text/plain"> wrapper lines in the file)
W('src/omobile/om.template.html', slice(iOm, iOmEnd).join('\n'));
const tail = slice(iOmEnd + 1, L.length - 1).join('\n');

// assets
for (const [name, payload] of assets) W(`src/assets/${name}.b64`, payload);

// template. {{V2_*}} markers expand to '' when there is no v2 code (round-trip identity).
const tpl = [
  head,
  '<style>',
  '{{include:css/10-legacy.css}}{{V2_CSS}}',
  '</style>',
  midHead,
  '<body>',
  '{{include:html/body.html}}{{V2_HTML}}',
  '{{include:js/vendor/three-bundle.js}}',
  '</script>',
  '{{include:js/vendor/dp3-assets.js}}',
  '</script>',
  '<script>',
  '{{MAIN}}',
  '</script>',
  '{{include:omobile/om.template.html}}',
  tail,
].join('\n');
W('src/index.template.html', tpl);
W('src/js/main/_order.json', JSON.stringify(order, null, 2) + '\n');
console.log(`split ok: ${order.length} main fragments, ${assets.size} assets`);
