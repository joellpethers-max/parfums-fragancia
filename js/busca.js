// Buscador: mira todos los datos de cada perfume y entiende plurales, sinónimos, abreviaturas y errores de tipeo.
import { SECCIONES, enOferta } from './util.js';
import { separar } from './notas.js';
const plano = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const palabras = s => plano(s).replace(/['’]/g, '').replace(/(\d+)\s*(?:ml|mililitros?)\b/g, '$1ml').split(/[^a-z0-9]+/).filter(Boolean);
const raiz = w => { let r = w.length > 4 ? w.replace(/([^aeiou])es$/, '$1').replace(/([aeiou])s$/, '$1') : w; return r.length > 4 ? r.replace(/[ao]$/, '') : r; };
const IGUAL = {}; const di = (como, ...ws) => ws.forEach(w => { IGUAL[w] = como.split('|').map(x => x.split(' ')); });
di('hombre', 'masculino', 'masculina', 'masculinos', 'masculinas', 'caballero', 'caballeros', 'varon', 'varones', 'novio', 'papa');
di('mujer', 'femenino', 'femenina', 'femeninos', 'femeninas', 'dama', 'damas', 'ella', 'ellas', 'novia', 'mama');
di('yves saint laurent', 'ysl'); di('jean paul gaultier', 'jpg'); di('carolina herrera', 'ch'); di('dolce gabbana', 'dyg', 'dg'); di('louis vuitton', 'lv'); di('marc jacobs', 'mj'); di('yves', 'ives', 'yve');
di('vainilla|vanilla|vanille', 'vainilla', 'vanilla', 'vanille'); di('jazmin|jasmin|jasmine', 'jazmin', 'jasmin', 'jasmine', 'jazmines'); di('amaderado|madera', 'madera', 'maderas', 'maderoso', 'amaderados'); di('ambar|ambarado', 'ambar', 'ambarado', 'ambarada', 'oriental', 'orientales');
di('dulce|goloso', 'goloso', 'golosa', 'gourmand', 'dulzon'); di('acuatico|marino|marina', 'acuatico', 'acuatica', 'marino', 'marina', 'mar'); di('flor|floral|flores', 'flor', 'flores'); di('frutal|frutas', 'fruta', 'frutas', 'frutado'); di('citrico', 'citricos', 'citrus');
di('especiado|especias', 'especia', 'especias', 'picante'); di('oferta', 'ofertas', 'descuento', 'descuentos', 'promo', 'promocion', 'rebaja', 'rebajas', 'rebajado'); di('noche', 'nocturno', 'nocturna'); di('dia', 'diurno', 'diario'); di('seductor', 'sexy', 'sensual', 'seductora'); di('cabello', 'pelo'); di('oud', 'oudh', 'ud');
const SOBRAN = new Set('a al busco con de del el en la las lo los me mi mis muy algo hay para por que quiero quisiera tenes tienen un una uno unos unas su tu y'.split(' ')), TODO = new Set('perfume perfumes fragancia fragancias colonia todo todos todas'.split(' '));
const indice = new WeakMap(); // las palabras de cada perfume, con cuánto pesan
function de(p) {
  let m = indice.get(p); if (m) return m; m = new Map();
  const pon = (peso, ...ts) => ts.forEach(t => palabras(t).forEach(w => m.set(w, Math.max(m.get(w) || 0, peso))));
  pon(1, p.descripcion); pon(2, p.familia, ...[p.salida, p.corazon, p.fondo].flatMap(separar), p.siente, p.momento, p.genero, SECCIONES.find(s => s.id === p.seccion)?.nombre, p.ml ? p.ml + 'ml' : '', enOferta(p) ? 'oferta' : ''); pon(3, p.nombre, p.marca);
  indice.set(p, m); return m;
}
const va = (q, w, entera) => q === w || raiz(q) === raiz(w) || !entera && w.startsWith(q);
const peso = (m, f) => { let n = 0; for (const [w, k] of m) if (k > n && f(w)) n = k; return n; };
const vale = (m, t) => Math.max(0, ...t.como.map(ws => { const l = ws.map(q => peso(m, w => va(q, w, t.entera))); return l.every(Boolean) ? Math.max(...l) : 0; }));
function lejos(a, b) { // cuántas letras cambian entre dos palabras
  let x = [], y = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const z = [i]; for (let j = 1; j <= b.length; j++) { z[j] = Math.min(z[j - 1] + 1, y[j] + 1, y[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) z[j] = Math.min(z[j], x[j - 2] + 1); } x = y; y = z; }
  return y[b.length];
}
// Lo que se escribió, palabra por palabra. ps: entre qué perfumes se busca.
export function entender(texto, ps) {
  const crudo = String(texto || '').trim().toLowerCase().replace(/\bd\s*(?:&|y|and)\s*g\b/g, 'dyg').replace(/(^|\s)él(?=\s|$)/g, '$1hombre').replace(/\bpara el$/, 'para hombre'), todas = palabras(crudo);
  let ws = todas.filter(w => !SOBRAN.has(w) && !TODO.has(w)); if (!ws.length) ws = todas.some(w => TODO.has(w)) ? [] : todas;
  const ms = ps.map(de); let quiso = false;
  const ts = ws.map(w => {
    const t = { w, como: IGUAL[w] || [[w]], entera: false }; if (IGUAL[w] || w.length < 4) t.entera = ms.some(m => vale(m, { ...t, entera: true }));
    if (w.length > 4 && !/\d/.test(w) && !ms.some(m => vale(m, t))) { // nadie la tiene: la más parecida
      const tope = w.length > 7 ? 2 : 1; let mejor = tope + 1, son = new Set(); const mira = (v, como) => { if (v.length < 4) return; const d = Math.min(lejos(w, v), lejos(w, v.slice(0, w.length))); if (d < mejor) { mejor = d; son = new Set(); } if (d === mejor && d <= tope) son.add(como); };
      for (const m of ms) for (const v of m.keys()) mira(v, v); for (const [v, c] of Object.entries(IGUAL)) mira(v, c.map(x => x.join(' ')).join('|'));
      if (son.size) { t.como = [...son].flatMap(c => c.split('|')).map(x => x.split(' ')); t.w = [...son][0].split('|')[0]; quiso = true; }
    }
    return t;
  });
  return { hay: !!todas.length, ts, quiso: quiso ? ts.map(t => t.w).join(' ') : '', puntos: p => { const m = de(p); let n = 1; for (const t of ts) { const v = vale(m, t); if (!v) return 0; n += v; } return n; }, toca: nota => ts.some(t => vale(new Map(palabras(nota).map(w => [w, 1])), t)) };
}
