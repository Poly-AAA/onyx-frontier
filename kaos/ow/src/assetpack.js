/** Pack hors-ligne (JSON + binaires gzip+base64) ou fetch HTTP. */
export function getJSON(name) {
  const d = globalThis.NF_PACK && globalThis.NF_PACK.data;
  if (d && d[name]) return Promise.resolve(JSON.parse(JSON.stringify(d[name])));
  return fetch("data/" + name).then((r) => { if (!r.ok) throw new Error("data/" + name); return r.json(); });
}

export async function inflateB64(b64) {
  const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  if (typeof DecompressionStream !== "function") throw new Error("DecompressionStream manquant");
  return new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

export async function assetBuffer(url) {
  const files = globalThis.NF_PACK && globalThis.NF_PACK.files;
  const key = String(url).replace(/^\.\//, "");
  if (files && files[key]) return inflateB64(files[key]);
  const r = await fetch(url);
  if (!r.ok) throw new Error("asset " + url);
  return r.arrayBuffer();
}

export async function wasmBytes() {
  const files = globalThis.NF_PACK && globalThis.NF_PACK.files;
  if (files && files["assets/rapier.wasm"]) return inflateB64(files["assets/rapier.wasm"]);
  return null;
}
