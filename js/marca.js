// La experiencia de marca: entrada, vidrio empañado, buscador, perfume ideal, cara a cara, favoritos y colección.
import { ella, genero, deAca } from './modo.js';
import { entender } from './busca.js';
import { $, $$, esc, gs, verPrecio, enOferta, SECCIONES, ANIMOS, MOMENTOS, visible, comprable, precioDe, accion, ventana, aviso } from './util.js';
import { separar, fotoNota, notaChica, tonoNota } from './notas.js';
import { mini, frasco, llenar, aromas } from './vitrina.js';
import { ordenar, bloques, vBloques, vCasas } from './marcas.js';
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const plano = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let X = null; export const usar = x => { X = x; };
const todos = () => X.tienda().productos.filter(visible), notas = p => [p.salida, p.corazon, p.fondo].flatMap(separar), tienda1 = p => p.seccion === 'disenador' ? 'De diseñador' : 'Miniatura';
const may = s => s[0].toUpperCase() + s.slice(1);
export const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l.at(-1);

// ---------- entrada: el nombre se llena como un frasco, con el avance real de la carga ----------
let avance = 0;
export function avanzar(v) { avance = Math.max(avance, v); $('#entrada')?.style.setProperty('--v', avance); }
export function abrir() { const e = $('#entrada'); if (!e || e.classList.contains('sale')) return; avanzar(1); setTimeout(() => { e.classList.add('sale'); document.body.classList.add('abierta'); setTimeout(() => e.remove(), 1100); }, quieto ? 0 : 120); try { sessionStorage.setItem('parfums.entro', '1'); } catch {} }
export const yaEntro = () => { try { return !!sessionStorage.getItem('parfums.entro'); } catch { return false; } };

// ---------- vidrio empañado: se limpia con el dedo y aparecen los perfumes ----------
export function vaho(caja, zona) { // zona(): dónde están los frascos, con tapa y todo, para que siempre queden despejados
  if (quieto || !caja) return; const cv = document.createElement('canvas'); cv.id = 'vaho'; cv.setAttribute('aria-hidden', 'true'); caja.append(cv);
  const c = cv.getContext('2d'); let W = 0, H = 0, R = 60, gotas = [], ult = null, cuadro = 0, tocado = false, muerto = false;
  const sello = document.createElement('canvas');
  const empanar = () => {
    W = caja.clientWidth; H = caja.clientHeight; if (!W) return; const k = Math.min(1, 900 / W); cv.width = W * k; cv.height = H * k; c.setTransform(k, 0, 0, k, 0, 0); R = W < 860 ? W * .15 : W * .062;
    const g = c.createLinearGradient(0, 0, 0, H); const rosa = ella(); (rosa ? ['rgba(255,232,240,.93)', 'rgba(252,214,227,.9)', 'rgba(255,238,244,.95)'] : ['rgba(18,41,79,.94)', 'rgba(37,73,138,.9)', 'rgba(10,26,56,.95)']).forEach((x, i) => g.addColorStop(i / 2, x)); c.globalCompositeOperation = 'source-over'; c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 620; i++) { const x = Math.random() * W, y = Math.random() * H, r = Math.random() ** 3 * 3.6 + .5; c.fillStyle = `rgba(255,255,255,${rosa ? .25 + Math.random() * .5 : .14 + Math.random() * .36})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (r > 2) { c.fillStyle = rosa ? 'rgba(150,40,85,.2)' : 'rgba(6,16,35,.35)'; c.beginPath(); c.arc(x + r * .25, y + r * .4, r * .7, 0, 7); c.fill(); } }
    sello.width = sello.height = R * 2; const s = sello.getContext('2d'), q = s.createRadialGradient(R, R, R * .35, R, R, R); q.addColorStop(0, '#000'); q.addColorStop(.7, '#000c'); q.addColorStop(1, '#0000'); s.fillStyle = q; s.fillRect(0, 0, R * 2, R * 2);
  };
  const pasar = (x, y) => { c.globalCompositeOperation = 'destination-out'; const a = ult || { x, y }, d = Math.hypot(x - a.x, y - a.y), n = Math.max(1, Math.ceil(d / (R * .22))); for (let i = 1; i <= n; i++) c.drawImage(sello, a.x + (x - a.x) * i / n - R, a.y + (y - a.y) * i / n - R); if (d > 3 && Math.random() < .16 && gotas.length < 14) gotas.push({ x: x + (Math.random() - .5) * R, y: y + R * .6, v: 20 + Math.random() * 60, r: 2 + Math.random() * 2.6, t: 40 + Math.random() * H * .32 }); ult = { x, y }; };
  let antes = 0; const caer = t => { cuadro = 0; if (muerto) return; const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t; c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; gotas = gotas.filter(g => { const d = g.v * dt * (.3 + Math.random() * 1.5); g.y += d; g.t -= d; c.beginPath(); c.ellipse(g.x, g.y, g.r, g.r * 1.9, 0, 0, 7); c.fill(); return g.t > 0 && g.y < H; }); if (gotas.length) pedir(); };
  const pedir = () => { cuadro ||= requestAnimationFrame(caer); };
  const mover = e => { if (!cv.isConnected || cv.style.visibility === 'hidden') return; const b = cv.getBoundingClientRect(); if (e.pointerType !== 'mouse' || !tocado) tocado = true; pasar(e.clientX - b.left, e.clientY - b.top); pedir(); };
  caja.addEventListener('pointermove', mover, { passive: true }); caja.addEventListener('pointerdown', e => { ult = null; mover(e); }, { passive: true }); caja.addEventListener('pointerleave', () => { ult = null; });
  const bajar = () => { if (muerto || cv.style.visibility === 'hidden' && scrollY > H) return; const b = caja.parentElement.getBoundingClientRect(), o = Math.max(0, 1 + (b.top - ($('header')?.offsetHeight || 0)) / (H * .34 || 1)); cv.style.opacity = Math.min(1, o); cv.style.visibility = o <= 0 ? 'hidden' : ''; };
  addEventListener('scroll', bajar, { passive: true }); let an = 0; const ro = new ResizeObserver(() => { if (Math.abs(caja.clientWidth - an) < 2) return; an = caja.clientWidth; empanar(); if (listo) solo(0); }); let listo = false;
  // una mano invisible limpia lo primero, para que se entienda
  // renglones de ida y vuelta, más juntos que el ancho de la mano: no queda ningún hueco sobre los frascos
  let recorrido = [], largo = 0; const trazar = () => {
    const z = zona(), a = z.y0 + R * .3, b = Math.max(a + 1, z.y1 - R * .2), n = Math.max(2, Math.ceil((b - a) / (R * 1.05)) + 1), corre = [.1, .5, .2, .6, 0]; recorrido = []; largo = 0;
    for (let i = 0; i < n; i++) { const y = a + (b - a) * i / (n - 1), x0 = z.x0 - R * corre[i % 5] + R * .3, x1 = z.x1 + R * corre[(i + 2) % 5] - R * .3; recorrido.push(...(i % 2 ? [[x1, y], [x0, y]] : [[x0, y], [x1, y]])); }
    for (let i = 1; i < recorrido.length; i++) largo += Math.hypot(recorrido[i][0] - recorrido[i - 1][0], recorrido[i][1] - recorrido[i - 1][1]);
  };
  const camino = u => { let d = u * largo; for (let i = 1; i < recorrido.length; i++) { const [a, b] = [recorrido[i - 1], recorrido[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || i === recorrido.length - 1) { const q = l ? Math.min(1, d / l) : 0; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + Math.sin(u * 40) * R * .07]; } d -= l; } return recorrido[0]; };
  function solo(ms = 2100) { listo = true; ult = null; if (!caja.clientWidth) return; trazar(); if (!ms) { for (let i = 0; i <= 160; i++) pasar(...camino(i / 160)); ult = null; return pedir(); } const t0 = performance.now(); let u0 = 0; const paso = t => { if (muerto) return; const u = Math.min(1, Math.max(0, (t - t0) / ms)), dedo = ult; ult = camino(u0); for (let k = u0; k < u; k += .006) pasar(...camino(k)); pasar(...camino(u)); ult = dedo; u0 = u; pedir(); if (u < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); }
  empanar(); an = caja.clientWidth; ro.observe(caja); bajar();
  return { solo, destruir() { muerto = true; ro.disconnect(); removeEventListener('scroll', bajar); cv.remove(); } };
}

// ---------- buscador: por nombre, ingrediente o sensación ----------
export function buscador(q0 = '') {
  const d = $('#lupa'), i = $('#buscar'), r = $('#lupa-r');
  const ver = () => {
    const ps = ordenar(X.todas()), q = entender(i.value, ps); // busca en los dos lados
    if (!q.hay) { const a = aromas({ ...X.tienda(), productos: X.todas() }).toSorted((x, y) => y.ps.length - x.ps.length).slice(0, 8), an = ANIMOS.filter(s => ps.some(p => p.siente === s)), cat = ['Mujer', 'Hombre', 'Unisex', 'De día', 'De noche', 'Floral', 'Frutal', 'Amaderado', 'Cítrico', 'Ámbar', 'Oferta'].filter(c => { const e = entender(c, ps); return ps.some(e.puntos); }); r.innerHTML = `${a.length ? `<h3>Probá con un ingrediente</h3><div class="lu-a">${a.map(x => `<button type="button" data-q="${esc(x.n)}"><img src="${notaChica(x.n)}" alt="" decoding="async"><b>${esc(may(x.n))}</b></button>`).join('')}</div>` : ''}${an.length ? `<h3>O con cómo te querés sentir</h3><div class="lu-s">${an.map(x => `<button type="button" data-q="${x}">${x}</button>`).join('')}</div>` : ''}${cat.length ? `<h3>O por categoría</h3><div class="lu-s">${cat.map(x => `<button type="button" data-q="${x}">${x}</button>`).join('')}</div>` : ''}`; return; }
    const pun = new Map(ps.map(p => [p, q.puntos(p)])), van = ps.filter(p => pun.get(p)).sort((a, b) => pun.get(b) - pun.get(a) || deAca(b) - deAca(a)); // a igual coincidencia, primero los del lado elegido
    r.innerHTML = van.length ? `<h3>${van.length === 1 ? '1 perfume' : van.length + ' perfumes'}${q.quiso ? ` para “${esc(q.quiso)}”` : ''}</h3><div class="lu-r">${van.slice(0, 40).map(p => { const n = [...new Set(notas(p).filter(q.toca).map(n => n[0].toLowerCase() + n.slice(1)))]; return `<button type="button" class="lu-p" data-ver="${esc(p.id)}">${mini(p)}<span><b>${esc(p.nombre)}</b><small>${esc([p.marca || tienda1(p), p.genero, p.ml && p.ml + ' ml'].filter(Boolean).join(', '))}${n.length ? `. Con ${esc(lista(n))}` : ''}</small><em>${verPrecio(p)}</em></span></button>`; }).join('')}</div>` : `<h3>No encontramos “${esc(i.value.trim())}”</h3><p>Probá con otra palabra, o contanos qué buscás y te ayudamos.</p>${X.wa() ? `<a class="btn" href="${esc(X.wa('Hola, busco este perfume: ' + i.value.trim()))}" target="_blank" rel="noopener">Preguntar por WhatsApp</a>` : ''}`; llenar(r);
  };
  if (!d.dataset.ok) { d.dataset.ok = 1; i.addEventListener('input', ver); d.addEventListener('click', e => { const b = e.target.closest('button'); if (e.target === d || b?.classList.contains('cerrar')) return d.close(); if (!b) return; if (b.dataset.q) { i.value = b.dataset.q; ver(); i.focus(); } else if (b.dataset.ver) X.ver(b.dataset.ver); }); $('form', d).onsubmit = e => { e.preventDefault(); i.blur(); }; }
  i.value = q0; ver(); d.showModal(); i.focus();
}

// ---------- favoritos ----------
export function favoritos() {
  const ps = X.todas().filter(p => X.fav.has(p.id)), d = ventana(`<h2>Tus favoritos</h2><div class="fv">${ps.length ? ps.map(p => `<div class="fv-l"><button type="button" class="lu-p" data-ver="${esc(p.id)}">${mini(p)}<span><b>${esc(p.nombre)}</b><small>${esc([tienda1(p), p.ml && p.ml + ' ml'].filter(Boolean).join(', '))}</small><em>${verPrecio(p)}</em></span></button><button class="btn chico" type="button" data-prod="${esc(p.id)}">${accion(p, 'Agregar')}</button></div>`).join('') : '<div class="car-v"><p>Tocá el corazón de un perfume y lo vas a encontrar acá.</p><button class="btn" type="button" data-col>Ver la colección</button></div>'}</div>`, 'lado');
  llenar(d); d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.ver) X.ver(b.dataset.ver); else if (b.dataset.prod) { d.close(); X.agregar(b.dataset.prod); } else if ('col' in b.dataset) { d.close(); irA('#coleccion'); } });
}
export const irA = s => { const e = $(s); if (e && !$('#vitrina').hidden) e.scrollIntoView({ behavior: quieto ? 'instant' : 'smooth' }); else { location.hash = '#inicio'; setTimeout(() => $(s)?.scrollIntoView({ behavior: 'instant' }), 650); } };

// ---------- colección completa, con filtros que reacomodan las tarjetas ----------
let todas = false; const TOPE = 16;
export const deNuevo = () => { todas = false; Object.assign(ideal, { r: { quien: '', aromas: [], siente: '', momento: '' }, paso: 0, visto: 0 }); }; // al cambiar de lado
export function vColeccion(tarjeta) {
  const ps = todos(); if (!ps.length) return '';
  return `<section class="colec" id="coleccion" data-z="${genero()}"><div class="col-t"><h2>La colección</h2><p aria-live="polite" id="col-n"></p></div>${(c => c ? `<div class="casas corrida" role="group" aria-label="Diseñadores">${c}</div>` : '')(vCasas(ps, mini))}<div class="grilla">${vBloques(ps, tarjeta)}</div><p class="mas" hidden><button class="btn claro" type="button" id="col-mas"></button></p></section>`;
}
export function animarColeccion(raiz) {
  const s = $('#coleccion', raiz); if (!s) return; const cs = $$('.grilla>.prod', s), ts = $$('.marca-t', s).map(t => { const l = []; for (let e = t.nextElementSibling; e?.matches('.prod'); e = e.nextElementSibling) l.push(e); return [t, l]; });
  const poner = mover => { const a = mover && !quieto ? new Map(cs.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()])) : null; let n = 0, v = 0; cs.forEach((c, i) => { n++; c.hidden = !todas && v >= TOPE; v += !c.hidden; });
    ts.forEach(([t, l]) => { t.hidden = l.every(c => c.hidden); const k = l.length; $('span', t).textContent = k === 1 ? '1 perfume' : k + ' perfumes'; });
    $('#col-n', s).textContent = n === 1 ? '1 perfume' : n + ' perfumes'; const m = $('.mas', s); m.hidden = v >= n; $('#col-mas', s).textContent = `Ver los ${n} perfumes`;
    if (a) cs.forEach(c => { if (c.hidden) return; const b = a.get(c), r = c.getBoundingClientRect(); if (r.top > innerHeight * 1.5) return; c.animate(b ? [{ transform: `translate(${b.left - r.left}px,${b.top - r.top}px)` }, { transform: 'none' }] : [{ opacity: 0, transform: 'scale(.86) translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1)' }); }); };
  s.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'col-mas') { todas = true; poner(true); } }); poner(false);
}

// ---------- tu perfume ideal ----------
const FRASCO = t => `<svg class="alam" viewBox="0 0 200 300" aria-hidden="true"><defs><clipPath id="al-c"><path d="M52 100h96a24 24 0 0 1 24 24v136a24 24 0 0 1-24 24H52a24 24 0 0 1-24-24V124a24 24 0 0 1 24-24z"/></clipPath></defs><g clip-path="url(#al-c)"><rect class="al-v" x="28" y="100" width="144" height="184"/><g class="al-l"><path d="M-172 120c36-16 72 16 108 0s72 16 108 0 72 16 108 0 72 16 108 0v320h-432z"/></g><path class="al-b" d="M44 112h14v160H44z"/></g><path class="al-o" d="M52 100h96a24 24 0 0 1 24 24v136a24 24 0 0 1-24 24H52a24 24 0 0 1-24-24V124a24 24 0 0 1 24-24z"/><path class="al-g" d="M76 76h48v24H76z"/><path class="al-t" d="M66 14h68a6 6 0 0 1 6 6v50a6 6 0 0 1-6 6H66a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z"/></svg>`;
export const vIdeal = () => todos().filter(p => notas(p).length).length < 3 ? '' : `<section class="ideal" id="ideal"><div class="id-t"><h2>Encontrá tu perfume ideal</h2><p>Tres preguntas cortas. Tus respuestas llenan el frasco y te decimos cuál va con vos.</p><button class="btn" type="button" data-ideal>Empezar</button></div><div class="id-f" aria-hidden="true">${FRASCO()}<div class="id-n">${aromas(X.tienda()).slice(0, 6).map((a, i) => `<img src="${notaChica(a.n)}" alt="" loading="lazy" decoding="async" style="--i:${i}">`).join('')}</div></div></section>`;
const ideal = { r: { quien: '', aromas: [], siente: '', momento: '' }, paso: 0, visto: 0 }; // si se cierra a la mitad, sigue donde quedó
export function hacerIdeal() {
  const ps = todos().filter(p => notas(p).length || p.siente), ar = aromas(X.tienda()).toSorted((a, b) => b.ps.length - a.ps.length).slice(0, 9), hay = (k, l) => l.filter(v => ps.some(p => p[k] === v || k === 'momento' && p.momento === 'Día y noche'));
  const r = ideal.r; let paso = ideal.paso;
  const pasos = [['aromas', '¿Qué te gusta oler?'], ['siente', '¿Cómo te querés sentir?', hay('siente', ANIMOS).map(x => [x, x])], ['momento', '¿Cuándo lo vas a usar?', hay('momento', MOMENTOS.slice(0, 2)).map(x => [x, x])]].filter(p => p[0] === 'aromas' ? ar.length > 3 : p[2].length > 1);
  const d = ventana(`<div class="qz"><div class="qz-f">${FRASCO()}</div><div class="qz-p" aria-live="polite"></div></div>`, 'todo-p'), c = $('.qz-p', d), f = $('.qz', d);
  const color = () => { const t = r.aromas.map(n => tonoNota(n).split(',').map(Number)), m = t.length ? [0, 1, 2].map(i => Math.round(t.reduce((a, x) => a + x[i], 0) / t.length)) : { Fresco: [70, 160, 165], Dulce: [226, 96, 142], Elegante: [196, 152, 72], Seductor: [170, 24, 60] }[r.siente] || [211, 19, 94]; f.style.setProperty('--t', m.join()); f.style.setProperty('--n', paso / pasos.length); };
  const puntaje = p => { const n = notas(p).map(plano), si = r.aromas.filter(a => n.some(x => x.includes(plano(a)))), por = si.map(x => x.toLowerCase()); let v = si.length * 3; if (r.siente && p.siente === r.siente) { v += 3; por.push(r.siente.toLowerCase()); } if (r.momento && (p.momento === r.momento || p.momento === 'Día y noche')) { v += 2; por.push(r.momento === 'De día' ? 'para el día' : 'para la noche'); } if (r.quien && p.genero === r.quien) v += 1; return { p, v, por }; };
  paso = Math.min(paso, pasos.length); const ver = () => {
    ideal.paso = paso; ideal.visto = paso ? Math.max(ideal.visto, paso) : ideal.visto; color(); f.classList.toggle('fin', paso >= pasos.length);
    if (paso >= pasos.length) { let q = ps.filter(p => !r.quien || p.genero === r.quien || p.genero === 'Unisex'); if (!q.length) q = ps; const van = q.map(puntaje).sort((a, b) => b.v - a.v).slice(0, 3), [g] = van;
      c.innerHTML = `<div class="qz-r"><div class="qz-g">${mini(g.p, 'data-g')}</div><div class="qz-d"><p>Tu perfume ideal es</p><h2>${esc(g.p.nombre)}</h2><p>${g.por.length ? `Coincide con lo que elegiste: ${esc(lista(g.por))}.` : 'Es el que más se acerca a lo que elegiste.'}</p><p class="precio">${verPrecio(g.p)}</p><div class="fila"><button class="btn" type="button" data-prod="${esc(g.p.id)}">${accion(g.p, 'Agregar al carrito')}</button><button class="btn linea" type="button" data-ver="${esc(g.p.id)}">Ver detalle</button></div></div></div>${van.length > 1 ? `<div class="qz-o"><h3>También van con vos</h3><div>${van.slice(1).map(x => frasco(x.p)).join('')}</div></div>` : ''}<div class="qz-n"><button class="volver" type="button" data-atras><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>Cambiar mis respuestas</button><button class="enlace" type="button" data-otra>Empezar de nuevo</button></div>`; llenar(c); return; }
    const [k, t, o] = pasos[paso];
    c.innerHTML = `<h2>${t}</h2>${k === 'aromas' ? `<p>Elegí hasta tres.</p><div class="qz-a">${ar.map(a => `<button type="button" data-ar="${esc(a.n)}" aria-pressed="${r.aromas.includes(a.n)}"><img src="${notaChica(a.n)}" alt="" decoding="async"><b>${esc(may(a.n))}</b></button>`).join('')}</div>` : `<div class="qz-b">${o.map(([v, t]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${paso < ideal.visto && r[k] === v}">${t}</button>`).join('')}</div>`}<div class="qz-n">${paso ? '<button class="volver" type="button" data-atras><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>Volver</button>' : ''}${k === 'aromas' ? `<button class="btn" type="button" data-sigue ${r.aromas.length ? '' : 'disabled'}>Seguir</button>` : ''}</div>`;
  };
  d.addEventListener('click', e => { const b = e.target.closest('button'), t = b?.dataset; if (!b) return;
    if ('v' in t) { r[pasos[paso][0]] = t.v; paso++; ver(); } else if (t.ar) { const i = r.aromas.indexOf(t.ar); i >= 0 ? r.aromas.splice(i, 1) : r.aromas.length < 3 && r.aromas.push(t.ar); b.setAttribute('aria-pressed', r.aromas.includes(t.ar)); $('[data-sigue]', c).disabled = !r.aromas.length; $$('[data-ar]', c).forEach(x => { x.disabled = r.aromas.length > 2 && !r.aromas.includes(x.dataset.ar); }); color(); } else if ('sigue' in t) { paso++; ver(); } else if ('atras' in t) { paso--; ver(); } else if ('otra' in t) { Object.assign(r, { quien: '', aromas: [], siente: '', momento: '' }); paso = ideal.visto = 0; ver(); } else if (t.prod) { d.close(); X.agregar(t.prod); } else if (t.ver) return X.ver(t.ver); else return; if (!('ar' in t)) { d.scrollTop = 0; enfocar(); } });
  const enfocar = () => { const h = $('h2', c); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }; ver(); enfocar();
}

// ---------- cara a cara ----------
export const vDuelo = () => todos().filter(p => p.foto && p.volumen && notas(p).length).length < 3 ? '' : `<section class="duelo" id="duelo"><h2>¿No te decidís? Ponelos cara a cara</h2><div class="du"><div class="du-l" data-l="0"></div><div class="du-m" aria-live="polite"></div><div class="du-l" data-l="1"></div></div></section>`;
export function animarDuelo(raiz) {
  const s = $('#duelo', raiz); if (!s) return; const ps = todos().filter(p => p.foto && p.volumen && notas(p).length), en = [0, 1], fl = d => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
  // arranca con dos que comparten aromas: la comparación dice algo desde el principio
  const comun = (a, b) => { const y = notas(b).map(plano); return [...new Set(notas(a).map(n => n.toLowerCase()))].filter(n => y.includes(plano(n))); }; let m = -1; ps.forEach((a, i) => ps.forEach((b, j) => { if (j > i && a.corte >= 2 && b.corte >= 2) { const c = comun(a, b).length * 2 + (a.estrella ? 2 : 0) + (b.estrella ? 2 : 0); if (c > m) { m = c; en[0] = i; en[1] = j; } } }));
  const lado = i => { const p = ps[en[i]], l = $(`[data-l="${i}"]`, s); l.innerHTML = `<button type="button" class="du-f" data-ver="${esc(p.id)}" aria-label="Ver ${esc(p.nombre)}">${mini(p, 'data-g')}</button><div class="du-n"><button type="button" class="fle" data-du="-1" aria-label="Anterior">${fl(-1)}</button><h3>${esc(p.nombre)}</h3><button type="button" class="fle" data-du="1" aria-label="Siguiente">${fl(1)}</button></div>`; llenar(l); };
  const medio = () => { const [a, b] = en.map(i => ps[i]), c = comun(a, b), f = [['Precio', precioDe(a), precioDe(b)], enOferta(a) || enOferta(b) ? ['Precio de antes', enOferta(a) ? gs(a.precioAntes) : '', enOferta(b) ? gs(b.precioAntes) : ''] : [''], ['Tamaño', a.ml ? a.ml + ' ml' : '', b.ml ? b.ml + ' ml' : ''], ['Para sentirse', a.siente, b.siente], ['Momento', a.momento, b.momento], ['Se siente primero', separar(a.salida).slice(0, 3).join(', '), separar(b.salida).slice(0, 3).join(', ')], ['Queda en la piel', separar(a.fondo).slice(0, 3).join(', '), separar(b.fondo).slice(0, 3).join(', ')]].filter(x => x[1] || x[2]); $('.du-m', s).innerHTML = `<dl>${f.map(([k, x, y]) => `<div><dt>${k}</dt><dd>${esc(x || 'Sin dato')}</dd><dd>${esc(y || 'Sin dato')}</dd></div>`).join('')}</dl>${c.length ? `<div class="du-c"><p>Los dos llevan ${esc(lista(c.slice(0, 3)))}</p><div>${c.slice(0, 3).map(fotoNota).filter(Boolean).map(u => `<img src="${u}" alt="" loading="lazy">`).join('')}</div></div>` : '<p class="du-c">No comparten ingredientes: son dos mundos distintos.</p>'}`; };
  s.addEventListener('tono', e => { const l = e.target.closest('.du-l'); l?.style.setProperty('--t', e.detail.join()); });
  s.addEventListener('click', e => { const b = e.target.closest('[data-du]'); if (!b) return; const i = +b.closest('[data-l]').dataset.l; do en[i] = (en[i] + +b.dataset.du + ps.length) % ps.length; while (en[0] === en[1]); lado(i); medio(); $(`[data-l="${i}"] [data-du="${b.dataset.du}"]`, s).focus({ preventScroll: true }); }); lado(0); lado(1); medio();
}

// ---------- ficha: parecidos y compartir ----------
export const parecidos = p => { const a = notas(p).map(plano); return todos().filter(q => q.id !== p.id && q.foto).map(q => ({ q, c: [...new Set(notas(q).map(n => n.toLowerCase()))].filter(n => a.includes(plano(n))) })).filter(x => x.c.length).sort((x, y) => y.c.length - x.c.length).slice(0, 4); };
export const vParecidos = p => { const l = parecidos(p); return l.length ? `<section class="pare"><h3>Si te gusta este, mirá estos</h3><div>${l.map(({ q, c }) => `<button class="fr" type="button" data-ver="${esc(q.id)}">${mini(q)}<b>${esc(q.nombre)}</b><small>También lleva ${esc(lista(c.slice(0, 2)))}</small></button>`).join('')}</div></section>` : ''; };
export async function compartir(p) {
  const url = `${location.origin}${location.pathname}?perfume=${encodeURIComponent(p.id)}`, text = `Mirá este perfume: ${p.nombre}, ${precioDe(p)}`;
  try { if (navigator.share) return await navigator.share({ title: p.nombre, text, url }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text + ' ' + url); aviso('Enlace copiado. Pegalo donde quieras.'); } catch { open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener'); }
}
