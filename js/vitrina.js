// Piezas interactivas de la tienda: puertas con frascos, rueda de aromas, pasarela, ánimos y bandeja de packs.
import { rango } from './modo.js';
import { $, $$, esc, gs, verPrecio, SECCIONES, ANIMOS, visible, comprable, precioDe, accion, buscar } from './util.js';
import { separar, fotoNota, notaChica, tonoNota } from './notas.js';
import { hsl, datosDe } from './portada.js';
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- el frasco recortado, en cualquier lugar ----------
export const mini = (p, x = '') => `<span class="fco" data-mini="${esc(p.id)}" ${x}></span>`;
export const frasco = p => `<button class="fr" type="button" data-ver="${esc(p.id)}">${mini(p)}<b>${esc(p.nombre)}</b><small>${verPrecio(p)}</small></button>`;
let traer = null, tienda = null; const ver = new IntersectionObserver(es => es.forEach(async e => {
  if (!e.isIntersecting) return; const el = e.target; ver.unobserve(el);
  try { const p = SECCIONES.some(s => s.id === el.dataset.mini) ? { nombre: 'Parfums', seccion: el.dataset.mini, ml: 0 } : buscar(tienda(), el.dataset.mini); if (!p) return; const { frente: f } = await traer(p, 'g' in el.dataset); el.innerHTML = `<img src="${f.url}" alt="" draggable="false">`; el.classList.toggle('entera', !f.corte); el.classList.add('esta'); el.dispatchEvent(new CustomEvent('tono', { detail: f.tono, bubbles: true })); } catch (x) { console.warn('Frasco:', x.message); }
}), { rootMargin: '400px' });
export const usar = (caras, t) => { traer = caras; tienda = t; };
export const llenar = r => $$('[data-mini]:not(.esta)', r).forEach(e => ver.observe(e));

// ---------- puertas ----------
export function vPuertas(t) {
  return `<div class="puertas p2">${SECCIONES.map(s => { const ps = t.productos.filter(p => p.seccion === s.id && visible(p)), con = ps.filter(p => p.foto && p.volumen).sort((a, b) => rango(a) - rango(b) || (b.corte || 0) - (a.corte || 0)).slice(0, 3);
    return `<a class="puerta ${s.id}" href="#${s.id}"><div class="p-t"><h2>${s.nombre}</h2><p>${s.texto}</p></div><div class="p-f n${con.length || 1}">${con.map(p => mini(p)).join('') || `<span class="fco" data-mini="${s.id}"></span>`}</div><div class="p-p"><b>${ps.length ? ps.some(comprable) ? `Desde ${gs(Math.min(...ps.filter(comprable).map(p => p.precio)))}` : 'Consultar precio' : 'Próximamente'}</b><span>${ps.length ? `Ver ${ps.length === 1 ? 'el perfume' : `los ${ps.length} perfumes`}` : 'Conocelos'}</span></div></a>`; }).join('')}</div>`;
}
export const vDesfile = ps => ps.filter(p => p.foto && p.volumen).sort((a, b) => rango(a) - rango(b) || (b.corte || 0) - (a.corte || 0)).slice(0, 5).map(p => `<button type="button" data-ver="${esc(p.id)}" aria-label="Ver ${esc(p.nombre)}">${mini(p)}</button>`).join('');

// ---------- dial: algo que se arrastra, sigue con impulso y se acomoda solo ----------
function dial(caja, n, { ancho, pintar, elegir, inicio = 0 }) {
  let pos = inicio - (quieto ? 0 : 1.6), meta = pos, x0 = null, p0 = 0, ux = 0, ut = 0, vel = 0, cual = -1, c = 0, movio = 0, vio = false;
  const mod = i => ((i % n) + n) % n, rel = i => { let r = mod(i - pos); return r > n / 2 ? r - n : r; };
  const pedir = () => { c ||= requestAnimationFrame(paso); };
  const paso = () => { c = 0; if (!caja.isConnected) return; if (x0 === null) pos += (meta - pos) * (quieto ? 1 : .13); if (Math.abs(meta - pos) < .001) pos = meta; pintar(rel); const k = mod(Math.round(pos)); if (k !== cual && vio) { cual = k; elegir(k); } if (x0 === null && pos !== meta) pedir(); };
  const ir = i => { const r = rel(i); meta = Math.round(pos + r); pedir(); };
  caja.addEventListener('pointerdown', e => { if (e.button) return; x0 = ux = e.clientX; ut = e.timeStamp; p0 = pos; vel = 0; movio = 0; });
  caja.addEventListener('pointermove', e => { if (x0 === null) return; const dx = e.clientX - x0; movio = Math.max(movio, Math.abs(dx)); if (movio < 6) return; if (!caja.hasPointerCapture(e.pointerId)) caja.setPointerCapture(e.pointerId); const dt = Math.max(1, e.timeStamp - ut); vel = vel * .6 + (ux - e.clientX) / dt * .4; ux = e.clientX; ut = e.timeStamp; pos = p0 - dx / ancho(); pedir(); });
  const fin = () => { if (x0 === null) return; x0 = null; if (movio >= 6) meta = Math.round(pos + Math.max(-4, Math.min(4, vel * 260 / ancho()))); pedir(); };
  for (const x of ['pointerup', 'pointercancel']) caja.addEventListener(x, fin);
  caja.addEventListener('click', e => { if (movio >= 6) { e.stopPropagation(); e.preventDefault(); } }, true);
  caja.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); mover(k); } });
  let rueda = 0; caja.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); pos += e.deltaX / ancho(); meta = pos; pedir(); clearTimeout(rueda); rueda = setTimeout(() => { meta = Math.round(pos); pedir(); }, 90); }, { passive: false });
  const mover = d => { meta = Math.round(meta) + d; pedir(); };
  new ResizeObserver(pedir).observe(caja);
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); vio = true; meta = inicio; pedir(); } }, { threshold: .25 }); io.observe(caja); // entra girando cuando se la ve
  return { ir, mover, pedir };
}
const flechas = '<button class="fle" type="button" data-mov="-1" aria-label="Anterior"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="fle" type="button" data-mov="1" aria-label="Siguiente"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';

// ---------- rueda de aromas: cada ingrediente trae los perfumes que lo llevan ----------
export function aromas(t) {
  const m = new Map();
  for (const p of t.productos) { if (!visible(p) || !p.foto) continue; for (const n of [p.salida, p.corazon, p.fondo].flatMap(separar)) { const f = fotoNota(n); if (!f) continue; const v = m.get(f) || m.set(f, { n, f, ps: [] }).get(f); if (!v.ps.includes(p)) v.ps.push(p); if (n.length < v.n.length) v.n = n; } }
  return [...m.values()];
}
export const vRueda = l => l.length < 6 ? '' : `<section class="rueda" id="rueda"><h2>Girá la rueda y elegí un aroma</h2><div class="aro" role="group" tabindex="0" aria-label="Rueda de ingredientes. Usá las flechas para girarla.">${l.map((a, i) => `<button type="button" tabindex="-1" data-ar="${i}" aria-label="${esc(a.n)}"><img src="${notaChica(a.n)}" alt="" loading="lazy" decoding="async" draggable="false"></button>`).join('')}</div><div class="r-medio">${flechas.replace('</button><button', '</button><div aria-live="polite"><p class="r-n"></p><p class="r-c"></p></div><button')}</div><div class="r-b"></div></section>`;
export function animarRueda(raiz, l) {
  const s = $('#rueda', raiz); if (!s) return; const aro = $('.aro', s), bs = $$('.aro button', s), b = $('.r-b', s); let espera = 0;
  const ancho = () => Math.max(84, Math.min(170, aro.clientWidth * .235)), mejor = l.reduce((a, x, i) => x.ps.length > l[a].ps.length ? i : a, 0);
  const d = dial(aro, l.length, { ancho, inicio: mejor, pintar: rel => { const R = Math.max(aro.clientWidth * 1.5, 640), g = ancho(), W = aro.clientWidth; bs.forEach((x, i) => { const r = rel(i), a = r * g / R, X = Math.sin(a) * R, fuera = Math.abs(X) > W / 2 + g; x.style.visibility = fuera ? 'hidden' : ''; if (fuera) return; const c = Math.max(0, 1 - Math.abs(r)); x.style.transform = `translate(-50%,0) translate(${X}px,${R * (1 - Math.cos(a)) + (1 - c) * 18}px) rotate(${a * 57}deg) scale(${.62 + c * .5})`; x.style.zIndex = c > .5 ? 2 : 1; }); },
    elegir: i => { const a = l[i]; s.style.setProperty('--t', tonoNota(a.n)); bs.forEach((x, k) => x.classList.toggle('en', k === i)); const im = $('img', bs[i]), g = new Image(); g.src = a.f; g.decode().then(() => { im.src = a.f; }).catch(() => {}); // la del medio, en su tamaño completo
      $('.r-n', s).textContent = a.n[0].toUpperCase() + a.n.slice(1); $('.r-c', s).textContent = a.ps.length === 1 ? 'La lleva 1 perfume' : `La llevan ${a.ps.length} perfumes`; clearTimeout(espera); b.classList.add('sale'); espera = setTimeout(() => { b.innerHTML = a.ps.map(frasco).join(''); b.scrollLeft = 0; b.classList.remove('sale'); llenar(b); }, 190); } });
  aro.onclick = e => { const x = e.target.closest('[data-ar]'); if (x) d.ir(+x.dataset.ar); };
  $$('[data-mov]', s).forEach(x => { x.onclick = () => d.mover(+x.dataset.mov); });
}

// ---------- pasarela de recién llegados ----------
export const vPasarela = ps => ps.length < 3 ? '' : `<section class="nuevos pasarela" id="pasarela"><h2>Recién llegados</h2><div class="pas" role="group" tabindex="0" aria-label="Recién llegados. Usá las flechas para pasar.">${ps.map((p, i) => `<button type="button" tabindex="-1" data-pa="${i}" aria-label="${esc(p.nombre)}">${mini(p, 'data-g')}</button>`).join('')}</div><div class="pas-d" aria-live="polite"></div></section>`;
export function animarPasarela(raiz, ps, detalle) {
  const s = $('#pasarela', raiz); if (!s) return; const caja = $('.pas', s), bs = $$('.pas button', s), dt = $('.pas-d', s), tonos = []; let en = 0;
  const color = () => { const [h, q] = hsl(tonos[en] || [246, 195, 210]); s.style.setProperty('--h', h); s.style.setProperty('--q', Math.max(.28, Math.min(.7, q)) * 100 + '%'); };
  bs.forEach((b, i) => b.addEventListener('tono', e => { tonos[i] = e.detail; if (i === en) color(); }));
  const ancho = () => Math.min(330, caja.clientWidth * .5);
  const d = dial(caja, ps.length, { ancho, pintar: rel => { const g = ancho(); bs.forEach((b, i) => { const r = rel(i), a = Math.abs(r); b.style.visibility = a > 2.6 ? 'hidden' : ''; if (a > 2.6) return; b.style.transform = `translateX(-50%) perspective(900px) translateX(${Math.sign(r) * (Math.min(a, 1) * g + Math.max(0, a - 1) * g * .62)}px) rotateY(${Math.max(-1, Math.min(1, r)) * -34}deg) scale(${1 - Math.min(a, 2.6) * .24})`; b.style.zIndex = 10 - Math.round(a * 3); b.style.opacity = 1 - Math.max(0, a - 1.5) * .9; }); },
    elegir: i => { en = i; const p = ps[i]; color(); dt.innerHTML = `<div class="pas-i"><h3>${esc(p.nombre)}</h3><p>${esc([datosDe(p)].join(''))}</p><p class="precio">${verPrecio(p)}</p></div>${flechas.replace('</button><button', `</button><div class="fila"><button class="btn" type="button" data-prod="${esc(p.id)}">${accion(p, 'Agregar')}</button><button class="btn claro" type="button" data-ver="${esc(p.id)}">Ver detalle</button></div><button`)}`; $$('[data-mov]', dt).forEach(x => { x.onclick = () => { const m = x.dataset.mov; d.mover(+m); setTimeout(() => $(`[data-mov="${m}"]`, dt)?.focus({ preventScroll: true }), 420); }; }); } });
  caja.onclick = e => { const x = e.target.closest('[data-pa]'); if (!x) return; if (+x.dataset.pa === en) { e.stopPropagation(); $(`[data-ver]`, dt)?.click(); } else d.ir(+x.dataset.pa); };
}

// ---------- ánimo: palabras grandes, un color para cada una ----------
export function vAnimos(ps, animo) {
  const hay = ANIMOS.filter(a => ps.some(p => p.siente === a));
  return `<div class="animo ${animo.toLowerCase()}"><div class="an-t"><h2>¿Cómo te querés sentir?</h2><div class="an-o">${hay.map(a => `<button type="button" data-animo="${a}" aria-pressed="${a === animo}">${a}</button>`).join('')}</div></div><div class="an-f">${ps.filter(p => p.siente === animo && p.foto).slice(0, 4).map(frasco).join('')}</div></div>`;
}

// ---------- packs ----------
export const vInvita = (t, s) => { const c = t.perso[s.id], ps = t.productos.filter(p => p.seccion === s.id && comprable(p) && p.foto && p.volumen).slice(0, Math.max(3, Math.min(5, c.min)));
  return `<section class="invita"><div class="inv-f">${ps.map((p, i) => mini(p, `style="--i:${i - (ps.length - 1) / 2}"`)).join('')}</div><div class="inv-t"><h2>Armá tu pack${c.descuento ? ` y pagá ${c.descuento}% menos` : ''}</h2><p>Elegí ${c.min === c.max ? c.min : `desde ${c.min}`} ${s.nombre.toLowerCase()}. El descuento se aplica solo.</p><button class="btn" type="button" data-perso="${s.id}">Empezar mi pack</button></div></section>`; };
