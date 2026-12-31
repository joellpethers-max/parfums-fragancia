// Los perfumes por diseñador: de qué marca es cada uno, en qué orden van las marcas y cómo se agrupan en la tienda.
import { esc } from './util.js';
import { rango } from './modo.js';
import { porNombre } from './catalogo.js';

// De más a menos buscada y conocida. Para subir o bajar una marca en toda la tienda, alcanza con moverla en esta lista.
export const ORDEN = ['Chanel', 'Dior', 'Yves Saint Laurent', 'Carolina Herrera', 'Jean Paul Gaultier', 'Rabanne', 'Armani', 'Lancôme', 'Prada', 'Versace', 'Dolce & Gabbana', 'Valentino', 'Givenchy', 'Gucci', 'Tom Ford', 'Creed', 'Maison Francis Kurkdjian', 'Louis Vuitton', 'Parfums de Marly', 'Xerjoff', 'Roja Parfums', 'Le Labo', 'Bond No. 9', 'Burberry', 'Mugler', 'Viktor & Rolf', 'Narciso Rodriguez', 'Calvin Klein', 'Marc Jacobs', "Victoria's Secret", 'Jimmy Choo', 'Coach', 'Kayali', 'Ariana Grande', 'Billie Eilish', 'Lattafa', 'Armaf'];
const plano = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const IGUALES = { 'giorgio armani': 'Armani', 'emporio armani': 'Armani', 'christian dior': 'Dior', 'paco rabanne': 'Rabanne', 'ysl': 'Yves Saint Laurent', 'saint laurent': 'Yves Saint Laurent', 'thierry mugler': 'Mugler', 'gaultier': 'Jean Paul Gaultier', 'mfk': 'Maison Francis Kurkdjian', 'roja': 'Roja Parfums', 'dolce gabbana': 'Dolce & Gabbana', 'dolce and gabbana': 'Dolce & Gabbana' };
const claves = new Map(ORDEN.map(m => [plano(m), m]));
// El mismo diseñador escrito de otra forma queda junto
export const normal = m => claves.get(plano(m)) || IGUALES[plano(m)] || String(m || '').trim();
// Los que no están en el catálogo ni lo dicen en su descripción
const PISTAS = [[/bonbon/i, 'Viktor & Rolf'], [/elysium/i, 'Roja Parfums'], [/devotion/i, 'Dolce & Gabbana'], [/\ble beau\b|\ble male\b|gaultier/i, 'Jean Paul Gaultier'], [/\bdior\b/i, 'Dior'], [/yves saint laurent|\bysl\b/i, 'Yves Saint Laurent']];

// Las miniaturas van sin diseñador.
export function marcaDe(p) {
  if (p.seccion !== 'disenador') return '';
  if (p.marca) return normal(p.marca);
  const dicha = /, de ([^.]{2,40}(?:\. ?9)?)\. (?:Abre|Combina)/.exec(p.descripcion || '')?.[1]; if (dicha) return normal(dicha);
  const sabida = ORDEN.find(m => ` ${plano(p.nombre)} `.includes(` ${plano(m)} `)) || PISTAS.find(([r]) => r.test(p.nombre))?.[1] || porNombre(p.nombre, true)?.marca;
  return sabida ? normal(sabida) : '';
}
export const slug = m => plano(m).replace(/ /g, '-');
const lugar = m => { const i = ORDEN.indexOf(m); return i < 0 ? ORDEN.length : i; };
export const porPrestigio = (a, b) => !a - !b || lugar(a) - lugar(b) || a.localeCompare(b, 'es');
const esCaja = p => p.nombre === p.marca; // un set que se llama igual que la marca no la representa
export const ordenar = ps => [...ps].sort((a, b) => porPrestigio(a.marca || '', b.marca || '') || rango(a) - rango(b) || esCaja(a) - esCaja(b) || !!b.estrella - !!a.estrella || a.nombre.localeCompare(b.nombre, 'es') || (a.ml || 0) - (b.ml || 0));
// [{ marca, ps }] en orden; los que no tienen marca, al final
export function marcas(ps) {
  const m = new Map(); for (const p of ordenar(ps)) { if (!m.has(p.marca)) m.set(p.marca, []); m.get(p.marca).push(p); }
  return [...m].map(([marca, ps]) => ({ marca, ps }));
}
// Cada casa con dos perfumes o más tiene su bloque. Las que tienen uno solo van juntas, para no dejar filas vacías.
export function bloques(ps) {
  const l = marcas(ps), con = l.filter(g => g.marca), sin = l.find(g => !g.marca), solas = con.filter(g => g.ps.length > 1), chicas = con.filter(g => g.ps.length < 2).flatMap(g => g.ps);
  const r = solas.map(g => ({ titulo: g.marca, ir: slug(g.marca), ps: g.ps }));
  if (chicas.length) r.push({ titulo: r.length ? 'Más diseñadores' : 'Diseñadores', ir: '', ps: chicas });
  if (sin) r.push({ titulo: sin.ps.every(p => p.seccion !== 'disenador') ? 'Miniaturas' : 'Otros perfumes', ir: '', ps: sin.ps });
  return r;
}
const cuantos = n => n === 1 ? '1 perfume' : n + ' perfumes';
const titulo = (b, i) => `<div class="marca-t" data-bloque="${i}"><h3>${b.ir ? `<a href="#marca-${b.ir}">${esc(b.titulo)}</a>` : esc(b.titulo)}</h3><span>${cuantos(b.ps.length)}</span></div>`;
// tope: cuántas tarjetas mostrar. Con un solo bloque no hace falta título.
export function vBloques(ps, tarjeta, tope = Infinity) {
  const bs = bloques(ps); let n = 0;
  return bs.map((b, i) => { if (n >= tope) return ''; const van = b.ps.slice(0, tope - n); n += van.length; return (bs.length > 1 ? titulo(b, i) : '') + van.map(p => tarjeta(p)).join(''); }).join('');
}
// Lista del panel: un perfume abajo del otro, con el nombre de su marca arriba. Los que no llevan marca van por sección.
export function vGrupos(ps, fila, nombreSec, falta = () => false) {
  const gs = marcas(ps).flatMap(g => g.marca ? [[g.marca, g.ps]] : [...g.ps.reduce((m, p) => m.set(p.seccion, [...m.get(p.seccion) || [], p]), new Map())].map(([s, l]) => [s === 'disenador' ? 'Sin diseñador' : nombreSec(s), l]));
  return gs.map(([t, l]) => { const n = l.filter(falta).length; return `<section class="grupo"><h3>${esc(t)}<small>${cuantos(l.length)}${n ? `, ${n} sin precio` : ''}</small></h3>${l.map(fila).join('')}</section>`; }).join('');
}
// Tarjetas de diseñadores, con el frasco de uno de sus perfumes
export const vCasas = (ps, mini) => marcas(ps).filter(g => g.marca).map(({ marca, ps }) => { const con = ps.filter(p => p.foto && p.volumen), p = con[0] || ps[0]; return `<a class="casa" href="#marca-${slug(marca)}"><span class="casa-f">${mini(p)}</span><b>${esc(marca)}</b><small>${cuantos(ps.length)}</small></a>`; }).join('');
// La dirección #disenadores y #marca-dior funcionan como una sección más, y se pueden compartir
export function rutaMarca(hash, ps) {
  if (hash === '#disenadores') return { id: 'disenadores', nombre: 'Diseñadores', texto: 'Elegí una casa y mirá todos sus perfumes.', dir: true };
  const s = /^#marca-([a-z0-9-]+)$/.exec(hash)?.[1], p = s && ps.find(p => p.marca && slug(p.marca) === s); if (!p) return null;
  const n = ps.filter(q => q.marca === p.marca).length; return { id: 'marca-' + s, nombre: p.marca, texto: n === 1 ? 'Tenemos 1 perfume de esta casa.' : `Tenemos ${n} perfumes de esta casa.`, marca: p.marca };
}
