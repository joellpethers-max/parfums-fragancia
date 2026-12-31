// Busca fotos del mismo perfume en Open Beauty Facts (base abierta y gratuita, fotos CC BY-SA 3.0). Solo se envía el nombre del perfume.
import { plano } from './marca.js';
const SOBRAN = new Set('de del la el le les the eau parfum perfume toilette edp edt pour for ml spray by and y'.split(' ')), partes = s => plano(s).split(/[^a-z0-9]+/).filter(x => x.length > 1 && !SOBRAN.has(x));
export async function buscarFotos(nombre, marca = '') {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
  try {
    const q = new URLSearchParams({ search_terms: `${nombre} ${marca}`.trim(), search_simple: 1, action: 'process', json: 1, page_size: 24, fields: 'code,product_name,brands,image_front_url' });
    const r = await fetch('https://world.openbeautyfacts.org/cgi/search.pl?' + q, { signal: c.signal, referrerPolicy: 'no-referrer' });
    if (!r.ok) throw new Error('El buscador de fotos no respondió.');
    const n = partes(nombre), m = partes(marca);
    // Tienen que estar todas las palabras del nombre; las de otra versión (Elixir, Intense) quedan al final.
    return ((await r.json()).products || [])
      .filter(p => /^https:\/\/images\.openbeautyfacts\.org\//.test(p.image_front_url || '') && /^\d+$/.test(p.code))
      .map(p => { const x = partes(`${p.product_name || ''} ${p.brands || ''}`); return { p, si: n.length && n.every(w => x.includes(w)), de: x.filter(w => !n.includes(w) && !m.includes(w)).length, marca: m.length && m.every(w => x.includes(w)) }; })
      .filter(x => x.si).sort((a, b) => b.marca - a.marca || a.de - b.de).slice(0, 6)
      .map(({ p }) => ({ nombre: `${p.product_name || nombre}`.slice(0, 80), chica: p.image_front_url, grande: p.image_front_url.replace(/\.400\.jpg$/, '.full.jpg'), fuente: 'https://world.openbeautyfacts.org/product/' + p.code }));
  } finally { clearTimeout(t); }
}
export async function bajarFoto(x) {
  for (const u of [x.grande, x.chica]) { const r = await fetch(u, { referrerPolicy: 'no-referrer' }).catch(() => null); if (r?.ok) return r.blob(); }
  throw new Error('No pude bajar esa foto.');
}
