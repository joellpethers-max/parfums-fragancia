// Separa el perfume del fondo, dentro del navegador del administrador. La foto no sale del equipo.
// Modelo U²-Netp (Apache 2.0). Pesa unos 19 MB la primera vez; los clientes nunca lo bajan.
// Dos pasadas (la segunda, de cerca) y después el borde se ajusta a los píxeles de la foto.
const N = 320, HD = 1024, base = new URL('../lib/ia/', import.meta.url);
let sesion;
const abrir = () => sesion ||= (async () => {
  const ort = await import('../lib/ia/ort.wasm.min.mjs');
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = base.href;
  const r = await fetch(new URL('u2netp.onnx', base)); if (!r.ok) throw new Error('No se pudo bajar el recortador.');
  return { ort, s: await ort.InferenceSession.create(await r.arrayBuffer(), { executionProviders: ['wasm'] }) };
})().catch(e => { sesion = null; throw e; });

export const cargar = src => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error('Imagen dañada')); i.src = src; });
export const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const pintor = (w, h) => { const x = lienzo(w, h).getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return x; };

// Qué tan "objeto" es cada punto del rectángulo r de la foto, en 320 x 320. null = no hay nada claro.
async function mirar({ ort, s }, img, r, espejo) {
  const x = pintor(N, N), n = N * N, t = new Float32Array(n * 3); let max = 1;
  x.fillStyle = '#fff'; x.fillRect(0, 0, N, N); if (espejo) { x.translate(N, 0); x.scale(-1, 1); }
  x.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, N, N);
  const d = x.getImageData(0, 0, N, N).data;
  for (let i = 0; i < d.length; i++) if (i % 4 < 3 && d[i] > max) max = d[i];
  [[.485, .229], [.456, .224], [.406, .225]].forEach(([m, e], k) => { for (let i = 0; i < n; i++) t[k * n + i] = (d[i * 4 + k] / max - m) / e; });
  const sal = (await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', t, [1, 3, N, N]) }))[s.outputNames[0]].data;
  let lo = Infinity, hi = -Infinity; for (const v of sal) { if (v < lo) lo = v; if (v > hi) hi = v; }
  if (hi - lo < .3) return null;
  const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = (sal[espejo ? i - i % N + N - 1 - i % N : i] - lo) / (hi - lo);
  return a;
}
// El vidrio transparente puede separar la tapa del cuerpo: si hay una pieza alineada justo arriba, las une.
function unirTapa(a, W, H) {
  const n = W * H, g = new Int32Array(n), pila = new Int32Array(n), P = [];
  for (let i0 = 0; i0 < n; i0++) if (a[i0] > .5 && !g[i0]) {
    const c = { id: P.length + 1, t: 0, x0: W, x1: 0, y0: H, y1: 0 }; let p = 0; pila[p++] = i0; g[i0] = c.id;
    while (p) { const i = pila[--p], x = i % W, y = (i / W) | 0; c.t++; c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x); c.y0 = Math.min(c.y0, y); c.y1 = Math.max(c.y1, y); for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < n && !g[j] && a[j] > .5) { g[j] = c.id; pila[p++] = j; } }
    P.push(c);
  }
  if (P.length < 2) return; let m = P.reduce((q, c) => c.t > q.t ? c : q);
  const fila = (c, y) => { let x0 = W, x1 = -1; for (let x = c.x0; x <= c.x1; x++) if (g[y * W + x] === c.id) { x0 = Math.min(x0, x); x1 = x; } return [x0, x1]; };
  for (const c of P.filter(c => c !== m && c.t > m.t * .03 && c.y1 < m.y0 + (m.y1 - m.y0) * .1).sort((p, q) => q.y1 - p.y1)) {
    const an = m.x1 - m.x0, al = m.y1 - m.y0; if (Math.abs(c.x0 + c.x1 - m.x0 - m.x1) / 2 > an * .15 || m.y0 - c.y1 > al * .35) continue;
    const [x0, x1] = fila(c, c.y1 - Math.min(2, c.y1 - c.y0)), y2 = Math.min(H - 1, m.y0 + Math.round(al * .15));
    // baja columna por columna hasta tocar el cuerpo: el borde de arriba del vidrio no siempre es parejo
    for (let x = x0; x <= x1; x++) { let y = Math.max(0, c.y1 - 2); while (y < y2 && g[y * W + x] !== m.id) y++; for (y = Math.min(H - 1, y + 2); y >= Math.max(0, c.y1 - 2); y--) a[y * W + x] = Math.max(a[y * W + x], .9); }
    m = { ...m, y0: c.y0, id: c.id, x0: Math.min(m.x0, c.x0), x1: Math.max(m.x1, c.x1) };
  }
}
// Deja solo el objeto más grande y rellena los huecos (el vidrio transparente suele dejar agujeros).
function limpiar(a, W, H, sueltas) { // sueltas: conserva también las piezas separadas (una tapa apenas despegada del cuerpo)
  unirTapa(a, W, H); const n = W * H, grupo = new Int32Array(n), pila = new Int32Array(n); let mejor = 0, tam = 0, id = 0; const tams = [0];
  const pintar = (i0, vale) => { let p = 0, q = 0; pila[p++] = i0; grupo[i0] = id; while (p) { const i = pila[--p], x = i % W; q++; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < n && !grupo[j] && vale(j)) { grupo[j] = id; pila[p++] = j; } } return q; };
  for (let i = 0; i < n; i++) if (a[i] > .5 && !grupo[i]) { id++; const q = pintar(i, j => a[j] > .5); tams[id] = q; if (q > tam) { tam = q; mejor = id; } }
  const obj = new Uint8Array(n); for (let i = 0; i < n; i++) obj[i] = mejor && (grupo[i] === mejor || sueltas && tams[grupo[i]] > tam * .015) ? 1 : 0;
  grupo.fill(0); id = 1; const orilla = j => { if (!obj[j] && !grupo[j]) pintar(j, k => !obj[k]); };
  for (let x = 0; x < W; x++) { orilla(x); orilla(n - 1 - x); } for (let y = 0; y < H; y++) { orilla(y * W); orilla(y * W + W - 1); }
  for (let i = 0; i < n; i++) if (!grupo[i]) a[i] = Math.max(a[i], obj[i] ? a[i] : 1); else if (a[i] > .5) a[i] = 0;
  return tam / n;
}
function marco(a, W, H) { let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let i = 0; i < a.length; i++) if (a[i] > .5) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x: x0 / W, y: y0 / H, w: (x1 - x0 + 1) / W, h: (y1 - y0 + 1) / H }; }
// Promedio en ventana cuadrada, en tiempo lineal.
function caja(a, W, H, r) {
  const t = new Float32Array(a.length), o = new Float32Array(a.length);
  const pasar = (de, a2, largo, otros, sl, so) => { for (let k = 0; k < otros; k++) { let s = 0, c = 0; const b = k * so; for (let i = 0; i < Math.min(r, largo); i++) { s += de[b + i * sl]; c++; } for (let i = 0; i < largo; i++) { if (i + r < largo) { s += de[b + (i + r) * sl]; c++; } if (i - r - 1 >= 0) { s -= de[b + (i - r - 1) * sl]; c--; } a2[b + i * sl] = s / c; } } };
  pasar(a, t, W, H, 1, W); pasar(t, o, H, W, W, 1); return o;
}
// Filtro guiado: mueve el borde de la silueta hasta el borde real que se ve en la foto.
function ajustar(a, img, W, H) {
  const x = pintor(W, H); x.drawImage(img, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data, n = W * H, r = Math.round(Math.max(W, H) / 170);
  const zona = caja(a, W, H, r * 2), m = [0, 0, 0], f = [0, 0, 0]; let nm = 1, nf = 1;
  for (let i = 0; i < n; i++) if (zona[i] > .04 && zona[i] < .96) { const q = a[i] > .5 ? m : f; for (let k = 0; k < 3; k++) q[k] += d[i * 4 + k]; a[i] > .5 ? nm++ : nf++; }
  let e = m.map((v, k) => v / nm - f[k] / nf); const l = Math.hypot(...e); e = l < 6 ? [.3, .59, .11] : e.map(v => v / l); // color que más distingue frasco y fondo
  const g = new Float32Array(n), gg = new Float32Array(n), ga = new Float32Array(n);
  for (let i = 0; i < n; i++) { g[i] = (d[i * 4] * e[0] + d[i * 4 + 1] * e[1] + d[i * 4 + 2] * e[2]) / 255; gg[i] = g[i] * g[i]; ga[i] = g[i] * a[i]; }
  const mg = caja(g, W, H, r), ma = caja(a, W, H, r), mgg = caja(gg, W, H, r), mga = caja(ga, W, H, r), A = new Float32Array(n), B = new Float32Array(n);
  for (let i = 0; i < n; i++) { A[i] = (mga[i] - mg[i] * ma[i]) / (mgg[i] - mg[i] * mg[i] + 2e-3); B[i] = ma[i] - A[i] * mg[i]; }
  const mA = caja(A, W, H, r), mB = caja(B, W, H, r), o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = zona[i] > .97 ? 1 : zona[i] < .03 ? 0 : Math.max(0, Math.min(1, mA[i] * g[i] + mB[i]));
  return o;
}
// Los frascos son casi siempre simétricos: si la silueta ya lo es, un lado completa el vidrio que faltó en el otro.
function simetria(a, W, H) {
  const m = marco(a, W, H), x0 = Math.round(m.x * W), x1 = Math.round((m.x + m.w) * W) - 1, y0 = Math.round(m.y * H), al = Math.round(m.h * H), on = i => a[i] > .5, med = [];
  // el eje sale de la tapa, que es opaca y se recorta bien; el vidrio puede faltar de un lado
  for (let Y = y0 + Math.round(al * .03); Y < y0 + al * .2; Y++) { let l = -1, r = -1; for (let X = x0; X <= x1; X++) if (on(Y * W + X)) { if (l < 0) l = X; r = X; } if (l >= 0) med.push(l + r); }
  if (med.length < 4) return a; med.sort((p, q) => p - q); const eje = med[med.length >> 1]; if (Math.abs(eje - x0 - x1) > (x1 - x0) * .2) return a;
  let y = 0, o = 0; for (let Y = y0; Y < y0 + al && Y < H; Y += 2) for (let X = Math.max(0, Math.min(x0, eje - x1)); X <= Math.min(W - 1, Math.max(x1, eje - x0)); X++) { const e = eje - X, p = on(Y * W + X), q = e >= 0 && e < W && on(Y * W + e); y += p && q; o += p || q; }
  if (y / o < .84) return a;
  return a.map((v, i) => { const X = i % W, e = eje - X; return e >= 0 && e < W ? Math.max(v, a[i - X + e]) : v; });
}
// Silueta rápida de 320 x 320, para comparar formas sin gastar tiempo.
export async function silueta320(src) {
  const [m, img] = await Promise.all([abrir(), cargar(src)]); let a = await mirar(m, img, { x: 0, y: 0, w: img.width, h: img.height }); if (!a) return null;
  a = a.map(v => v > .3 ? Math.max(.51, v) : 0); const area = limpiar(a, N, N); return area < .01 || area > .9 ? null : { a, N, w: img.width, h: img.height };
}
// Lleva una máscara de N x N, que ocupa el rectángulo r, al tamaño final.
function subir(a, r, W, H) {
  const N = Math.round(Math.sqrt(a.length));
  const c = pintor(N, N), im = c.createImageData(N, N); for (let i = 0; i < a.length; i++) im.data[i * 4 + 3] = a[i] * 255; c.putImageData(im, 0, 0);
  const o = pintor(W, H); o.drawImage(c.canvas, r.x * W, r.y * H, r.w * W, r.h * H); const d = o.getImageData(0, 0, W, H).data, s = new Float32Array(W * H); for (let i = 0; i < s.length; i++) s[i] = d[i * 4 + 3] / 255; return s;
}
// Puntas finas al costado del cuerpo (un dedo que asoma, un reflejo): no son del frasco. Arriba y en la base no se toca nada.
function sinPuntas(s, W, H) {
  const m = marco(s, W, H), r = Math.max(3, Math.round(Math.min(m.w * W, m.h * H) * .08)), y0 = (m.y + m.h * .3) * H, y1 = (m.y + m.h * .9) * H, b = s.map(v => v > .5 ? 1 : 0);
  const chica = caja(b, W, H, r).map(v => v > .999 ? 1 : 0), abierta = caja(chica, W, H, r).map(v => v > 1e-4 ? 1 : 0), g = new Uint8Array(W * H), total = b.reduce((a, v) => a + v, 0);
  for (let i0 = 0; i0 < W * H; i0++) if (b[i0] && !abierta[i0] && !g[i0]) {
    const l = [i0]; g[i0] = 1; let arr = H, aba = 0, izq = W, der = 0; for (let k = 0; k < l.length; k++) { const i = l[k], x = i % W, y = (i / W) | 0; arr = Math.min(arr, y); aba = Math.max(aba, y); izq = Math.min(izq, x); der = Math.max(der, x); for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && b[j] && !abierta[j] && !g[j]) { g[j] = 1; l.push(j); } }
    // sobresale de costado, es más larga que gruesa y representa muy poco del total
    if (arr > y0 && aba < y1 && l.length < total * .02 && der - izq > (aba - arr) * .55 && der - izq > r * .5) for (const i of l) s[i] = 0;
  }
  return s;
}
// Pega el contorno al borde real de la foto, lo alisa y lo entrega como PNG transparente. zona limita hasta dónde puede llegar.
function terminar(s, img, W, H, zona, seguro, solo) {
  const cerrar = () => { limpiar(s, W, H, seguro); if (!seguro) s = simetria(s, W, H); if (zona) s = s.map((v, i) => zona[i] > .5 ? v : 0); };
  cerrar(); s = ajustar(s, img, W, H); cerrar();
  if (solo) s = sinPuntas(s, W, H);
  const liso = Math.max(2, Math.round(Math.max(W, H) / 300)); s = s.map(v => v > .5 ? 1 : 0);
  if (seguro) { s = caja(caja(s, W, H, liso), W, H, liso).map(v => v > .5 ? 1 : 0); } // el vidrio y el metal tienen contorno parejo: se quitan las ondas
  s = caja(caja(s, W, H, 2), W, H, 1); // y sin escalones
  const o = pintor(W, H), im = o.createImageData(W, H); for (let i = 0; i < s.length; i++) im.data[i * 4 + 3] = Math.max(0, Math.min(1, (s[i] - .5) * 1.8 + .5)) * 255;
  o.putImageData(im, 0, 0); return o.canvas.toDataURL('image/png');
}
// Pinta los huecos encerrados: alcanza con rodear el perfume o rayarlo por encima.
function rellenar(m, N = 320) {
  const f = new Uint8Array(N * N), pila = []; const ver = i => { if (!m[i] && !f[i]) { f[i] = 1; pila.push(i); } };
  for (let k = 0; k < N; k++) { ver(k); ver(N * N - 1 - k); ver(k * N); ver(k * N + N - 1); }
  while (pila.length) { const i = pila.pop(), x = i % N; if (x) ver(i - 1); if (x < N - 1) ver(i + 1); if (i >= N) ver(i - N); if (i < N * N - N) ver(i + N); }
  return m.map((v, i) => v || !f[i] ? 1 : 0);
}
const crecer = (m, r) => r < 1 ? m : caja(caja(m, N, N, r).map(v => v > 1e-4 ? 1 : 0), N, N, 1).map(v => v > .5 ? 1 : 0);
// Con un trazo corto alcanza si la IA ve un solo objeto centrado en lo pintado: devuelve ese objeto entero, o null.
async function completar(ia, img, m) {
  const b = marco(m, N, N); if (b.w * img.width > b.h * img.height * .45) return null; // ya pintó a lo ancho: lo pintado manda
  const a = await mirar(ia, img, { x: 0, y: 0, w: img.width, h: img.height }), l = Math.max(b.w * img.width, b.h * img.height) * .45, mx = l / img.width, my = l / img.height;
  const x0 = Math.max(0, b.x - mx), y0 = Math.max(0, b.y - my), r = { x: x0, y: y0, w: Math.min(1, b.x + b.w + mx) - x0, h: Math.min(1, b.y + b.h + my) - y0 }, c = await mirar(ia, img, { x: r.x * img.width, y: r.y * img.height, w: r.w * img.width, h: r.h * img.height });
  const t = m.reduce((q, v) => q + v, 0);
  for (const s of [c && subir(c, r, N, N), a]) {
    if (!s) continue; const o = s.map(v => v > .3 ? 1 : 0); limpiar(o, N, N); let y = 0, q = 0; for (let i = 0; i < o.length; i++) if (o[i]) { q++; y += m[i]; } if (!q || y < t * .8 || y < q * .2) continue;
    const k = marco(o, N, N); if (Math.abs(k.x + k.w / 2 - b.x - b.w / 2) < k.w * .12 && Math.abs(k.y + k.h / 2 - b.y - b.h / 2) < k.h * .15) return o;
  }
  return null;
}
// Con SAM 2: pista (256 x 256) dice más o menos dónde está el perfume y el modelo encuentra su contorno exacto.
async function fino(img, pista, pintada, avisar, unaSola, partes) {
  const { precisar } = await import('./sam.js');
  if (pintada === true) { const lleno = rellenar(pista, 256), t = m => m.reduce((q, v) => q + v, 0); if (t(pista) < t(lleno) * .5) { const linea = caja(pista, 256, 256, 2); pista = lleno.map((v, i) => v && linea[i] < .01 ? 1 : 0); } } // lo rodeó: vale lo de adentro
  const q = await precisar(img, pista, pintada, avisar, unaSola, partes); if (!q) return null;
  const e = Math.min(1, HD / Math.max(img.width, img.height)), W = Math.round(img.width * e), H = Math.round(img.height * e); if (unaSola) { const o = pintor(W, H), s = subir(q.m, q.r, W, H), im = o.createImageData(W, H); s.forEach((v, i) => { im.data[i * 4 + 3] = v * 255; }); o.putImageData(im, 0, 0); return o.canvas.toDataURL('image/png'); }
  return terminar(subir(q.m, q.r, W, H), img, W, H, null, true, pintada === 'firme');
}
// Recorte guiado: marca es un lienzo donde lo pintado dice, más o menos, qué objeto se quiere.
// Suma tres pistas: lo pintado, lo que la IA ve como objeto y los colores de adentro contra los de afuera.
export async function recortarMarcado(src, marca, avisar, firme) {
  const img = await cargar(src), iw = img.width, ih = img.height;
  try { const x = pintor(256, 256); x.drawImage(marca, 0, 0, 256, 256); const d = x.getImageData(0, 0, 256, 256).data, p = new Float32Array(65536); for (let i = 0; i < p.length; i++) p[i] = d[i * 4 + 3] > 100 ? 1 : 0; const q = await fino(img, p, firme ? 'firme' : true, avisar); if (q) return q; } catch (e) { console.warn('Recorte de precisión:', e.message); }
  let ia = null; try { ia = await abrir(); } catch (e) { console.warn('Recorte sin IA:', e.message); }
  const leer = r => { const x = pintor(N, N); x.drawImage(marca, r.x * marca.width, r.y * marca.height, r.w * marca.width, r.h * marca.height, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data, m = new Float32Array(N * N); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 100 ? 1 : 0; return m; };
  let todo = leer({ x: 0, y: 0, w: 1, h: 1 }); if (!todo.some(Boolean)) return null; const extra = ia && await completar(ia, img, todo); if (extra) todo = todo.map((v, i) => v || extra[i]);
  const b = marco(todo, N, N), mx = Math.max(b.w * .22, b.h * .1), my = Math.max(b.h * .14, b.w * .1), x0 = Math.max(0, b.x - mx), y0 = Math.max(0, b.y - my), rec = { x: x0, y: y0, w: Math.min(1, b.x + b.w + mx) - x0, h: Math.min(1, b.y + b.h + my) - y0 };
  const n = N * N, solo = leer(rec), enRec = extra && subir(extra, { x: -rec.x / rec.w, y: -rec.y / rec.h, w: 1 / rec.w, h: 1 / rec.h }, N, N), pint = enRec ? solo.map((v, i) => v || enRec[i] > .5 ? 1 : 0) : solo, junta = Math.round(N * .035), px = { x: rec.x * iw, y: rec.y * ih, w: rec.w * iw, h: rec.h * ih };
  // une rayones cercanos y rellena lo encerrado
  const ancha = rellenar(crecer(pint, junta)), inv = crecer(ancha.map(v => 1 - v), junta), region = pint.map((v, i) => v || !inv[i] ? 1 : 0), zona = crecer(region, Math.round(N * .1));
  // si lo rodeó en vez de pintarlo, la línea va por el fondo y no por el perfume
  const lleno = rellenar(solo), cuenta = m => m.reduce((q, v) => q + v, 0), aro = cuenta(solo) < cuenta(lleno) * .5;
  let ve = null; if (ia) { const p = await mirar(ia, img, px), q = await mirar(ia, img, px, true); if (p && q) ve = p.map((v, i) => Math.max(v, q[i])); }
  if (ve) { let den = 0, t = 0; for (let i = 0; i < n; i++) if (region[i]) { t++; den += ve[i] > .3; } if (den < t * .12) ve = null; } // la IA miró otra cosa
  const x = pintor(N, N); x.drawImage(img, px.x, px.y, px.w, px.h, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data, B = 12, col = new Uint16Array(n);
  for (let i = 0; i < n; i++) col[i] = ((d[i * 4] * B) >> 8) * B * B + ((d[i * 4 + 1] * B) >> 8) * B + ((d[i * 4 + 2] * B) >> 8);
  const cerca = caja(region, N, N, Math.round(N * .06)), base = new Float32Array(n);
  for (let i = 0; i < n; i++) base[i] = !zona[i] ? -9 : (aro && solo[i] ? -2.5 : region[i] ? (aro ? .2 : .5 + 1.2 * cerca[i]) : -2.6 * (1 - cerca[i])) + (ve ? 5 * (Math.min(1, ve[i] / .6) - .5) : 0);
  let q = base.map(v => 1 / (1 + Math.exp(-v)));
  // cuánto cambia la foto entre un punto y el de al lado: donde cambia mucho puede ir el borde
  const dif = (i, j) => { let s = 0; for (let k = 0; k < 3; k++) s += (d[i * 4 + k] - d[j * 4 + k]) ** 2; return s; }; let md = 0; for (let i = 0; i < n - N; i += 3) md += dif(i, i + N); md = 2 * md / (n / 3) + 20;
  const wx = new Float32Array(n), wy = new Float32Array(n); for (let i = 0; i < n; i++) { if (i % N < N - 1) wx[i] = .25 + 1.6 * Math.exp(-dif(i, i + 1) / md); if (i < n - N) wy[i] = .25 + 1.6 * Math.exp(-dif(i, i + N) / md); }
  for (let v = 0; v < 4; v++) {
    const hf = new Float32Array(B ** 3), hb = new Float32Array(B ** 3); let tf = 1, tb = 1; for (let i = 0; i < n; i++) { hf[col[i]] += q[i]; hb[col[i]] += 1 - q[i]; tf += q[i]; tb += 1 - q[i]; }
    const u = base.map((c, i) => zona[i] ? c + (ve ? .6 : 1) * Math.max(-2.5, Math.min(2.5, Math.log((hf[col[i]] + 3) / (tf + 3) / ((hb[col[i]] + 3) / (tb + 3))))) : -9);
    for (let k = 0; k < 30; k++) for (let par = 0; par < 2; par++) for (let i = 0; i < n; i++) { const X = i % N, Y = (i / N) | 0; if ((X + Y & 1) !== par || !zona[i]) continue; let s = u[i]; if (X) s += wx[i - 1] * (2 * q[i - 1] - 1); if (X < N - 1) s += wx[i] * (2 * q[i + 1] - 1); if (Y) s += wy[i - N] * (2 * q[i - N] - 1); if (Y < N - 1) s += wy[i] * (2 * q[i + N] - 1); q[i] = 1 / (1 + Math.exp(-s)); }
  }
  if (limpiar(q, N, N) < .01) return null;
  const e = Math.min(1, HD / Math.max(iw, ih)), W = Math.round(iw * e), H = Math.round(ih * e);
  return terminar(subir(q, rec, W, H), img, W, H, subir(zona, rec, W, H));
}
// Devuelve la silueta HD como PNG transparente, o null si no distingue un objeto claro.
export async function recortar(src, avisar, unaSola, umbral = .3, ingrediente) { // ingrediente: no busca la forma de un frasco
  const [m, img] = await Promise.all([abrir(), cargar(src)]), iw = img.width, ih = img.height;
  // umbral bajo: el vidrio transparente da valores dudosos y también es parte del frasco
  const subirDudas = a => a.map(v => v < umbral ? v * .5 / umbral : .5 + (v - umbral) * .5 / (1 - umbral));
  let a1 = await mirar(m, img, { x: 0, y: 0, w: iw, h: ih }); if (!a1) return null;
  if (!ingrediente) try { const { buscarFrasco } = await import('./sam.js'), f = await buscarFrasco(img, subir(a1, { x: 0, y: 0, w: 1, h: 1 }, 256, 256), avisar), q = f && await fino(img, Float32Array.from(f.f), 'solo', avisar, unaSola, f.partes); if (q) return q; } catch (e) { console.warn('Buscar el frasco:', e.message); }
  a1 = subirDudas(a1);
  const area = limpiar(a1, N, N); if (area < .02 || area > .93) return null;
  try { const x = subir(a1, { x: 0, y: 0, w: 1, h: 1 }, 256, 256), q = await fino(img, x.map(v => v > .5 ? 1 : 0), false, avisar); if (q) return q; } catch (e) { console.warn('Recorte de precisión:', e.message); }
  const b = marco(a1, N, N), mx = b.w * .1 + .01, my = b.h * .07 + .01, x0 = Math.max(0, b.x - mx), y0 = Math.max(0, b.y - my), x1 = Math.min(1, b.x + b.w + mx), y1 = Math.min(1, b.y + b.h + my);
  const e = Math.min(1, HD / Math.max(iw, ih)), W = Math.round(iw * e), H = Math.round(ih * e);
  const lejos = subir(a1, { x: 0, y: 0, w: 1, h: 1 }, W, H), rec = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, px = { x: x0 * iw, y: y0 * ih, w: rec.w * iw, h: rec.h * ih };
  const [p, q] = [await mirar(m, img, px), await mirar(m, img, px, true)]; let s = lejos;
  if (p && q) { const c = subirDudas(p.map((v, i) => Math.max(v, q[i]))); limpiar(c, N, N); const cerca = subir(c, rec, W, H); let y = 0, o = 0; for (let i = 0; i < cerca.length; i++) { const u = cerca[i] > .5, v = lejos[i] > .5; y += u && v; o += u || v; } if (y / o > .7) s = cerca.map((v, i) => Math.max(v, lejos[i] * .98)); }
  return terminar(s, img, W, H);
}
export async function achicarSilueta(src, lado) { const i = await cargar(src), e = Math.min(1, lado / Math.max(i.width, i.height)), x = pintor(Math.round(i.width * e), Math.round(i.height * e)); x.drawImage(i, 0, 0, x.canvas.width, x.canvas.height); return x.canvas.toDataURL('image/png'); }
