import { crearMotor } from './datos.js';
import { estante, sinFoto, semilla, TONOS } from './dibujos.js';
import { abrirPago } from './pago.js';
import { conNotas } from './catalogo.js';
import * as T from './vitrina.js';
import * as M from './marca.js';
import { entender } from './busca.js';
import { marcaDe, vBloques, vCasas, rutaMarca } from './marcas.js';
import { hacer, guardado, guardar as recordar } from './taller.js';
const P = { nombre: 'Paraguay', titulo: 'Tu perfume, a cualquier punto del Paraguay', bajada: 'Elegí uno, llevá un pack o armá el tuyo. Pagás por transferencia y recibís en tu casa o por transportadora.' };
import * as Modo from './modo.js';
import { separar, notaChica, usarPropias } from './notas.js';
import { apilar, cerrarTodo, irDesdeCapa, cambio, volver, hayAntes } from './volver.js';
import { pintarPanel, alVerTienda, verPedido } from './admin.js';
import { verSeguimiento, dejarDeSeguir } from './seguir.js';
import { estrellas, crearHistoria, vPedido, vPreguntas, vArmado, animarResto } from './portada.js';
import { $, $$, zona, ANIMOS, SECCIONES, NIVELES, esc, gs, opciones, visible, verPrecio, cinta, comprable, precioDe, accion, buscar, packListo, resolver, suma, conDescuento, ventana, aviso, enlaceWa, telefono } from './util.js';

const aca = () => E.t.productos.filter(p => visible(p) && Modo.deAca(p)); // lo que se muestra del lado elegido
export const E = { t: null, motor: null, admin: false, carrito: [] };
const porWa = () => !!E.motor.apagado || !E.t.ajustes.cuentas.length; // sin cuenta cargada no hay dónde transferir: se consulta por WhatsApp
const vacia = () => !!E.t && !E.t.productos.some(visible); // sin catálogo: la colección está en preparación
const vista = {}, vistaDe = id => vista[id] ||= { orden: '', todo: false, q: '', fav: false };
const leerCarrito = () => { try { return JSON.parse(localStorage.getItem('parfums.carrito')) || []; } catch { return []; } };
E.carrito = leerCarrito();
export function guardarCarrito() {
  try { localStorage.setItem('parfums.carrito', JSON.stringify(E.carrito)); } catch {}
  $('#cuenta').textContent = E.carrito.reduce((a, l) => a + l.cant, 0);
}

// ---------- fotos: se bajan recién cuando están por verse ----------
let escena = null;
const listas = new Map();
const mirar = new IntersectionObserver(es => es.forEach(async e => {
  if (!e.isIntersecting) return;
  mirar.unobserve(e.target);
  const el = e.target, id = el.dataset.foto;
  if (!listas.has(id)) listas.set(id, E.motor.foto(id).catch(() => { listas.delete(id); return null; }));
  const src = await listas.get(id);
  if (src?.startsWith('data:image/') && !$('.viva-f', el)) { const i = new Image(); i.alt = el.dataset.alt; i.src = src; el.replaceChildren(i); }
}), { rootMargin: '300px' });
export const cajaFoto = (p, tag = 'button', extra = '') => `<${tag} class="foto" ${tag === 'button' ? `type="button" aria-label="Ver ${esc(p.nombre)}"` : ''} ${extra} ${p.foto ? `data-foto="${esc(p.foto)}" data-alt="${esc(p.nombre)}"` : ''}>${sinFoto(p)}</${tag}>`;
export const activarFotos = (r = document) => $$('[data-foto]:not([data-ver])', r).forEach(e => mirar.observe(e)); // las tarjetas esperan su foto recortada (abajo)
// ---------- 3D de cada perfume ----------
const forma = p => { const n = semilla(p.nombre); return { forma: { disenador: 'ancho', 'miniaturas': 'mini' }[p.seccion], color: TONOS[n % TONOS.length][1], tapa: n % 2 ? 0x43102f : 0xd3135e, arriba: p.nombre, abajo: p.ml ? p.ml + ' ml' : 'Fragancia' }; };
const hechas = new Map(); // recortes ya armados, para no repetir el trabajo
export async function caras(p, grande, conAtras = grande) { // la foto real recortada; sin foto, un frasco dibujado en 3D
  const m = E.motor, tam = grande ? 'grande' : 'chica', una = (id, sil) => { const k = tam + id + sil; if (!hechas.has(k)) hechas.set(k, (async () => {
    let r = await guardado(id, sil, tam);
    if (!r) { const [f, s] = await Promise.all([m.foto(id), sil && m.silueta(id)]); if (!f) return null; r = await hacer(f, s, { grande }); recordar(id, sil, tam, r); }
    return { url: URL.createObjectURL(r.blob), tono: r.tono, corte: r.corte };
  })().catch(e => { hechas.delete(k); throw e; })); return hechas.get(k); };
  const a = grande ? p.hd || p.foto : p.foto, b = conAtras && !p.dorsoAuto && (grande ? p.atrasHd || p.atras : p.atras), frente = a && await una(a, !!p.volumen);
  if (frente) return { frente, atras: b && await una(b, !!p.volumen) };
  const k = 'dibujo' + p.nombre + p.seccion + p.ml; if (!hechas.has(k)) hechas.set(k, Promise.all([import('./escena.js'), import('./viva.js')]).then(([M, V]) => V.recorte(M.retrato(forma(p)), 'alfa')));
  return { frente: await hechas.get(k) };
}
const armar = new IntersectionObserver(es => es.forEach(async e => {
  if (!e.isIntersecting) return; const el = e.target; armar.unobserve(el);
  try { const p = buscar(E.t, el.dataset.ver); if (!p) return; const c = await caras(p), V = await import('./viva.js'); if (el.isConnected) { V.montar(el, { ...c, nombre: p.nombre }); el.classList.add('viva'); } } catch (x) { console.warn('Sin animación:', x.message); if (el.dataset.foto) mirar.observe(el); }
}), { rootMargin: '300px' });
const enfoco = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('foco', e.isIntersecting)), { rootMargin: '-34% 0px -34% 0px', threshold: .5 }); // en el celular, los ingredientes brotan de la tarjeta que queda al medio
const animarTarjetas = r => { $$('.prod .foto', r).forEach(el => armar.observe(el)); $$('.prod-f', r).forEach(el => enfoco.observe(el)); T.llenar(r); };

// ---------- vitrina ----------
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function tarjetaPack(pk) {
  const ps = pk.productos.map(i => buscar(E.t, i)), total = suma(ps);
  return `<article class="pack ${pk.nivel}"><div class="pack-f">${ps.slice(0, 4).map(p => T.mini(p)).join('')}</div><h3>${esc(pk.nombre)}</h3><p>${ps.map(p => esc(p.nombre)).join(', ')}</p>
  <span class="precio">${gs(pk.precio)}${total > pk.precio ? ` <s>${gs(total)}</s>` : ''}</span><button class="btn chico" type="button" data-pack="${esc(pk.id)}" aria-label="Agregar ${esc(pk.nombre)}">Agregar</button></article>`;
}
const fav = new Set((() => { try { return JSON.parse(localStorage.getItem('parfums.fav')) || []; } catch { return []; } })());
const corazon = p => `<button class="fav" type="button" data-fav="${esc(p.id)}" aria-pressed="${fav.has(p.id)}" aria-label="Guardar ${esc(p.nombre)} en favoritos"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20.500C5 15.300 3 12 3 8.800A4.800 4.800 0 0 1 12 6.500a4.800 4.800 0 0 1 9 2.300c0 3.200-2 6.500-9 11.700z"/></svg></button>`;
const brota = p => { const fs = [...new Set([p.fondo, p.corazon, p.salida].flatMap(s => separar(s).slice(0, 2)).map(notaChica).filter(Boolean))].slice(0, 3); return fs.length ? `<span class="brota" aria-hidden="true">${fs.map(f => `<img src="${f}" alt="" loading="lazy" decoding="async">`).join('')}</span>` : ''; };
const tarjeta = p => `<article class="prod ${zona(p)}"><div class="prod-f">${cajaFoto(p, 'button', `data-ver="${esc(p.id)}"`)}${brota(p)}${cinta(p)}</div>${corazon(p)}${p.marca ? `<p class="de-m">${esc(p.marca)}</p>` : ''}<h3>${esc(p.nombre)}</h3><small>${esc([p.seccion === 'disenador' ? 'De diseñador' : 'Miniatura', p.genero, p.ml && p.ml + ' ml'].filter(Boolean).join(', '))}</small><div class="prod-p"><span class="precio${p.precio > 0 ? '' : ' consulta'}">${verPrecio(p)}</span><button class="suma" type="button" data-prod="${esc(p.id)}" aria-label="${p.precio > 0 ? `Agregar ${esc(p.nombre)} al carrito` : `Consultar el precio de ${esc(p.nombre)}`}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div></article>`;
function grilla(s) {
  const v = vistaDe(s.id), q = plano(v.q.trim()), de = deSeccion(s), b = q && entender(v.q, de);
  let ps = de.filter(p => (!v.fav || fav.has(p.id)) && (!b || b.puntos(p)));
  if (v.orden) ps.sort((a, b) => !a.precio - !b.precio || (v.orden === 'menor' ? a.precio - b.precio : b.precio - a.precio));
  const n = v.todo || q || s.marca ? ps.length : 16;
  return (ps.length ? `<div class="grilla">${v.orden ? ps.slice(0, n).map(tarjeta).join('') : vBloques(ps, tarjeta, n)}</div>`
    : `<p class="nada">${v.fav ? 'Todavía no guardaste favoritos en esta sección. Tocá el corazón de un perfume.' : q ? 'No hay perfumes que coincidan en esta sección.' : s.marca ? `Los perfumes de esta casa están en ${Modo.ella() ? 'Masculino' : 'Femenino'}. <button class="btn chico" type="button" data-ir-modo="${Modo.ella() ? 'el' : 'ella'}">Verlos</button>` : 'Pronto vas a encontrar perfumes acá.'}</p>`)
    + (ps.length > n ? `<p class="mas"><button class="btn claro" type="button" data-todo="${s.id}">Ver los ${ps.length} perfumes</button></p>` : '');
}
function pintarVitrina() {
  if (!E.t) return;
  altoCab();
  const a = E.t.ajustes;
  $('#logo').textContent = $('#pie-nombre').textContent = a.nombre; document.title = a.nombre + ' | ' + (actual()?.nombre || 'Perfumes en ' + P.nombre); pintarMenu(a);
  $('#pie-links').innerHTML = (telefono(a.whatsapp) ? `<a href="${esc(enlaceWa(a.whatsapp, 'Hola, tengo una consulta.'))}" target="_blank" rel="noopener">Escribinos por WhatsApp</a>` : '')
    + (igValido(a.instagram) ? `<a href="https://www.instagram.com/${esc(a.instagram)}" target="_blank" rel="noopener">Instagram @${esc(a.instagram).replaceAll('_', '_<wbr>')}</a>` : '');
  $('#ig-portada').hidden = !igValido(a.instagram);
  $('#ig-portada').href = 'https://www.instagram.com/' + a.instagram; $('#ig-portada').textContent = 'Seguinos en Instagram @' + a.instagram;
  const sec = actual(), sin = vacia(); document.body.classList.toggle('sin-catalogo', sin); $('#pista').textContent = sin ? 'Arrastrá un frasco para girarlo' : 'Bajá para recorrer, arrastrá para girar'; document.body.classList.toggle('apagada', !!E.motor.apagado); $('#avisame').hidden = !sin || !telefono(a.whatsapp); $('#avisame').href = enlaceWa(a.whatsapp, 'Hola, quiero que me avisen cuando esté lista la colección.');
  $$('.mi-pedido').forEach(x => { x.hidden = !!E.motor.apagado; }); $('#btn-admin').hidden = !!E.motor.apagado;
  const fila = sec ? T.vDesfile(deSeccion(sec)) : ''; $('#desfile').hidden = !fila; $('#desfile').innerHTML = fila; $('#escena').hidden = !!fila; T.llenar($('#desfile'));
  $('#inicio').classList.toggle('mini', !!sec);
  $('#titulo').textContent = sec ? sec.nombre : sin ? 'Nuestra colección está en preparación' : P.titulo;
  $('#bajada').textContent = sec ? sec.texto : sin ? 'Muy pronto vas a poder elegir tu perfume acá. Mientras tanto, escribinos por WhatsApp y te avisamos apenas esté lista.' : P.bajada;
  escena?.enfocar(deTipo(sec));
  $$('header nav a').forEach(x => x.toggleAttribute('aria-current', x.hash.slice(1) === (sec?.id || (/^#seguimiento/.test(location.hash) ? 'seguimiento' : ''))));
  $('#inicio').style.background = deTipo(sec) ? fondo(SECCIONES.indexOf(sec) + 1) : '';
  $('#wa').hidden = $('#dock-wa').hidden = !telefono(a.whatsapp); $('#dock-wa').href = enlaceWa(a.whatsapp, 'Hola, tengo una consulta.'); $('#dock').hidden = false; $('#inicio').classList.remove('espera'); $('#wa').href = enlaceWa(a.whatsapp, 'Hola, tengo una consulta.');
  pintarHistoria(sec); $('#secciones').innerHTML = sec ? vSeccion(sec) : vInicio(); pintarMas();
  activarFotos($('#secciones')); animarTarjetas($('#secciones')); recorrido();
}
// ---------- menú del celular y botón del administrador ----------
const menu = si => { if (si) document.documentElement.style.setProperty('--mt', $('header').getBoundingClientRect().bottom + 'px'); document.body.classList.toggle('con-menu', si); $('#btn-menu').setAttribute('aria-expanded', si); $('#btn-menu').setAttribute('aria-label', si ? 'Cerrar el menú' : 'Menú'); };
$('#btn-menu').onclick = () => menu(!document.body.classList.contains('con-menu'));
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); }); $('#menu').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
const pintarMenu = () => $$('#menu a').forEach(a => { const n = aca().filter(p => '#' + p.seccion === a.hash).length; a.dataset.n = n || ''; });
const lugarAdmin = () => { const b = $('#btn-admin'), en = E.admin || !$('#panel').hidden ? $('header') : $('footer'); if (b.parentNode !== en) en.append(b); document.body.classList.toggle('es-admin', en !== $('footer')); };
const altoCab = () => document.documentElement.style.setProperty('--cab', $('header').offsetHeight + 'px'); addEventListener('resize', altoCab);
// ---------- historia: los perfumes estrella se presentan al bajar ----------
let historia = null, niebla = null, firma = '';
function pintarHistoria(sec) {
  const ps = sec || sin3d0 ? [] : estrellas(E.t), f = ps.length > 1 ? Modo.genero() + JSON.stringify(ps) : '', caja = $('#historia'), dicho = $('.dicho');
  if (f !== firma) {
    if (historia) { $('#inicio').prepend(dicho); historia.destruir(); historia = null; niebla?.destruir(); niebla = null; } firma = f; caja.hidden = !f;
    if (f) import('./viva.js').then(V => { if (firma !== f) return; historia = crearHistoria(caja, ps, { caras, montar: V.montar, alAgregar: (p, d) => agregar({ tipo: 'producto', id: p.id }, d), alVer: p => verProducto(p.id) }); historia.intro.append(dicho); niebla = M.vaho($('.escenario', caja), historia.zona); if (document.body.classList.contains('abierta')) niebla?.solo(); });
  }
  $('#inicio').hidden = !!f; $('#vitrina').classList.toggle('con-historia', !!f); if (!f) pedir3d();
}
// ---------- recorrido: al bajar por la portada, la cámara viaja de un frasco al otro ----------
const sin3d0 = matchMedia('(prefers-reduced-motion: reduce)').matches; let sin3d = sin3d0;
const FONDOS = ['#f6c3d2', '#f6c3d2', '#e7cde8', '#fad2b8'], fondo = i => Modo.ella() ? FONDOS[i] : ['#1b3767', '#1b3767', '#25498a', '#12294f'][i];
function recorrido() {
  const V = $('#vitrina'), on = !sin3d && !firma && !actual() && !!$('.puerta'); V.classList.toggle('viaje', on);
  if (!on) { V.style.removeProperty('--fondo'); return escena?.recorrer(null); }
  if (V.hidden) return;
  const cab = $('header').offsetHeight, e = $('#escena'), arriba = getComputedStyle(V).gridTemplateColumns.split(' ').length < 2 ? e.offsetHeight : 0; document.documentElement.style.setProperty('--cab', cab + 'px');
  const medio = cab + arriba + (innerHeight - cab - arriba) / 2, ps = $$('.puerta'), en = [0, ...ps.map(p => { const b = p.getBoundingClientRect(); return Math.max(1, b.top + b.height / 2 + scrollY - medio); })];
  let i = 0; while (i < en.length - 2 && scrollY > en[i + 1]) i++;
  const u = Math.max(0, Math.min(1, ((scrollY - en[i]) / (en[i + 1] - en[i]) - .18) / .64)), p = i + u, c = Math.round(p); // se detiene un rato en cada frasco
  V.style.setProperty('--fondo', fondo(c)); V.classList.toggle('andando', p > .15);
  ps.forEach((x, k) => x.classList.toggle('llego', c === k + 1)); escena?.recorrer(p);
}
let pedido = 0; const alBajar = () => { pedido ||= requestAnimationFrame(() => { pedido = 0; recorrido(); }); };
addEventListener('scroll', alBajar, { passive: true }); addEventListener('resize', alBajar);
// ---------- debajo del recorrido: ayuda para elegir y últimos perfumes ----------
let animo = '';
function vAnimo() {
  const ps = aca().filter(p => p.siente), hay = ANIMOS.filter(a => ps.some(p => p.siente === a)); if (!hay.includes(animo)) animo = hay.toSorted((a, b) => ps.filter(p => p.siente === b).length - ps.filter(p => p.siente === a).length)[0];
  return T.vAnimos(ps, animo);
}
let guia = { quien: '', tipo: '', monto: '' };
function vGuia() {
  guia.quien = Modo.genero(); const ps = aca(), pasa = p => (!guia.quien || p.genero === guia.quien || p.genero === 'Unisex') && (!guia.tipo || p.seccion === guia.tipo);
  const quedan = ps.filter(pasa).sort((a, b) => a.precio - b.precio), conP = quedan.filter(comprable), corte = f => conP[Math.min(conP.length - 1, Math.floor(conP.length * f))]?.precio || 0, m1 = corte(1 / 3), m2 = corte(2 / 3);
  const paso = !guia.tipo ? ['tipo', '¿Qué estás buscando?', SECCIONES.filter(s => ps.some(p => p.seccion === s.id && (p.genero === guia.quien || p.genero === 'Unisex'))).map(s => [s.id, s.nombre])] : !guia.monto && conP.length > 3 && m1 < m2 ? ['monto', '¿Cuánto querés gastar?', [['1', 'Hasta ' + gs(m1)], ['2', `Hasta ${gs(m2)}`], ['3', 'Lo mejor, sin límite']]] : null;
  const atras = guia.tipo ? `<div class="guia-n"><button class="volver" type="button" data-guia="antes"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>Volver</button>${guia.tipo ? '<button class="enlace" type="button" data-guia="otra">Empezar de nuevo</button>' : ''}</div>` : '';
  if (paso) return `<div class="guia-p"><h2>${paso[1]}</h2><div class="guia-o">${paso[2].map(([v, t]) => `<button type="button" data-guia="${paso[0]}" data-v="${esc(v)}">${esc(t)}</button>`).join('') || '<p>Todavía no hay perfumes para esa opción.</p>'}</div>${atras}</div>`;
  const tope = guia.monto === '1' ? m1 : guia.monto === '2' ? m2 : Infinity, van = quedan.filter(p => p.precio <= tope && (tope === Infinity || comprable(p))).reverse().slice(0, 3);
  return `<div class="guia-p"><h2>${van.length ? 'Te recomendamos' : 'No encontramos uno así'}</h2>${van.length ? `<div class="guia-r">${van.map(tarjeta).join('')}</div>` : ''}${atras}</div>`;
}
const enPantalla = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('lejos-p', !e.isIntersecting)), { rootMargin: '80px' }); // lo que no se ve no se anima
function pintarMas() {
  const c = $('#mas'), ps = aca(); if (vacia()) { c.hidden = false; c.innerHTML = vPedido('Así va a ser tu compra', porWa()); animarResto(c, [], caras); $$('section', c).forEach(s => enPantalla.observe(s)); return; } c.hidden = !!actual() || !ps.length; if (c.hidden) { c.innerHTML = ''; return; }
  const pk = NIVELES.toReversed().flatMap(n => E.t.packs.filter(p => p.nivel === n.id && packListo(E.t, p) && packDeAca(p) && p.productos.length > 1 && p.productos.every(i => buscar(E.t, i).foto)))[0], enPack = pk ? pk.productos.slice(0, 5).map(i => buscar(E.t, i)) : [], conAnimo = ps.filter(p => p.siente).length > 2, aro = T.aromas(Modo.enLado(E.t)), arma = SECCIONES.find(s => { const q = E.t.perso[s.id]; return q?.activo && ps.filter(p => p.seccion === s.id && comprable(p) && p.foto && p.volumen).length >= Math.max(3, q.min); });
  c.innerHTML = `${M.vColeccion(tarjeta)}${T.vRueda(aro)}<section class="guia${conAnimo ? ' g2' : ''}" id="guia" aria-live="polite">${conAnimo ? vAnimo() : vGuia()}</section>${M.vIdeal()}${M.vDuelo()}${pk ? vArmado(pk, enPack, suma(enPack)) : arma ? T.vInvita(Modo.enLado(E.t), arma) : ''}${vPedido(undefined, porWa())}${vPreguntas(telefono(E.t.ajustes.whatsapp) && enlaceWa(E.t.ajustes.whatsapp, 'Hola, tengo una consulta.'), porWa())}`;
  M.animarColeccion(c); T.animarRueda(c, aro); M.animarDuelo(c); T.llenar(c); $$('section', c).forEach(s => enPantalla.observe(s));
  activarFotos(c); animarTarjetas(c); animarResto(c, enPack, caras);
}
const igValido = u => /^[\w.]+$/.test(u);
// Cada sección es un panel propio, elegido por la dirección (#disenador, #miniaturas).
const actual = () => vacia() ? undefined : SECCIONES.find(s => '#' + s.id === location.hash) || E.t && (rutaMarca(location.hash, aca()) || rutaMarca(location.hash, E.t.productos.filter(visible))) || undefined;
const packDeAca = pk => pk.productos.every(i => Modo.deAca(buscar(E.t, i)));
const deTipo = s => SECCIONES.includes(s) ? s.id : null; // null: diseñadores no tiene frasco propio en la portada
const deSeccion = s => aca().filter(p => s.dir ? p.marca : s.marca ? p.marca === s.marca : p.seccion === s.id);
function vInicio() {
  if (vacia()) return '';
  return T.vPuertas(Modo.enLado(E.t));
}
function vSeccion(s) {
  const de = deSeccion(s);
  const atras = `<div class="volver-s"><button class="volver" type="button" data-volver><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>${hayAntes() ? 'Volver' : 'Inicio'}</button></div>`;
  if (s.dir) return `<section class="sec">${atras}<div class="casas">${vCasas(de, p => T.mini(p))}</div></section>`;
  const v = vistaDe(s.id), orden = `<select data-orden="${s.id}" id="orden-${s.id}" aria-label="Ordenar ${s.nombre}">${opciones([['', de.some(p => p.marca) && !s.marca ? 'Por diseñador' : 'Por nombre'], ['menor', 'Menor precio'], ['mayor', 'Mayor precio']], v.orden)}</select>`;
  if (s.marca) return `<section class="sec">${atras}<div class="filtros"><a class="enlace" href="#disenadores">Todos los diseñadores</a>${de.length > 3 ? orden : ''}</div><div data-grilla="${s.id}">${grilla(s)}</div></section>`;
  const casas = vCasas(de, p => T.mini(p)), c = E.t.perso[s.id], hay = de.filter(comprable).length;
  const packs = NIVELES.flatMap(n => E.t.packs.filter(p => p.seccion === s.id && p.nivel === n.id && packListo(E.t, p) && packDeAca(p)));
  return `<section class="sec" data-z="${Modo.genero()}">${atras}<div class="packs">${packs.map(tarjetaPack).join('')}${c.activo && hay >= c.min ? `<article class="pack perso"><h3>Armá tu pack</h3><p>${c.min === c.max ? c.min : `De ${c.min} a ${c.max}`} perfumes${c.descuento ? ` con ${c.descuento}% menos` : ''}</p><button class="btn chico" type="button" data-perso="${s.id}">Elegir</button></article>` : ''}</div>
    ${casas ? `<div class="casas corrida" role="group" aria-label="Diseñadores">${casas}</div>` : ''}<div class="filtros"><input type="search" id="q-${s.id}" data-q="${s.id}" placeholder="Buscar en ${s.nombre}" aria-label="Buscar en ${s.nombre}" value="${esc(v.q)}"><button type="button" class="f-fav" data-favs="${s.id}" aria-pressed="${v.fav}">Favoritos</button>
    ${orden}</div>
    <div data-grilla="${s.id}">${grilla(s)}</div></section>`;
}
function repintar(id) { const c = $(`[data-grilla="${id}"]`); if (c) { c.innerHTML = grilla(actual()); activarFotos(c); animarTarjetas(c); } }

function agregar(l, desde) {
  const sin = l.tipo === 'producto' && buscar(E.t, l.id); if (sin && !(sin.precio > 0)) { window.open(enlaceWa(E.t.ajustes.whatsapp, `Hola, quiero saber el precio de ${sin.nombre}${sin.ml ? ` de ${sin.ml} ml` : ''}.`), '_blank', 'noopener'); return; }
  const k = x => x.tipo + x.id + (x.ids || []).join();
  const y = E.carrito.find(x => k(x) === k(l));
  if (y) y.cant = Math.min(99, y.cant + 1); else if (E.carrito.length >= 60) return aviso('El carrito está lleno.'); else E.carrito.push({ ...l, cant: 1 });
  guardarCarrito(); aviso('Agregado al carrito'); if (desde) import('./viva.js').then(V => V.volar(desde, $('#btn-carrito')));
  const b = $('#btn-carrito'); b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta');
}
async function verProducto(id, en) {
  const p = buscar(E.t, id); if (!p) return;
  const F = await import('./ficha.js'), d = ventana(F.htmlFicha(p, E.t, cajaFoto(p, 'div'), porWa()), 'ancha ficha-d ' + zona(p)), hecho = caras(p, false, true), hd = p.hd && p.hd !== p.foto ? caras(p, true) : null; hd?.catch(() => {}); // primero la que ya está lista en la tarjeta; la de alta definición entra encima apenas llega
  hecho.then(c => girar(d, $('.giro', d), p, c, hd)).catch(e => { console.warn('Sin animación:', e.message); activarFotos(d); });
  F.activarFicha(d, { caras: hecho, mejor: hd, alCambiar: otro => verProducto(otro, d) }); apilar(d, en); en?.close();
  d.addEventListener('click', e => { if (e.target.closest('.cerrar')) { e.stopImmediatePropagation(); cerrarTodo(); } }, true); // la cruz vuelve a donde estaba eligiendo; el gesto de atrás del celular, de a una
  d.addEventListener('click', e => { const a = e.target.closest('a[href^="#marca-"]'), b = e.target.closest('button'); if (a) { e.preventDefault(); irDesdeCapa(a.hash); } else if (b?.dataset.ver) verProducto(b.dataset.ver); else if (b && 'comparte' in b.dataset) M.compartir(p); }); T.llenar(d);
  $('.compra', d).onclick = () => { const i = $('.cara.del>img', d), r = i?.getBoundingClientRect(), a = i && r.right > 0 && r.left < innerWidth && $('.lams', d).scrollLeft < 40 && { src: i.src, r }; d.close(); agregar({ tipo: 'producto', id }, a || undefined); };
}
// Muestra el perfume en grande dentro de una ventana. Devuelve cómo cerrarlo, o null si no se pudo.
export async function girar(d, caja, p, hecho, mejor) {
  try {
    const V = await import('./viva.js'), c = hecho || await caras(p, true); if (!d.open) return null;
    const v = V.montar(caja, { ...c, nombre: p?.nombre || 'Perfume', grande: true }), barra = document.createElement('div'); mejor?.then(m => v.cambiar(m)).catch(() => {}); caja.classList.add('lista3d'); barra.className = 'mandos';
    barra.innerHTML = `${c.atras ? '<button type="button" data-g aria-pressed="false">Ver atrás</button>' : ''}${c.frente.corte ? '<button type="button" data-r>Rociar</button>' : ''}<button type="button" aria-label="Alejar" data-z=".6">−</button><button type="button" aria-label="Acercar" data-z="1.6">+</button>`; caja.append(barra);
    barra.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.z) v.acercar(+b.dataset.z); else if ('r' in b.dataset) v.rociar(); else { const x = v.girar(); b.setAttribute('aria-pressed', x); b.textContent = x ? 'Ver adelante' : 'Ver atrás'; } };
    const fin = () => { v.destruir(); barra.remove(); caja.classList.remove('lista3d'); d.removeEventListener('close', fin); }; d.addEventListener('close', fin); return fin;
  } catch (e) { console.warn('Sin animación:', e.message); return null; }
}
const aMedias = {}; // el pack a medio elegir sigue ahí si se cierra la ventana
function armarPack(sec) {
  const c = E.t.perso[sec], ps = aca().filter(p => p.seccion === sec && comprable(p));
  const d = ventana(`<h2>Armá tu pack</h2><p class="nota">Elegí ${c.min === c.max ? c.min : `entre ${c.min} y ${c.max}`} perfumes.</p><div class="bandeja" aria-hidden="true"></div><div class="lista l2">${ps.map(p => `<label><input type="checkbox" value="${esc(p.id)}">${T.mini(p)}<b>${esc(p.nombre)}</b><small>${verPrecio(p)}</small></label>`).join('')}</div><div class="pegado"><div id="cuenta-pack"></div><button class="btn" type="button" id="ok-pack" disabled>Agregar pack</button></div>`, 'ancha');
  const ver = () => {
    const el = $$('input:checked', d).map(i => buscar(E.t, i.value)).filter(Boolean), n = el.length, total = suma(el);
    $$('input:not(:checked)', d).forEach(i => { i.disabled = n >= c.max; });
    $('#ok-pack', d).disabled = n < c.min;
    const b = $('.bandeja', d), van = new Set(el.map(p => p.id)); $$('[data-mini]', b).forEach(x => van.has(x.dataset.mini) ? van.delete(x.dataset.mini) : x.remove()); $$('.hueco', b).forEach(x => x.remove()); b.insertAdjacentHTML('beforeend', [...van].map(i => T.mini(buscar(E.t, i))).join('') + '<i class="hueco"></i>'.repeat(Math.max(0, c.min - n))); T.llenar(b); b.classList.toggle('lista-ya', n >= c.min);
    $('#cuenta-pack', d).innerHTML = n < c.min ? `Elegiste ${n}. ${c.min - n === 1 ? 'Falta 1.' : `Faltan ${c.min - n}.`}` : `${n} perfumes: <s>${gs(total)}</s> <span class="precio">${gs(conDescuento(total, c.descuento))}</span>`;
    return el;
  };
  $$('input', d).forEach(i => { i.checked = !!aMedias[sec]?.includes(i.value); }); d.addEventListener('change', () => { aMedias[sec] = ver().map(p => p.id); }); ver(); T.llenar(d);
  $('#ok-pack', d).onclick = () => { const ids = ver().map(p => p.id).sort(); delete aMedias[sec]; d.close(); agregar({ tipo: 'perso', id: sec, ids }); };
}

// ---------- carrito ----------
export function lineas() { return E.carrito.map(l => ({ l, r: resolver(E.t, l) })); }
// Sin base de datos no se puede guardar un pedido ni su comprobante: se manda la lista como consulta.
const consultarCarrito = () => { const ls = lineas().filter(x => x.r); window.open(enlaceWa(E.t.ajustes.whatsapp, ['Hola, quiero consultar por estos perfumes:', '', ...ls.map(({ l, r }) => `${l.cant} x ${r.nombre}: ${gs(r.precio * l.cant)}${l.tipo !== 'producto' ? ` (${r.detalle})` : ''}`), '', `Total: ${gs(ls.reduce((a, x) => a + x.r.precio * x.l.cant, 0))}`].join('\n')), '_blank', 'noopener'); };
function verCarrito() {
  if (!E.t) return;
  const d = ventana('<h2>Tu carrito</h2><div id="car"></div>', 'lado'), foto = l => { const ids = l.tipo === 'producto' ? [l.id] : l.ids || E.t.packs.find(p => p.id === l.id)?.productos || []; return `<div class="car-f n${Math.min(3, ids.length)}">${ids.slice(0, 3).map(i => buscar(E.t, i)).filter(p => p?.foto).map(p => T.mini(p)).join('')}</div>`; };
  const pintar = () => {
    const ls = lineas(), ok = ls.filter(x => x.r), total = ok.reduce((a, x) => a + x.r.precio * x.l.cant, 0);
    $('#car', d).innerHTML = !ls.length ? '<div class="car-v"><p>Todavía no agregaste perfumes.</p><button class="btn" type="button" data-seguir>Ver los perfumes</button></div>' : ls.map(({ l, r }, i) => r
      ? `<div class="linea-c con-f">${foto(l)}<div><h3 style="margin:0">${esc(r.nombre)}</h3><small>${esc(r.detalle)}</small></div><span class="precio">${gs(r.precio * l.cant)}</span><div class="cant"><button type="button" data-i="${i}" data-m="-1" aria-label="Quitar uno">&minus;</button><b>${l.cant}</b><button type="button" data-i="${i}" data-m="1" aria-label="Agregar uno">+</button></div><button class="enlace" type="button" data-i="${i}" data-m="0">Quitar</button></div>`
      : `<div class="linea-c"><p>Este artículo ya no está disponible.</p><button class="enlace" type="button" data-i="${i}" data-m="0">Quitar</button></div>`).join('')
      + `<div class="car-p"><p class="total fin"><span>Total</span><span>${gs(total)}</span></p><button class="btn ancho" type="button" id="ir-pago" ${ok.length && ok.length === ls.length ? '' : 'disabled'}>${porWa() ? 'Consultar por WhatsApp' : 'Continuar con el pago'}</button>${porWa() ? '<p class="nota">Te confirmamos si está disponible y cómo pagarlo. No transfieras antes de hablar con nosotros.</p>' : ''}${ok.length < ls.length ? '<p class="nota">Quitá los artículos no disponibles para continuar.</p>' : ''}</div>`;
    T.llenar(d);
  };
  d.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.i) {
      const l = E.carrito[b.dataset.i], m = +b.dataset.m;
      if (!m || l.cant + m < 1) E.carrito.splice(b.dataset.i, 1); else l.cant = Math.min(99, l.cant + m);
      guardarCarrito(); pintar();
    } else if (b.id === 'ir-pago') { if (porWa()) return consultarCarrito(); d.close(); abrirPago(); } else if ('seguir' in b.dataset) { d.close(); location.hash = '#disenador'; }
  });
  pintar();
}

// ---------- panel ----------
export function mostrarPanel(si) {
  const cod = !si && location.hash.match(/^#seguimiento(?:-(\w+))?$/), antes = $('#seguir').hidden; $('#panel').hidden = !si; $('#seguir').hidden = !cod; $('#vitrina').hidden = si || !!cod; document.body.classList.toggle('en-panel', si);
  if (cod && E.motor && E.t) verSeguimiento(cod[1]); else if (!cod && !antes) dejarDeSeguir();
  $('#btn-admin').textContent = si ? 'Ver la tienda' : E.admin ? 'Panel' : 'Administrador'; lugarAdmin(); menu(false);
  if (si) { pintarPanel(); scrollTo(0, 0); }
}
$('#btn-admin').onclick = async () => {
  if (!$('#panel').hidden) return mostrarPanel(false);
  if (!E.motor || !E.t) return;
  try { if (!E.admin) await E.motor.entrar(); E.admin = true; mostrarPanel(true); abrirEnlace(); }
  catch (e) { if (!/popup-closed|cancelled-popup/.test(e.code || '')) aviso(e.code ? 'No se pudo ingresar. Revisá la conexión y que el navegador permita ventanas emergentes.' : e.message); }
};
$('#btn-carrito').onclick = verCarrito;
$$('header nav a, #logo').forEach(a => a.addEventListener('click', () => { if (a.hash === location.hash || !location.hash && a.id === 'logo') mostrarPanel(false); }));
const alTocar = e => {
  const b = e.target.closest('button'), d = b?.dataset; if (!b) return;
  if ('volver' in d) volver();
  else if (d.prod) { const i = e.target.closest('.prod')?.querySelector('.cara.del>img') ; agregar({ tipo: 'producto', id: d.prod }, i && { src: i.src, r: i.getBoundingClientRect() }); }
  else if (d.pack) agregar({ tipo: 'pack', id: d.pack });
  else if (d.perso) armarPack(d.perso);
  else if (d.ver) verProducto(d.ver);
  else if (d.todo) { vistaDe(d.todo).todo = true; repintar(d.todo); }
  else if (d.fav) { const si = !fav.has(d.fav); si ? fav.add(d.fav) : fav.delete(d.fav); try { localStorage.setItem('parfums.fav', JSON.stringify([...fav])); } catch {} $$('[data-fav]').forEach(x => { if (x.dataset.fav === d.fav) x.setAttribute('aria-pressed', si); }); if (si) { b.classList.remove('late'); void b.offsetWidth; b.classList.add('late'); } }
  else if (d.favs) { vistaDe(d.favs).fav = !vistaDe(d.favs).fav; b.setAttribute('aria-pressed', vistaDe(d.favs).fav); repintar(d.favs); }
  else if (d.animo) { animo = d.animo; const g = $('#guia'); g.innerHTML = vAnimo(); animarTarjetas(g); $(`[data-animo="${animo}"]`, g).focus({ preventScroll: true }); }
  else if (d.guia) { if (d.guia === 'antes') guia[guia.monto ? 'monto' : guia.tipo ? 'tipo' : 'quien'] = ''; else if (d.guia === 'otra') guia = { quien: '', tipo: '', monto: '' }; else guia[d.guia] = d.v; const g = $('#guia'); g.innerHTML = vGuia(); activarFotos(g); animarTarjetas(g); $('button', g)?.focus({ preventScroll: true }); }
};
$('#secciones').addEventListener('click', alTocar); $('#desfile').addEventListener('click', alTocar); $('#mas').addEventListener('click', alTocar);
$('#secciones').addEventListener('change', e => { const s = e.target.dataset.orden; if (s) { vistaDe(s).orden = e.target.value; repintar(s); } });
$('#secciones').addEventListener('input', e => { const q = e.target.dataset.q; if (q) { vistaDe(q).q = e.target.value; repintar(q); } });
// Enlace que llega en el mensaje de WhatsApp: abre ese pedido, solo para el administrador.
function abrirEnlace() {
  const id = location.hash.match(/^#pedido-(\w+)$/)?.[1];
  if (!id) return;
  if (E.admin && E.t) { history.replaceState(null, '', location.pathname); mostrarPanel(true); verPedido(id); }
  else aviso('Tocá “Administrador”, al pie de la página, e ingresá para ver el pedido.');
}
// tocar un enlace de seguimiento que ya está en la dirección no dispara hashchange
addEventListener('click', e => { const a = e.target.closest?.('a[href^="#seguimiento"]'); if (a && a.hash === location.hash && $('#seguir').hidden) { mostrarPanel(false); pintarVitrina(); scrollTo({ top: 0, behavior: 'instant' }); } });
// si el navegador corta la animación, el cambio igual se hace
const suave = f => { const v = document.startViewTransition(f); v.ready.catch(() => {}); v.finished.catch(() => {}); return v; };
addEventListener('hashchange', () => { if (/^#pedido-/.test(location.hash)) return abrirEnlace(); const despues = cambio(), cambia = () => { mostrarPanel(false); pintarVitrina(); despues(); }; if (document.startViewTransition && !sin3d0 && E.t) suave(cambia); else cambia(); });
addEventListener('storage', e => { if (e.key === 'parfums.carrito') { E.carrito = leerCarrito(); guardarCarrito(); } });

M.avanzar(.25); T.usar(caras, () => E.t); M.usar({ tienda: () => Modo.enLado(E.t), todas: () => E.t.productos.filter(visible), ver: verProducto, agregar: id => agregar({ tipo: 'producto', id }), fav, wa: t => telefono(E.t.ajustes.whatsapp) && enlaceWa(E.t.ajustes.whatsapp, t || 'Hola') });
addEventListener('click', e => { const d = e.target.closest?.('button')?.dataset; if (!d || !E.t) return; if ('lupa' in d) M.buscador(); else if ('favoritos' in d) M.favoritos(); else if ('ideal' in d) M.hacerIdeal(); else if ('irCol' in d) M.irA('#coleccion'); }); $('#estante').innerHTML = estante();
let pedido3d = false, listo3d = false; const pedir3d = () => { if (pedido3d || !listo3d || !E.t || $('#inicio').hidden || $('#escena').hidden) return; pedido3d = true; iniciar3d(); }; // el 3D dibujado se carga solo donde se usa
async function iniciar3d() {
  try {
    const { crear } = await import('./escena.js'); await document.fonts?.load('600 40px "Bodoni Moda"').catch(() => {});
    const links = $$('#rotulos a');
    escena = crear($('#escena'), {
      frascos: [{ id: 'disenador', forma: 'ancho', color: 0xb02560, tapa: 0x43102f, arriba: 'Parfums', abajo: 'Fragancia', x: -1.1, pedestal: .3 }, { id: 'miniaturas', forma: 'mini', color: 0xc9642f, tapa: 0x43102f, arriba: 'Parfums', abajo: 'Mini', x: 1.2, pedestal: .8 }],
      alTocar: id => { if (vacia()) return; if (!actual()) setTimeout(() => { if (!actual()) location.hash = id; }, 550); },
      alMover: ps => ps.forEach((p, i) => { links[i].style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,0)`; }),
    });
    escena.enfocar(deTipo(actual()));
    $('#estante').hidden = true; $('#rotulos').hidden = $('#pista').hidden = false; $('#inicio').classList.add('con3d'); recorrido();
  } catch (e) { console.warn('Sin 3D:', e.message); sin3d = true; recorrido(); }
}
// Las tarjetas se inclinan siguiendo el mouse.
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  let ult = null; const soltar = () => { ult?.style.removeProperty('--rx'); ult?.style.removeProperty('--ry'); ult = null; };
  document.addEventListener('pointermove', e => {
    const c = e.target.closest?.('.pack, #vitrina:not(.viaje) .puerta'); if (c !== ult) soltar(); if (!c) return; ult = c;
    const b = c.getBoundingClientRect(), f = 8;
    c.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * f + 'deg'); c.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * f + 'deg');
  });
  document.addEventListener('pointerleave', soltar);
}
guardarCarrito();
// La entrada se abre apenas están los frascos de la portada, o al ratito: mientras tanto siguen llegando detrás del vidrio empañado.
async function empezar() {
  M.avanzar(.6); const id = new URLSearchParams(location.search).get('perfume'), ps = actual() || sin3d0 || location.hash.length > 8 ? [] : estrellas(E.t); let n = 0;
  await Promise.race([Promise.all(ps.map(p => caras(p).catch(() => {}).then(() => M.avanzar(.6 + ++n / ps.length * .4)))), new Promise(ok => setTimeout(ok, M.yaEntro() ? 300 : 900))]);
  M.abrir(); setTimeout(() => niebla?.solo(), 500); setTimeout(() => { import('./ficha.js'); import('./viva.js'); }, 1200); // la ficha queda lista antes de que la abran
  if (id) { history.replaceState(null, '', location.pathname + location.hash); if (visible(buscar(E.t, id))) verProducto(id); }
}
// Al apoyar el dedo sobre un perfume ya se va buscando su foto grande: cuando se abre, está más cerca.
addEventListener('pointerdown', e => { const id = e.target.closest?.('[data-ver]')?.dataset.ver, p = id && E.t && buscar(E.t, id); if (!p) return; import('./ficha.js'); if (p.hd && p.hd !== p.foto) caras(p, true).catch(() => {}); }, { passive: true });
// ---------- interruptor Femenino / Masculino ----------
Modo.poner(Modo.ella() ? 'ella' : 'el');
const deEnlace = () => { const p = buscar(E.t, new URLSearchParams(location.search).get('perfume')); if (p && !Modo.deAca(p)) Modo.poner(p.genero === 'Mujer' ? 'ella' : 'el'); }; // quien llega por el enlace de un perfume entra del lado de ese perfume
addEventListener('click', e => {
  const m = e.target.closest?.('[data-ir-modo]')?.dataset.irModo; if (!m || m === document.documentElement.dataset.modo) return;
  const cambia = () => { Modo.poner(m); M.deNuevo(); guia = { quien: '', tipo: '', monto: '' }; if (!E.t) return; E.t.productos = Modo.primero(E.t.productos); pintarVitrina(); if (!$('#vitrina').hidden) scrollTo({ top: 0, behavior: 'instant' }); };
  if (document.startViewTransition && !sin3d0 && E.t) suave(cambia); else cambia();
});
let dibujada = ''; const firmar = t => JSON.stringify(t, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v); // el orden en que llegan los datos no cuenta
const falla = () => { M.abrir(); if (!E.t) $('#secciones').innerHTML = '<p class="cargando">No pudimos cargar los perfumes. Revisá tu conexión y volvé a abrir la página.</p>'; };
try {
  E.motor = await crearMotor();
  if (E.motor.demo) { $('#demo').textContent = 'Demostración: los productos y precios son inventados, y lo que cambies queda solo en este navegador.'; $('#demo').hidden = false; }
  await E.motor.iniciar(
    t => { const f = firmar(t); if (f === dibujada) return; dibujada = f; // llegó lo mismo que ya se ve: no se redibuja
      const primera = !E.t; usarPropias(t.notas, E.motor.foto); E.t = { ...t, productos: t.productos.map(p => { const n = conNotas(p); return { ...n, marca: marcaDe(n) }; }) }; if (primera) deEnlace(); E.t.productos = Modo.primero(E.t.productos); if (primera && /^#seguimiento/.test(location.hash)) mostrarPanel(false); pintarVitrina(); alVerTienda(); if (primera) empezar(); if (primera && E.admin) abrirEnlace(); },
    a => { E.admin = a; if (!a && !$('#panel').hidden) mostrarPanel(false); if (!a) $('#btn-admin').textContent = 'Administrador'; else $('#btn-admin').textContent = $('#panel').hidden ? 'Panel' : 'Ver la tienda'; lugarAdmin(); if (E.t || !a) abrirEnlace(); },
    falla);
} catch (e) { console.error(e); falla(); }
listo3d = true; pedir3d(); // al final: la tienda ya se puede usar mientras carga el 3D
