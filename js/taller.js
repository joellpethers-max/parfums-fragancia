// Reparte los recortes entre dos obreros y guarda los que ya están hechos, para que la próxima visita sea inmediata.
import { componer } from './silueta.js';
const cargar = src => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error('Imagen dañada')); i.src = src; });
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const pausa = ms => new Promise(ok => setTimeout(ok, ms));

// ---------- hacer ----------
const espera = [[], []]; let obreros = null, turno = 0, enPagina = Promise.resolve(); // espera[1]: lo que la persona está mirando en grande
function preparar() {
  if (obreros) return; obreros = [];
  if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') return;
  try { for (let i = 0; i < 2; i++) obreros.push({ w: new Worker(new URL('./obrero.js', import.meta.url), { type: 'module' }), va: null }); } catch { obreros = []; return; }
  obreros.forEach(o => {
    o.w.onmessage = ({ data }) => { const t = o.va; o.va = null; if (t && t.n === data.n) { clearTimeout(t.reloj); data.error ? aMano(t) : t.ok(data); } repartir(); };
    o.w.onerror = e => { e.preventDefault?.(); retirar(o); };
  });
}
// Un obrero que falla o se cuelga se retira; su trabajo se hace en la página.
function retirar(o) { o.w.terminate(); obreros = obreros.filter(x => x !== o); const t = o.va; o.va = null; if (t) { clearTimeout(t.reloj); aMano(t); } repartir(); }
function aMano(t) { // de a uno y con respiro, para no trabar la página
  const r = enPagina.then(() => pausa(16)).then(async () => { const im = await cargar(t.src), c = componer(im, t.sil === 'alfa' ? 'alfa' : t.sil && await cargar(t.sil), t.lado, lienzo); return { blob: await new Promise(ok => c.lienzo.toBlob(ok, c.tipo, .93)), tono: c.tono, corte: c.corte }; });
  enPagina = r.catch(() => {}); r.then(t.ok, t.mal);
}
function repartir() {
  if (!obreros.length) { for (const l of [espera[1], espera[0]]) while (l.length) aMano(l.shift()); return; }
  for (const o of [...obreros]) { if (o.va) continue; const t = espera[1].pop() || espera[0].shift(); if (!t) return; o.va = t; t.reloj = setTimeout(() => retirar(o), 15000); o.w.postMessage({ n: t.n, src: t.src, sil: t.sil, lado: t.lado }); }
}
export function hacer(src, sil, { lado = 1600, grande = false } = {}) {
  return new Promise((ok, mal) => { const t = { n: ++turno, src, sil, lado, ok, mal }; if (sil === 'alfa') return aMano(t); preparar(); espera[+grande].push(t); repartir(); });
}

// ---------- guardar ----------
// El recorte depende solo de la foto, y una foto nunca cambia de contenido: su nombre alcanza como llave.
const CAJA = 'parfums-recortes-1', TOPE = { chica: 220, grande: 24 };
const llave = (id, sil, k) => new URL(`recorte/${k}/${id}${sil ? '-r' : ''}`, location.href.split(/[?#]/)[0]).href;
const abrir = () => typeof caches === 'undefined' ? Promise.reject(new Error('sin memoria')) : caches.open(CAJA);
export async function guardado(id, sil, k) {
  try { const r = await (await abrir()).match(llave(id, sil, k)); if (!r) return null; const blob = await r.blob(); return blob.size ? { blob, tono: JSON.parse(r.headers.get('x-tono')), corte: r.headers.get('x-corte') === '1' } : null; } catch { return null; }
}
export async function guardar(id, sil, k, { blob, tono, corte }) {
  try {
    const c = await abrir(); await c.put(llave(id, sil, k), new Response(blob, { headers: { 'content-type': blob.type, 'x-tono': JSON.stringify(tono), 'x-corte': corte ? '1' : '0' } }));
    const l = (await c.keys()).filter(r => r.url.includes(`/recorte/${k}/`)); await Promise.all(l.slice(0, Math.max(0, l.length - TOPE[k])).map(r => c.delete(r)));
  } catch {} // sin lugar en el equipo: se vuelve a hacer la próxima vez
}
