/** Décors statiques (props + véhicules) chargés depuis data/props.json, shader PSX via psxify. */
export function placeProps(eng, list) {
  const { THREE } = eng;
  const objects = [];
  const ready = Promise.all((list || []).map(async (it) => {
    try {
      const g = await eng.loadGLB(it.url);
      const o = eng.psxify(g.scene.clone());
      if (it.height) eng.normalize(o, it.height);
      if (it.scale && it.scale !== 1) o.scale.multiplyScalar(it.scale);
      o.position.set(...it.pos);
      if (it.rot) o.rotation.y = it.rot;
      o.userData.dirt = it.dirt || (it.kind === "vehicle" ? "vehicle" : "prop");
      o.userData.dirtId = it.id;
      o.userData.kind = it.kind || "prop";
      if (it.id === "industrial") mergeStatic(THREE, o);
      eng.scene.add(o);
      objects.push(o);
      return o;
    } catch (e) { return null; }
  }));
  return { objects, ready };
}

/** Fusionne les sous-meshes statiques (même matériau) ; ignore les skins. */
function mergeStatic(THREE, root) {
  const bins = new Map();
  const remove = [];
  root.updateWorldMatrix(true, true);
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o === root) return;
    const g = o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    // ramener dans l'espace du root
    const inv = root.matrixWorld.clone().invert();
    g.applyMatrix4(inv);
    if (!bins.has(o.material)) bins.set(o.material, []);
    bins.get(o.material).push(g);
    remove.push(o);
  });
  if (remove.length < 3) return; // pas la peine
  remove.forEach((o) => o.parent && o.parent.remove(o));
  for (const [mat, geos] of bins) {
    const pos = [], nor = [], uv = [], idx = [];
    let off = 0;
    for (const g of geos) {
      const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, nv = p.count;
      for (let i = 0; i < nv; i++) {
        pos.push(p.getX(i), p.getY(i), p.getZ(i));
        if (n) nor.push(n.getX(i), n.getY(i), n.getZ(i)); else nor.push(0, 1, 0);
        if (u) uv.push(u.getX(i), u.getY(i)); else uv.push(0, 0);
      }
      if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx.push(a[i] + off); }
      else { for (let i = 0; i < nv; i++) idx.push(off + i); }
      off += nv;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(off > 65535 ? new Uint32Array(idx) : idx);
    const m = new THREE.Mesh(geo, mat);
    root.add(m);
  }
}
