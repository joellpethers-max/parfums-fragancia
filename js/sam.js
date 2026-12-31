// Recorte de precisión con SAM 2 (Meta, Apache 2.0), dentro del navegador del administrador. La foto no sale del equipo.
// Se baja una sola vez (unos 40 MB) y queda guardado. Los clientes nunca lo bajan.
const L = 1024, M = 256; let obrero = null, n = 0, reloj; const espera = new Map();
const cerrar = e => { obrero?.terminate(); obrero = null; clearTimeout(reloj); for (const [, mal] of espera.values()) mal(e || new Error('Recorte cancelado')); espera.clear(); };
// Pasado un rato sin usarlo se cierra, y el celular recupera la memoria.
const mandar = (que, x, llevar) => new Promise((ok, mal) => {
  if (!obrero) { obrero = new Worker(new URL('./sam-obrero.js', import.meta.url), { type: 'module' }); obrero.onmessage = ({ data: { id, r, mal: m } }) => { const q = espera.get(id); espera.delete(id); if (!espera.size) { clearTimeout(reloj); reloj = setTimeout(cerrar, 120000); } m ? q?.[1](new Error(m)) : q?.[0](r); }; obrero.onerror = e => cerrar(new Error(e.message || 'No arrancó el recortador de precisión')); }
  clearTimeout(reloj); espera.set(++n, [ok, mal]); obrero.postMessage({ id: n, que, ...x }, llevar || []);
});
const datos = (img, r) => { const c = document.createElement('canvas'); c.width = c.height = L; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, L, L); x.drawImage(img, r.x * img.width, r.y * img.height, r.w * img.width, r.h * img.height, 0, 0, L, L); return x.getImageData(0, 0, L, L).data; };
const nombres = new Map(), nombre = src => { if (!nombres.has(src)) nombres.set(src, nombres.size + 1); return nombres.get(src); };
// Mira el rectángulo r (0 a 1). Es lo que más tarda, así que se recuerda: el segundo trazo sale enseguida.
async function ver(img, r) {
  const clave = [nombre(img.src), r.x, r.y, r.w, r.h].map(v => +v.toFixed(4)).join(); if (await mandar('ver', { clave }) === 'falta') { const d = datos(img, r); await mandar('ver', { clave, d }, [d.buffer]); } return clave;
}
const TODO = { x: 0, y: 0, w: 1, h: 1 };
const listas = new Set(); export const preparar = async img => { await ver(img, TODO); listas.add(img.src); }; // se adelanta mientras la persona elige el pincel
// puntos: [x, y, tipo] de 0 a 1. tipo 1 = es el perfume, 2 y 3 = esquinas de la caja. Devuelve tres propuestas de 256 x 256.
const pedir = (clave, puntos, previa) => mandar('pedir', { clave, puntos, previa });
const marco = f => { let a = M, b = M, c = -1, d = -1; for (let i = 0; i < M * M; i++) if (f(i)) { const x = i % M, y = (i / M) | 0; if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } return c < 0 ? null : { x: a / M, y: b / M, w: (c - a + 1) / M, h: (d - b + 1) / M }; };
// Se queda con la pieza principal: las motitas sueltas no son el perfume. toca: la pieza tiene que contener algo de esto.
function pieza(m, toca) {
  const g = new Uint8Array(M * M), pila = []; let mejor = null, top = 0; const otras = [], hay = toca ? toca.reduce((a, c) => a + c, 0) : 0;
  for (let k = 0; k < M * M; k++) if (m[k] > 0 && !g[k]) { const l = []; let peso = 0, roza = 0; pila.push(k); g[k] = 1; while (pila.length) { const i = pila.pop(), x = i % M; l.push(i); peso += toca ? toca[i] * 50 + .02 : 1; roza += toca ? toca[i] : 0; for (const j of [x ? i - 1 : -1, x < M - 1 ? i + 1 : -1, i - M, i + M]) if (j >= 0 && j < M * M && !g[j] && m[j] > 0) { g[j] = 1; pila.push(j); } } if (hay && roza > hay * .04) otras.push(l); if (peso > top) { top = peso; mejor = l; } }
  const o = new Uint8Array(M * M); [mejor || [], ...otras].forEach(l => l.forEach(i => { o[i] = 1; })); return o;
}
const parecido = (a, b) => { let y = 0, o = 0; for (let i = 0; i < a.length; i++) { y += a[i] && b[i]; o += a[i] || b[i]; } return o ? y / o : 0; };
// Puntos bien adentro de lo pintado: el borde del pincel puede haberse pasado.
function centros(p, cuantos, parte) {
  const d = new Float32Array(M * M); for (let i = 0; i < M * M; i++) d[i] = p[i] ? 1 + Math.min(i % M ? d[i - 1] : 0, i >= M ? d[i - M] : 0) : 0; for (let i = M * M - 1; i >= 0; i--) if (p[i]) d[i] = Math.min(d[i], 1 + Math.min(i % M < M - 1 ? d[i + 1] : 0, i < M * M - M ? d[i + M] : 0));
  const hondo = d.reduce((a, b) => Math.max(a, b), 0), c = []; for (let i = 0; i < M * M; i++) if (d[i] >= hondo * parte) c.push(i); if (!c.length) return [];
  const o = [c.reduce((a, b) => d[b] > d[a] ? b : a)]; while (o.length < Math.min(cuantos, c.length)) { let q = -1, l = 80; for (const i of c) { const v = Math.min(...o.map(j => (i % M - j % M) ** 2 + (((i / M) | 0) - ((j / M) | 0)) ** 2)); if (v > l) { l = v; q = i; } } if (q < 0) break; o.push(q); }
  return o.map(i => [(i % M + .5) / M, (((i / M) | 0) + .5) / M, 1]);
}
// pista: máscara 256 x 256 (0 o 1). pintada: true si la hizo una persona, false si es una suposición automática.
// Devuelve { m, r }: máscara de 256 x 256 (0 a 1) que ocupa el rectángulo r de la foto, o null.
export async function precisar(img, pista, pintada, avisar = () => {}, unaSola, partes = []) {
  const todo = TODO, b0 = marco(i => pista[i]); if (!b0) return null; avisar('Mirando la foto…');
  const pts = centros(pista, pintada ? 8 : 7, pintada ? .5 : .3), caja = b => [[b.x, b.y, 2], [b.x + b.w, b.y + b.h, 3]], v = await ver(img, todo), total = pista.reduce((a, c) => a + c, 0);
  const elegir = (ps, ref) => { let q = null; for (const p of ps) { p.f = pieza(p.m, pista); let t = 0, cubre = 0; for (let i = 0; i < M * M; i++) if (p.f[i]) { t++; cubre += pista[i]; } if (!t || t > M * M * .93) continue; p.v = p.nota + 1.2 * cubre / total + (ref ? 1.5 * parecido(p.f, ref) : (pintada ? .5 : 4) * parecido(p.f, pista)); if (!q || p.v > q.v) q = p; } return q; };
  const firme = pintada === 'firme'; let uno = pintada === 'solo' || firme ? { f: Uint8Array.from(pista), m: Float32Array.from(pista, q => q ? 4 : -4) } : elegir(pintada ? await pedir(v, pts) : [...await pedir(v, caja(b0)), ...await pedir(v, [...caja(b0), ...pts]), ...await pedir(v, pts)]); if (!uno) return null;
  if (pintada !== 'solo' && !firme) uno = elegir(await pedir(v, [...pts, ...caja(marco(i => uno.f[i]))], uno.m), uno.f) || uno;
  if (!pintada && parecido(uno.f, pista) < .72) return null; // no es lo que se veía: mejor el método de siempre
  // lo que se pintó y quedó afuera (una tapa, por ejemplo) se busca como pieza aparte
  if (pintada === true) { const resto = pista.map((q, i) => q && !uno.f[i] ? 1 : 0); if (resto.reduce((a, c) => a + c, 0) > total * .07) { const ps = centros(resto, 3, .6); if (ps.length) { let q = null; for (const p of await pedir(v, ps)) { p.f = pieza(p.m, resto); const t = p.f.reduce((a, c) => a + c, 0); if (t && t < uno.f.reduce((a, c) => a + c, 0) * 1.2 && p.nota > .6 && (!q || p.nota > q.nota)) q = p; } if (q) partes = [q.f]; } } }
  const suelto = uno.f; if (partes.length) uno.f = uno.f.map((q, i) => q || partes.some(p => p[i]) ? 1 : 0);
  if (unaSola) return { m: Float32Array.from(uno.f), r: todo };
  // segunda mirada, de cerca: todos los puntos de la máscara son para el perfume
  avisar('Afinando el borde…'); const b = marco(i => uno.f[i]), mx = Math.max(b.w * .12, .015), my = Math.max(b.h * .09, .015), x = Math.max(0, b.x - mx), y = Math.max(0, b.y - my), r = { x, y, w: Math.min(1, b.x + b.w + mx) - x, h: Math.min(1, b.y + b.h + my) - y };
  const lleva = m => { const o = new Uint8Array(M * M); for (let i = 0; i < M * M; i++) { const X = Math.min(M - 1, Math.floor((r.x + (i % M + .5) / M * r.w) * M)), Y = Math.min(M - 1, Math.floor((r.y + (((i / M) | 0) + .5) / M * r.h) * M)); o[i] = m[Y * M + X]; } return o; };
  const entero = r.w * r.h > .85, ref = lleva(suelto), dentro = pts.map(([X, Y, t]) => [(X - r.x) / r.w, (Y - r.y) / r.h, t]).filter(([X, Y]) => X > 0 && X < 1 && Y > 0 && Y < 1).filter(([X, Y]) => ref[Math.floor(Y * M) * M + Math.floor(X * M)]), k = entero ? v : await ver(img, r), z = k === v ? todo : r, rf = k === v ? suelto : ref, bb = marco(i => rf[i]);
  const pd = k === v ? pts : dentro; let dos = null; for (let t = 0; t < 2; t++) { const ps = await pedir(k, [...pd, ...caja(dos ? marco(i => dos.f[i]) : bb)], dos?.m); ps.forEach(p => { p.f = pieza(p.m, rf); p.v = p.nota + 2 * parecido(p.f, rf); }); const q = ps.reduce((a, c) => c.v > a.v ? c : a); if (parecido(q.f, rf) > .75) dos = q; }
  if (!dos) dos = { m: k === v ? uno.m : Float32Array.from(rf, q => q ? 4 : -4), f: rf };
  for (const p of partes) { const pr = entero ? p : lleva(p), b = marco(i => pr[i]); if (!b) continue; let q = null; for (const c of await pedir(k, [...centros(pr, 3, .5), ...caja(b)])) { c.f = pieza(c.m, pr); c.v = parecido(c.f, pr); if (!q || c.v > q.v) q = c; } if (!(q.v > .6)) q = { m: Float32Array.from(pr, z => z ? 4 : -4), f: pr }; dos.f = dos.f.map((z, i) => z || q.f[i] ? 1 : 0); dos.m = dos.m.map((z, i) => q.f[i] ? Math.max(z, q.m[i]) : z); }
  // firme: la silueta ya es buena. Si de cerca se perdió un pedazo entero (la tapa), vuelve a buscarlo.
  if (firme) for (let n = 0; n < 3; n++) {
    const falta = rf.map((q, i) => q && !dos.f[i] ? 1 : 0), hondo = falta.map((q, i) => q && falta[i - 3] && falta[i + 3] && falta[i - 3 * M] && falta[i + 3 * M] ? 1 : 0); if (hondo.reduce((a, c) => a + c, 0) < 40) break;
    const zona = falta.map((q, i) => { if (q) for (let y = -4; y < 5; y++) for (let x = -4; x < 5; x++) if (hondo[i + y * M + x]) return 1; return 0; }); let q = null;
    for (const c of await pedir(k, centros(zona, 3, .5))) { c.f = pieza(c.m, zona); c.v = parecido(c.f, zona); if (!q || c.v > q.v) q = c; }
    if (!(q?.v > .55)) q = { f: zona, m: Float32Array.from(zona, z => z ? 4 : -4) }; dos.f = dos.f.map((z, i) => z || q.f[i] ? 1 : 0); dos.m = dos.m.map((z, i) => q.f[i] ? Math.max(z, q.m[i], 1) : z);
  }
  const m = new Float32Array(M * M); for (let i = 0; i < M * M; i++) m[i] = dos.m[i] > 0 && !dos.f[i] ? 0 : 1 / (1 + Math.exp(-dos.m[i])); return { m, r: z };
}
// Recorte al vuelo, mientras se pinta: una sola pregunta sobre lo que ya se miró. null si todavía no está listo.
export async function alVuelo(img, pista) {
  if (!listas.has(img.src) || !pista.some(Boolean)) return null;
  let q = null; for (const p of await pedir(await ver(img, TODO), centros(pista, 6, .5))) { p.f = pieza(p.m, pista); let t = 0, c = 0, h = 0; for (let i = 0; i < M * M; i++) { h += pista[i]; if (p.f[i]) { t++; c += pista[i]; } } p.v = t > M * M * .93 ? -9 : p.nota + 1.2 * c / h; if (!q || p.v > q.v) q = p; } return q?.f;
}
// ---------- encontrar el frasco solo ----------
// Medidas de una silueta: cuánto llena su rectángulo, qué tan lisa es, si toca el borde de la foto y si se afina arriba.
function medidas(f, an, al) {
  let t = 0, borde = 0; const ps = [], b = marco(i => f[i]); if (!b) return null;
  for (let y = 0; y < M; y++) { let x0 = -1, x1 = -1, n = 0; for (let x = 0; x < M; x++) if (f[y * M + x]) { if (x0 < 0) x0 = x; x1 = x; n++; if (!x || !y || x === M - 1 || y === M - 1) borde++; } t += n; if (n) { ps.push([x0 * an, y * al], [(x1 + 1) * an, y * al], [x0 * an, (y + 1) * al], [(x1 + 1) * an, (y + 1) * al]); } }
  ps.sort((p, q) => p[0] - q[0] || p[1] - q[1]); const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]), medio = l => { const h = []; for (const p of l) { while (h.length > 1 && cr(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }, h = [...medio(ps), ...medio(ps.toReversed())];
  let ca = 0, re = Infinity, asp = 1, eje = [0, 1]; h.forEach((p, i) => { const q = h[(i + 1) % h.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; ca += p[0] * q[1] - q[0] * p[1]; let a = Infinity, c = -Infinity, d = Infinity, e = -Infinity; for (const [x, y] of h) { const s = x * u[0] + y * u[1], v = y * u[0] - x * u[1]; a = Math.min(a, s); c = Math.max(c, s); d = Math.min(d, v); e = Math.max(e, v); } const r = (c - a) * (e - d); if (r < re) { re = r; eje = Math.abs(u[1]) >= Math.abs(u[0]) ? u : [-u[1], u[0]]; if (eje[1] < 0) eje = [-eje[0], -eje[1]]; asp = Math.max(c - a, e - d) / Math.max(1, Math.min(c - a, e - d)); } });
  // ancho a lo largo del perfume, siguiendo su inclinación
  const C = 60, filas = new Float32Array(C); let d0 = Infinity, d1 = -Infinity; for (const [x, y] of h) { const s = x * eje[0] + y * eje[1]; d0 = Math.min(d0, s); d1 = Math.max(d1, s); }
  for (let i = 0; i < M * M; i++) if (f[i]) filas[Math.min(C - 1, Math.floor((((i % M + .5) * an * eje[0] + (((i / M) | 0) + .5) * al * eje[1]) - d0) / (d1 - d0) * C))]++;
  const at = t * an * al, k = 10; let o0 = 0, on = 0; for (let i = 0; i < M * M; i++) if (f[i]) { const x = (i % M + .5) * an, y = (((i / M) | 0) + .5) * al; if (x * eje[0] + y * eje[1] < d0 + (d1 - d0) * .15) { o0 += y * eje[0] - x * eje[1]; on++; } } o0 /= on || 1;
  const sobre = q => { const s = d0 - (d1 - d0) * q; return [(s * eje[0] - o0 * eje[1]) / an / M, (s * eje[1] + o0 * eje[0]) / al / M, 1]; }; // un punto más arriba de la punta
  return { t: t / M / M, b, sobre, borde: borde / M, llena: at / re, lisa: at / (Math.abs(ca) / 2), asp, arriba: filas.slice(0, k).reduce((p, q) => p + q, 0) / k / Math.max(...filas) };
}
// La caja es un rectángulo parejo; el frasco se afina hacia la tapa. sal: qué tan llamativo es cada punto (0 a 1).
export async function buscarFrasco(img, sal, avisar = () => {}) {
  avisar('Buscando el frasco…'); const v = await ver(img, TODO), an = img.width >= img.height ? 1 : img.width / img.height, al = img.height >= img.width ? 1 : img.height / img.width, L2 = [], G = 8;
  const anotar = p => {
    const f = pieza(p.m); let q = 0, t = 0, a = 0, b = 0, s = 0; for (let i = 0; i < M * M; i++) { if (p.m[i] > 0) q++; if (p.m[i] > 1) a++; if (p.m[i] > -1) b++; if (f[i]) { t++; s += sal[i]; } }
    if (t < M * M * .02 || t > M * M * .8 || t < q * .85 || p.nota < .72 || a / b < .68) return; const m = medidas(f, an, al); if (!m || m.borde > .03) return; const o = { f, nota: p.nota, firme: a / b, sal: s / t, m }; o.v = valor(o); const j = L2.findIndex(c => parecido(c.f, f) > .85); if (j < 0) { L2.push(o); return o; } if (L2[j].nota + L2[j].firme < o.nota + o.firme) L2[j] = o; return L2[j];
  };
  const valor = ({ nota, firme, sal: s, m }) => m.lisa < .7 || m.asp > 4.5 || m.t < .03 ? -9 : nota + .5 * firme + 2.2 * Math.sqrt(Math.min(m.t, .15)) + .5 * s + (m.arriba > .7 ? 8 * (m.lisa - .9) - .5 * (m.llena > .9) - .3 : 1 * (1 - Math.max(.25, m.arriba)) + 1.5 * Math.max(0, .9 - m.llena));
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const X = (x + .5) / G, Y = (y + .5) / G; if (sal[Math.floor(Y * M) * M + Math.floor(X * M)] < .2) continue; for (const p of await pedir(v, [[X, Y, 1]])) anotar(p); }
  // un pedazo de caja (la mitad de abajo, un cartel) no es un frasco
  const cajas = L2.filter(k => k.m.llena > .9 && k.m.lisa > .95 && k.m.arriba > .7 && k.nota > .8); for (const c of L2) if (cajas.some(k => { if (k === c || k.m.t < c.m.t * 1.4) return false; let y = 0; for (let i = 0; i < M * M; i++) y += c.f[i] && k.f[i]; return y > c.m.t * M * M * .85; })) c.v = -9;
  if (!L2.some(c => c.v > 0)) return null; let el = L2.reduce((a, c) => c.v > a.v ? c : a);
  const caja = L2.filter(c => c !== el && c.m.arriba > .7 && c.m.llena > .7 && c.m.t > el.m.t * .4 && parecido(c.f, el.f) < .3), fuera = caja.flatMap(c => centros(c.f, 1, .9)).map(([x, y]) => [x, y, 0]), traeCaja = c => caja.some(k => { let y = 0, z = 0; for (let i = 0; i < M * M; i++) if (k.f[i]) { y += c.f[i]; z += el.f[i]; } const n = k.m.t * M * M; return y > n * .5 && z < n * .5; });
  // mira también alrededor del frasco: una tapa oscura no siempre llama la atención
  { const b = el.m.b, dx = b.w * .4, dy = b.h * .4; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { const X = b.x - dx + (x + .5) / 5 * (b.w + 2 * dx), Y = b.y - dy + (y + .5) / 5 * (b.h + 2 * dy); if (X < 0 || Y < 0 || X >= 1 || Y >= 1 || el.f[Math.floor(Y * M) * M + Math.floor(X * M)] || caja.some(c => c.f[Math.floor(Y * M) * M + Math.floor(X * M)])) continue; for (const p of await pedir(v, [[X, Y, 1]])) anotar(p); } }
  // junta las partes: la tapa, la base o un costado que quedaron como piezas sueltas
  const cen = c => centros(c.f, 2, .6), cx = m => m.b.x + m.b.w / 2;
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    let mejor = null; const E = el.m, pts = cen(el), otras = L2.filter(c => c !== el && c.m.t < Math.max(E.t * 1.3, .1) && parecido(c.f, el.f) < .5 && !(c.m.llena > .9 && c.m.t > E.t * .5)).filter(c => { const enc = Math.abs(cx(c.m) - cx(E)) < Math.max(E.b.w, c.m.b.w) * .3, cerca = c.m.b.x < E.b.x + E.b.w + .02 && E.b.x < c.m.b.x + c.m.b.w + .02 && c.m.b.y < E.b.y + E.b.h + .02 && E.b.y < c.m.b.y + c.m.b.h + .02; return enc || cerca; }).slice(0, 5).map(cen);
    for (const q of [.05, .13]) { const o = E.sobre(q); if (o[0] > 0 && o[0] < 1 && o[1] > 0 && o[1] < 1) otras.push([o]); } // justo arriba: ahí suele ir la tapa
    for (const o of otras) for (const p of [...await pedir(v, [...pts, ...o]), ...fuera.length ? await pedir(v, [...pts, ...o, ...fuera]) : []]) { const c = anotar(p); if (!c || c === el || c.m.t < E.t * 1.03 || c.m.t > Math.max(E.t * 4, 0) || c.m.lisa < .72) continue; let y = 0; for (let i = 0; i < M * M; i++) y += el.f[i] && c.f[i]; if (y < E.t * M * M * .9 || traeCaja(c)) continue; const crece = c.m.t / E.t, g = c.nota + c.firme * .5 + .6 * Math.min(crece, 1.6) + .8 * (1 - Math.max(.25, c.m.arriba)); if (c.nota > .78 && c.firme > .72 && !(c.m.llena > .9 && c.m.arriba > .8) && (!mejor || g > mejor.g)) mejor = { c, g }; }
    if (!mejor || mejor.g < el.nota + el.firme * .5 + .6 + .8 * (1 - Math.max(.25, E.arriba)) - .12) break; el = mejor.c;
  }
  // piezas chicas y bien definidas pegadas al frasco: también son parte
  let f = Uint8Array.from(el.f); const ya = new Set([el]);
  const pega = (c, holgura) => { let y = 0, z = 0; const n = c.m.t * M * M; for (let i = 0; i < M * M; i++) if (c.f[i]) { y += f[i]; if (!f[i]) for (const j of [i - 3, i + 3, i - 3 * M, i + 3 * M]) if (f[j]) { z++; break; } } return y < n * .5 && z > Math.sqrt(n) * holgura; };
  const partes = [], enCaja = c => caja.some(k => { let y = 0; for (let i = 0; i < M * M; i++) y += k.f[i] && c.f[i]; return y > c.m.t * M * M * .6; });
  const sumar = c => { partes.push(c.f); ya.add(c); c.f.forEach((q, i) => { if (q) f[i] = 1; }); };
  for (const c of L2) if (!ya.has(c) && c.nota > .85 && c.firme > .85 && c.m.t < el.m.t * .4 && c.m.lisa > .8 && (c.sal > .5 || c.nota > .93 && c.firme > .93 && c.m.arriba > .5) && !enCaja(c) && pega(c, .25)) sumar(c);
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    const m = medidas(f, an, al); let q = null;
    for (const d of [.03, .08, .15]) { const o = m.sobre(d); if (!(o[0] > 0 && o[0] < 1 && o[1] > 0 && o[1] < 1)) continue; for (const p of await pedir(v, [o, ...fuera])) { const c = { f: pieza(p.m), nota: p.nota }; let a = 0, b = 0; for (let i = 0; i < M * M; i++) { a += p.m[i] > 1; b += p.m[i] > -1; } c.firme = a / b; c.m = medidas(c.f, an, al); if (!c.m || c.m.t > m.t * .5 || c.m.t < m.t * .008 || c.m.borde || c.m.lisa < .68 || c.nota < .72 || c.firme < .66 || c.f.reduce((a, q, i) => a + (q ? sal[i] : 0), 0) < c.m.t * M * M * .3 || enCaja(c) || c.m.b.w > m.b.w * 1.05 || caja.some(k => parecido(k.f, c.f) > .3) || !pega(c, .12)) continue; c.v = c.nota + c.firme + Math.sqrt(c.m.t / m.t); if (!q || c.v > q.v) q = c; } }
    if (!q) break; sumar(q);
  }
  // tapa inclinada: se tantea todo el contorno. Si aparece una pieza compacta y muy bien definida, se suma con el cuello que la une
  if (!partes.length) {
    const E = medidas(f, an, al), lado = Math.sqrt(E.t) * M, cxE = E.b.x + E.b.w / 2, cyE = E.b.y + E.b.h / 2; let q = null;
    for (let k = 0; k < 16; k++) {
      const u = [Math.cos(k * Math.PI / 8), Math.sin(k * Math.PI / 8)]; if (u[1] > .1) continue; let s = 0; for (let d = 0; d < M; d++) { const X = Math.round(cxE * M + u[0] * d), Y = Math.round(cyE * M + u[1] * d); if (X < 0 || Y < 0 || X >= M || Y >= M) break; if (f[Y * M + X]) s = d; }
      for (const e of [.16, .34]) {
        const X = cxE + u[0] * (s + lado * e) / M, Y = cyE + u[1] * (s + lado * e) / M; if (X <= 0 || Y <= 0 || X >= 1 || Y >= 1 || f[Math.floor(Y * M) * M + Math.floor(X * M)]) continue;
        for (const p of await pedir(v, [[X, Y, 1]])) {
          const g = pieza(p.m), m = medidas(g, an, al); if (!m) continue; let a = 0, b = 0, sa = 0, sobra = 0; for (let i = 0; i < M * M; i++) { a += p.m[i] > 1; b += p.m[i] > -1; if (g[i]) { sa += sal[i]; sobra += f[i]; } } const n = m.t * M * M, firme = a / b;
          let dm = Infinity, par; const og = [], of = []; for (let i = 0; i < M * M; i += 1) { if (g[i] && !(g[i - 1] && g[i + 1] && g[i - M] && g[i + M])) og.push(i); if (f[i] && !(f[i - 1] && f[i + 1] && f[i - M] && f[i + M])) of.push(i); } for (let i = 0; i < og.length; i += 2) for (let j = 0; j < of.length; j += 2) { const d = (og[i] % M - of[j] % M) ** 2 + (((og[i] / M) | 0) - ((of[j] / M) | 0)) ** 2; if (d < dm) { dm = d; par = [og[i], of[j]]; } }
          const c = { f: g, m, nota: p.nota, firme, par, hueco: Math.sqrt(dm) };
          if (m.borde || m.t < E.t * .12 || m.t > E.t * .7 || p.nota < .94 || firme < .95 || m.lisa < .92 || m.asp > 2.6 || sa < n * .3 || sobra > n * .1 || c.hueco > lado * .16 || enCaja(c) || m.b.y + m.b.h / 2 > cyE) continue; c.v = p.nota + firme; if (!q || c.v > q.v) q = c;
        }
      }
    }
    if (q) {
      sumar(q); const [i, j] = q.par, h = [((i % M) + (j % M) + 1) / 2 / M, (((i / M) | 0) + ((j / M) | 0) + 1) / 2 / M, 1]; let cu = null;
      for (const p of await pedir(v, [h])) { const g = pieza(p.m), m = medidas(g, an, al); if (!m || m.t > q.m.t * .6 || p.nota < .6) continue; let a = 0, b = 0; for (let i = 0; i < M * M; i++) if (g[i]) { if (q.f[i - 3] || q.f[i + 3] || q.f[i - 3 * M] || q.f[i + 3 * M]) a++; if (el.f[i - 3] || el.f[i + 3] || el.f[i - 3 * M] || el.f[i + 3 * M]) b++; } if (a && b && (!cu || p.nota > cu.nota)) cu = { f: g, m, nota: p.nota }; }
      if (cu) sumar(cu);
    }
  }
  return { f: el.f, partes };
}
