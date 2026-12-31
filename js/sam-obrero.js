// Trabaja en segundo plano para que la página no se congele mientras recorta. Lo usa sam.js.
const L = 1024, M = 256, base = new URL('../lib/ia/', import.meta.url); let abierto; const vistas = [];
async function bajar(nombre) {
  const u = new URL(nombre, base).href, c = await self.caches?.open('parfums-ia-1').catch(() => null), g = await c?.match(u); if (g) return g.arrayBuffer();
  const r = await fetch(u); if (!r.ok) throw new Error('No se pudo bajar el recortador de precisión.'); await c?.put(u, r.clone()).catch(() => {}); return r.arrayBuffer();
}
const abrir = () => abierto ||= (async () => {
  const ort = await import('../lib/ia/ort.wasm.min.mjs'); ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = base.href;
  const uno = async (...n) => ort.InferenceSession.create(await new Blob(await Promise.all(n.map(bajar))).arrayBuffer(), { executionProviders: ['wasm'], enableCpuMemArena: false, enableMemPattern: false });
  return { ort, mano: await uno('sam2-mano.onnx'), ojo: await uno('sam2-ojo-0.onnx', 'sam2-ojo-1.onnx') };
})().catch(e => { abierto = null; throw e; });
const T = {
  abrir: async () => { await abrir(); },
  async ver({ clave, d }) {
    if (vistas.some(v => v.clave === clave)) return; if (!d) return 'falta'; const { ort, ojo } = await abrir(), n = L * L, t = new Float32Array(n * 3);
    [[.485, .229], [.456, .224], [.406, .225]].forEach(([m, e], c) => { for (let i = 0; i < n; i++) t[c * n + i] = (d[i * 4 + c] / 255 - m) / e; });
    const sale = await ojo.run({ image: new ort.Tensor('float32', t, [1, 3, L, L]) }); vistas.push({ clave, sale }); if (vistas.length > 2) vistas.shift();
  },
  async pedir({ clave, puntos, previa }) {
    const { ort, mano } = await abrir(), v = vistas.find(q => q.clave === clave).sale, p = new Float32Array(puntos.length * 2), l = new Float32Array(puntos.length); puntos.forEach(([x, y, t], i) => { p[i * 2] = x * L; p[i * 2 + 1] = y * L; l[i] = t; });
    const r = await mano.run({ image_embed: v.image_embed, high_res_feats_0: v.high_res_feats_0, high_res_feats_1: v.high_res_feats_1, point_coords: new ort.Tensor('float32', p, [1, l.length, 2]), point_labels: new ort.Tensor('float32', l, [1, l.length]), mask_input: new ort.Tensor('float32', previa || new Float32Array(M * M), [1, 1, M, M]), has_mask_input: new ort.Tensor('float32', new Float32Array([previa ? 1 : 0]), [1]) });
    return [...r.iou_predictions.data].map((nota, i) => ({ nota, m: r.masks.data.slice(i * M * M, (i + 1) * M * M) }));
  },
};
let turno = Promise.resolve();
onmessage = ({ data: { id, que, ...x } }) => { turno = turno.then(() => T[que](x)).then(r => postMessage({ id, r }), e => postMessage({ id, mal: e.message || String(e) })); };
