// Fotos para las notas que todavía no tienen. Busca fotos reales con licencia libre, las recorta en el equipo y elige la más linda para el perfume.
// Solo la usa el administrador. A los buscadores se les manda nada más que el nombre del ingrediente.
import { esc, achicar } from './util.js';
import { E } from './app.js';
import { fotoNota, separar, claveNota } from './notas.js';
import { componer } from './silueta.js';
import { cargar, lienzo } from './recorte.js';
const plano = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const EN = { kiwi: 'kiwi fruit', sandia: 'watermelon slice', melon: 'melon fruit', pepino: 'cucumber', papaya: 'papaya fruit', guayaba: 'guava fruit', uva: 'grapes', arandano: 'blueberries', banana: 'banana', kumquat: 'kumquat', acerola: 'acerola cherry', tamarindo: 'tamarind pods', eucalipto: 'eucalyptus leaves', mimosa: 'mimosa flower acacia dealbata', osmanto: 'osmanthus flower', osmanthus: 'osmanthus flower', camelia: 'camellia flower', tulipan: 'tulip flower', jacinto: 'hyacinth flower', girasol: 'sunflower', heliotropo: 'heliotrope flower', dalia: 'dahlia flower', cactus: 'cactus flower', aloe: 'aloe vera leaves', bambu: 'bamboo', trufa: 'black truffle', leche: 'glass of milk', arroz: 'rice grains', trigo: 'wheat ears', sesamo: 'sesame seeds', champagne: 'glass of champagne', champan: 'glass of champagne', vino: 'glass of red wine', cognac: 'glass of cognac', ajenjo: 'artemisia absinthium', artemisa: 'artemisia leaves', nuez: 'walnut', mani: 'peanuts', azucar: 'sugar cubes', crema: 'whipped cream', comino: 'cumin seeds', 'palo santo': 'palo santo wood sticks' };

// ---------- buscar ----------
const traer = async (u, ms = 14000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, { signal: c.signal, referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error(r.status); return r; } finally { clearTimeout(t); } };
const limpio = (s, n = 80) => String(s || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, n), web = u => /^https:\/\//.test(u || '') ? u : '';
async function openverse(q) {
  const j = await (await traer('https://api.openverse.org/v1/images/?' + new URLSearchParams({ q, license: 'cc0,pdm,by,by-sa', category: 'photograph', page_size: 12 }))).json();
  return (j.results || []).filter(x => !x.mature && (!x.width || Math.max(x.width, x.height) >= 600)).map(x => ({ fotos: [x.url, x.thumbnail].filter(web), titulo: limpio(x.title), autor: limpio(x.creator, 60), url: web(x.foreign_landing_url), lic: x.license === 'cc0' ? 'CC0' : x.license === 'pdm' ? 'dominio público' : `CC ${x.license.toUpperCase()} ${x.license_version || ''}`.trim(), licUrl: web(x.license_url) }));
}
async function commons(q) {
  const j = await (await traer('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', origin: '*', generator: 'search', gsrnamespace: 6, gsrlimit: 12, gsrsearch: q + ' filetype:bitmap', prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: 960 }))).json();
  return Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index).map(p => ({ t: p.title, ...p.imageinfo?.[0] })).filter(x => /jpeg|png|webp/.test(x.mime) && Math.max(x.width, x.height) >= 600 && /^(CC0|public domain|CC BY(-SA)? \d)/i.test(x.extmetadata?.LicenseShortName?.value || ''))
    .map(x => ({ fotos: [x.thumburl, x.url].filter(web), titulo: limpio(x.t.replace(/^[^:]+:|\.\w+$/g, '')), autor: limpio(x.extmetadata.Artist?.value, 60), url: web(x.descriptionurl), lic: limpio(x.extmetadata.LicenseShortName.value, 30), licUrl: web(x.extmetadata.LicenseUrl?.value) }));
}
async function bajar(c) { for (const u of c.fotos) try { const b = await (await traer(u, 20000)).blob(); if (/^image\//.test(b.type)) return await achicar(b, 1100, 900000, .92); } catch {} return null; }

// ---------- recortar y revisar ----------
// Se descarta lo que quedó cortado por el borde de la foto, lo que ocupa casi nada y lo que no se separó del fondo.
const sirve = (on, w, h) => { let n = 0, b = 0; for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) if (on(X, Y)) { n++; if (!X || !Y || X === w - 1 || Y === h - 1) b++; } return n / (w * h) > .05 && n / (w * h) < .88 && b / (2 * (w + h)) < .025; };
async function entera(sil) { const i = await cargar(sil), w = 160, h = Math.max(1, Math.round(160 * i.height / i.width)), x = lienzo(w, h).getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, w, h); const p = x.getImageData(0, 0, w, h).data; return sirve((X, Y) => p[(Y * w + X) * 4 + 3] > 110, w, h); }
const promete = async src => { const { silueta320 } = await import('./recorte.js'), r = await silueta320(src).catch(() => null); return !!r && sirve((X, Y) => r.a[Y * r.N + X] > .5, r.N, r.N); }; // vistazo rápido, antes del recorte fino
// El fondo de la lámina tiene que dejar ver el ingrediente: los claros van sobre un tono profundo.
const fondo = ([r, g, b]) => { const M = Math.max(r, g, b), l = .3 * r + .59 * g + .11 * b; if (M - Math.min(r, g, b) < 34) return l > 110 ? '52,104,96' : '138,82,40'; const k = Math.min(1, 105 / l); return [r, g, b].map(v => Math.round(v * k)).join(); };
async function pieza(src) {
  const { recortar } = await import('./recorte.js'), sil = await recortar(src, undefined, false, .3, true); if (!sil || !await entera(sil)) return null;
  const r = componer(await cargar(src), await cargar(sil), 1100, lienzo), c = r.lienzo, m = Math.max(c.width, c.height); if (m < 260) return null;
  const hacer = l => { const e = Math.min(1, l / m), o = lienzo(Math.round(c.width * e), Math.round(c.height * e)), x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height); return o; };
  let o = hacer(560), foto = o.toDataURL('image/webp', .88); if (!/^data:image\/webp/.test(foto)) for (const l of [560, 480, 400]) { foto = hacer(l).toDataURL('image/png'); if (foto.length < 600000) break; } // Safari no escribe webp
  const v = lienzo(320, 320), x = v.getContext('2d'), e = Math.min(280 / o.width, 280 / o.height); x.fillStyle = '#f6dbe5'; x.fillRect(0, 0, 320, 320); x.drawImage(o, 160 - o.width * e / 2, 160 - o.height * e / 2, o.width * e, o.height * e);
  return { foto, tono: fondo(r.tono), muestra: v.toDataURL('image/jpeg', .85) };
}

// ---------- todo junto, una nota por vez ----------
const hechas = new Map(); let turno = Promise.resolve();
async function buscar(nota, avisar) {
  const clave = await E.motor.clave(), I = await import('./ia.js'), k = plano(nota); let info = { en: EN[k] || EN[k.replace(/s$/, '')] || nota, liviana: /flor|petalo|hoja/.test(k) };
  if (clave) try { avisar('Pensando qué buscar…'); info = await I.ingrediente(clave, nota); } catch (e) { console.warn('Nota:', e.message); }
  avisar('Buscando fotos…'); const l = await Promise.allSettled([openverse(info.en), commons(info.en)]); if (l.every(x => x.status === 'rejected')) throw new Error('Los buscadores de fotos no responden. Probá en un rato.');
  const [a, b] = l.map(x => x.value || []), van = []; for (let i = 0; i < 12; i++) van.push(...[a[i], b[i]].filter(Boolean)); if (!van.length) return [];
  let cs = (await Promise.all(van.slice(0, 10).map(async c => ({ ...c, src: await bajar(c) })))).filter(c => c.src);
  if (clave && cs.length > 1) try { avisar('Eligiendo la más linda…'); const o = await I.elegirFoto(clave, nota, await Promise.all(cs.map(c => achicar(c.src, 384, 60000, .8)))); if (!o.length) return []; cs = o.map(i => cs[i]); } catch (e) { console.warn('Elegir:', e.message); }
  avisar('Mirando cuáles están enteras…'); const buenas = []; for (const c of cs) { if (await promete(c.src)) buenas.push({ ...c, liviana: !!info.liviana }); if (buenas.length > 4) break; }
  return buenas;
}
// Recorta la siguiente candidata y la controla. Se hace de a una: el recorte fino es lo que más tarda.
async function siguiente(s, avisar) {
  const clave = await E.motor.clave(); while (s.cola.length) {
    avisar('Recortando…'); const { src, fotos, ...c } = s.cola.shift(), p = await pieza(src).catch(e => { console.warn('Recorte de nota:', e.message); return null; }); if (!p) continue;
    if (clave) try { const I = await import('./ia.js'); if (!(await I.elegirFoto(clave, s.n, [p.muestra], true)).length) continue; } catch (e) { console.warn('Control:', e.message); }
    s.op.push({ ...c, ...p }); return true;
  }
  return false;
}
// Estado por nota: { n, texto, op: [opciones], i, listo }
export function pedir(nota, otra) {
  const k = claveNota(nota); if (hechas.has(k) && !otra) return hechas.get(k);
  const s = { n: nota, texto: 'En espera…', op: [], cola: [], i: 0, fin: false, al: new Set() }; hechas.set(k, s);
  trabajar(s, async () => { s.cola = await buscar(nota, t => decir(s, t)); if (!await siguiente(s, t => decir(s, t))) s.texto = 'No encontré una linda y entera.'; }); return s;
}
const decir = (s, t) => { s.texto = t; s.al.forEach(f => f()); };
function trabajar(s, f) { s.fin = false; s.listo = turno.then(f).catch(e => { console.warn(e); s.texto = e.message; }).then(() => { s.fin = true; s.al.forEach(f => f()); return s; }); turno = s.listo; }
function otra(s) { if (s.i < s.op.length - 1) s.i++; else if (s.cola.length) trabajar(s, async () => { if (await siguiente(s, t => decir(s, t))) s.i = s.op.length - 1; else s.i = 0; }); else s.i = 0; }
export const faltan = textos => { const v = new Map(); for (const n of textos.flatMap(separar)) if (!fotoNota(n) && n.length > 2 && n.length < 40) v.set(claveNota(n), n); return [...v.values()]; };

// Muestra las notas como se van a ver, y busca sola las que faltan.
export function tira(caja, dame) {
  const pintar = () => {
    if (!caja.isConnected) return; const v = new Map(dame().flatMap(separar).map(n => [claveNota(n), n])); caja.hidden = !v.size; if (!v.size) return;
    caja.innerHTML = `<b>Así se ven sus notas</b><ul>${[...v].map(([k, n]) => { const f = fotoNota(n), s = f ? null : hechas.get(k), o = s?.op[s.i]; return `<li>${f || o ? `<img src="${f || o.foto}" alt="">` : `<i${s && !s.fin ? ' class="va"' : ''}></i>`}<span>${esc(n)}</span>${f ? '' : o ? `<small>Foto nueva</small>${!s.fin ? '<small>Preparando otra…</small>' : s.op.length > 1 || s.cola.length ? `<button class="enlace" type="button" data-otra="${esc(k)}">Ver otra</button>` : ''}<button class="enlace" type="button" data-quitar="${esc(k)}">No usar</button>` : `<small>${esc(s?.texto || 'Sin foto')}</small>${!s || s.fin ? `<button class="enlace" type="button" data-busca="${esc(n)}">Buscar</button>` : ''}`}</li>`; }).join('')}</ul>`;
  };
  const seguir = (n, otra) => { const s = pedir(n, otra); s.al.add(pintar); };
  const revisar = () => { faltan(dame()).forEach(n => seguir(n)); pintar(); };
  caja.onclick = e => { const b = e.target.closest('button'), t = b?.dataset; if (!t) return; if (t.otra) otra(hechas.get(t.otra)); else if (t.quitar) { const s = hechas.get(t.quitar); s.op = []; s.cola = []; s.texto = 'Sin foto: se ve un dibujo'; } else if (t.busca) seguir(t.busca, true); pintar(); };
  revisar(); return revisar;
}
// Guarda las elegidas. Las que todavía se están buscando se guardan solas al terminar.
export async function guardarNotas(textos) {
  const l = await Promise.all(faltan(textos).filter(n => hechas.has(claveNota(n))).map(n => hechas.get(claveNota(n)).listo)), van = {}, ids = [];
  for (const s of l) { const o = s.op[s.i], k = claveNota(s.n); if (!o || E.t.notas?.[k]) continue; const id = await E.motor.subirFoto(o.foto); ids.push(id); van[k] = { foto: id, tono: o.tono, liviana: o.liviana, titulo: o.titulo, autor: o.autor, url: o.url, lic: o.lic, licUrl: o.licUrl }; }
  if (!ids.length) return 0; try { await E.motor.cambiar(t => { t.notas = { ...t.notas, ...van }; }); } catch (e) { ids.forEach(i => E.motor.borrarFoto(i).catch(() => {})); throw e; } return ids.length;
}
// Si la descripción ya dice "Salida: … Corazón: … Fondo: …", se lee acá mismo, sin IA.
export function notasDeTexto(t) {
  const r = {}, D = { salida: 'salida', cabeza: 'salida', top: 'salida', corazon: 'corazon', medio: 'corazon', fondo: 'fondo', base: 'fondo' };
  for (const [, k, v] of String(t).matchAll(/(salida|cabeza|top|coraz[oó]n|medio|fondo|base)\s*[:–-]\s*([^\n.;:]+?)(?=\s*(?:[\n.;]|$|,?\s*(?:notas?\s+de\s+)?(?:salida|cabeza|coraz[oó]n|medio|fondo|base)\s*[:–-]))/gi)) r[D[plano(k)]] ||= limpio(separar(v).slice(0, 5).map(x => x[0].toUpperCase() + x.slice(1)).join(', '), 120);
  return r;
}
