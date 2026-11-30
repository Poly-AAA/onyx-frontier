/** Bundle IIFE + pack hors-ligne (JSON inlinés, GLB/wasm gzip+base64) pour file://. */
import { build } from "esbuild";
import { copyFileSync, statSync, readdirSync, readFileSync, writeFileSync, rmSync, existsSync, mkdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { minify } from "terser";

copyFileSync("node_modules/@dimforge/rapier3d-compat/dist/rapier_wasm3d_bg.wasm", "assets/rapier.wasm");

const wasmOut = {
  name: "rapier-wasm-out",
  setup(b) {
    b.onLoad({ filter: /rapier3d-compat[\\/]dist[\\/]rapier\.mjs$/ }, async (a) => {
      const { readFile } = await import("node:fs/promises");
      let s = await readFile(a.path, "utf8");
      const i = s.indexOf('toByteArray("AGFzbQ'), st = s.lastIndexOf("module_or_path:", i), end0 = s.indexOf('")', i) + 2, end = s.startsWith(".buffer", end0) ? end0 + 7 : end0;
      if (i < 0 || st < 0) throw new Error("motif wasm Rapier introuvable");
      s = s.slice(0, st) + 'module_or_path:(globalThis.__NF_WASM__||new URL("assets/rapier.wasm",document.baseURI))' + s.slice(end);
      return { contents: s, loader: "js" };
    });
  },
};

mkdirSync("dist", { recursive: true });
if (existsSync("dist")) for (const f of readdirSync("dist")) if (/\.(js|html|css)$/.test(f)) rmSync("dist/" + f);

// --- pack : data JSON + binaires gzip+base64 ---
function walk(dir, acc = []) {
  for (const n of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, n.name);
    if (n.isDirectory()) walk(p, acc);
    else if (/\.(glb|wasm)$/.test(n.name)) acc.push(p);
  }
  return acc;
}
const files = {};
for (const p of walk("assets")) {
  const gz = gzipSync(readFileSync(p), { level: 9 });
  files[p.replace(/\\/g, "/")] = gz.toString("base64");
}
const data = {};
for (const f of readdirSync("data")) {
  if (!f.endsWith(".json")) continue;
  data[f] = JSON.parse(readFileSync("data/" + f, "utf8"));
}
const pack = "globalThis.NF_PACK=" + JSON.stringify({ v: 1, enc: "gz+b64", files, data }) + ";\n";
writeFileSync("dist/pack.js", pack);
console.log("pack.js", (pack.length / 1e6).toFixed(2), "Mo ; fichiers", Object.keys(files).length, "; json", Object.keys(data).length);

await build({
  entryPoints: ["src/main.js"],
  bundle: true,
  format: "iife",
  minify: true,
  outfile: "dist/ow.js",
  target: "es2022",
  legalComments: "none",
  drop: ["console", "debugger"],
  plugins: [wasmOut],
});
const r = await minify(readFileSync("dist/ow.js", "utf8"), { module: false, ecma: 2020, compress: { passes: 2 }, mangle: true });
writeFileSync("dist/ow.js", r.code);

const css = readFileSync("style.css", "utf8");
const html = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"/>
<title>Néo-Faille — open world V1</title><link rel="icon" href="data:,"/>
<style>${css}</style></head>
<body>
<canvas id="view"></canvas>
<div id="hud">Chargement…</div>
<div id="toast"></div>
<div id="loading">Néo-Faille — chargement du monde…</div>
<nav id="bar">
  <button id="zoomOut">Cam −</button><button id="zoomIn">Cam +</button>
  <button id="pmMinus">PM −</button><button id="pmPlus">PM +</button>
  <button id="rotL">Rot −</button><button id="rotR">Rot +</button><button id="persoBtn">Perso 1</button>
  <button id="modeBtn">Marcher</button><button id="saveBtn">Sauver</button><button id="creditsBtn">Crédits</button>
</nav>
<aside id="credits" hidden>
  <header><strong>Crédits</strong> <button id="creditsClose" type="button">Fermer</button></header>
  <div class="credits-body">
    <p><strong>Vinrax</strong> — personnages flic, civil homme et secrétaire (usage libre, crédit obligatoire).</p>
    <p><strong>godgoldfear</strong> — décors industriels PSX, licence Creative Commons Attribution 4.0 (CC-BY 4.0).</p>
    <p>CSAF — PSX Characters Sampler (joueur). Sh4rkDev — Everyday NPCs. LowPoly Lanka — villageois. Elbolilloduro / valsekamerplant — props urbains. Elegant Crow — nature. reodesuxz — véhicules. MBDesigns — hover car (CC0). three.js (MIT), Rapier (Apache-2.0).</p>
    <p>Liste complète : CREDITS.md</p>
  </div>
</aside>
<script src="pack.js"></script>
<script src="ow.js"></script>
</body></html>
`;
writeFileSync("dist/index.html", html);

const js = statSync("dist/ow.js").size, pk = statSync("dist/pack.js").size;
console.log("JS ow.js", (js / 1e6).toFixed(2), "Mo ; pack", (pk / 1e6).toFixed(2), "Mo ; chargé estimé", ((js + pk) / 1e6).toFixed(2), "Mo");
console.log("assets/rapier.wasm", (statSync("assets/rapier.wasm").size / 1e6).toFixed(2), "Mo");
