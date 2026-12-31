// Foto viva: la foto real del perfume, recortada y sin deformarla, en un escenario que responde al dedo.
// Nada se reconstruye: se inclina, brilla, se refleja, se acerca y rocía, pero siempre es la foto.
import { hacer } from './taller.js';
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, tactil = matchMedia('(hover: none)').matches;
const resorte = (o, k, meta, dt, dureza, freno) => { const v = k + 'V'; o[v] = (o[v] || 0) + ((meta - o[k]) * dureza - (o[v] || 0) * freno) * dt; o[k] += o[v] * dt; };
const limite = (v, a, b) => Math.max(a, Math.min(b, v));

// Une foto y silueta en una imagen transparente, ajustada al perfume. Devuelve { url, tono, corte }.
export async function recorte(src, sil, lado = 1600) { const { blob, tono, corte } = await hacer(src, sil, { lado, grande: true }); return { url: URL.createObjectURL(blob), tono, corte }; } // sil: 'alfa' si la imagen ya es transparente

const vivas = new Set(); let cuadro = 0, antes = 0;
const pedir = () => { if (!cuadro && !document.hidden) cuadro = requestAnimationFrame(dibujar); };
function dibujar(t) {
  cuadro = 0; const dt = Math.min(.04, (t - antes) / 1000 || .016); antes = t; let hay = false;
  const van = []; for (const v of vivas) { if (!v.caja.isConnected) { v.destruir(); continue; } if (v.seVe) { v.medir(); van.push(v); } }
  for (const v of van) hay = v.paso(t, dt) || hay; // primero se mide todo y después se mueve: así no se traba
  if (hay && !quieto) pedir(); // con todo quieto no se dibuja nada
}
document.addEventListener('visibilitychange', pedir); addEventListener('scroll', () => { if (vivas.size) pedir(); }, { passive: true });
const ver = new IntersectionObserver(es => es.forEach(e => { const v = [...vivas].find(q => q.caja === e.target); if (v) { v.seVe = e.isIntersecting; if (v.seVe && !v.entro) v.entrar(); pedir(); } }), { rootMargin: '-6% 0px' });

// caras: { frente, atras } hechas con recorte(). grande: detalle, con acercar y rociar.
export function montar(caja, { frente, atras, nombre = '', grande = false, fijo = false }) {
  const claro = q => frente.tono.map(c => Math.round(255 - (255 - c) * q)).join(), el = document.createElement('div');
  el.className = 'viva-f' + (frente.corte ? '' : ' entera') + (grande ? ' grande' : ''); el.style.setProperty('--a', `rgb(${claro(.1)})`); el.style.setProperty('--b', `rgb(${claro(.3)})`); el.style.setProperty('--c', `rgb(${claro(.46)})`); el.style.setProperty('--s', `rgb(${frente.tono.map(c => Math.round(c * .4)).join()})`);
  const cara = (f, k) => `<div class="cara ${k}" style="--m:url('${f.url}')"><img src="${f.url}" draggable="false"><i></i>${f.corte ? `<img class="reflejo" src="${f.url}" alt="" draggable="false">` : ''}</div>`;
  el.innerHTML = `<div class="zona"><b class="disco"></b><b class="sombra"></b><div class="pz">${cara(frente, 'del')}${atras ? cara(atras, 'det') : ''}</div></div><canvas aria-hidden="true"></canvas>`;
  const [im, im2] = el.querySelectorAll('.cara>img:first-child'); im.alt = nombre; if (im2) im2.alt = nombre + ', de atrás'; caja.append(el);
  const luces = el.querySelectorAll('.cara>i'), zona = el.querySelector('.zona'), pz = el.querySelector('.pz'), disco = el.querySelector('.disco'), sombra = el.querySelector('.sombra'), cv = el.querySelector('canvas'), cx = cv.getContext('2d');
  const s = { rx: 0, ry: 0, y: 0, z: 1, px: 0, py: 0, vuelta: 0 }, meta = { rx: 0, ry: 0, z: 1, px: 0, py: 0, vuelta: 0 }, fase = Math.random() * 6, dedos = new Map(); let gotas = [], sobre = false, movio = 0, dist = 0, b = null, alto = 0;
  const tope = () => { const w = el.clientWidth * (meta.z - 1) / 2, h = el.clientHeight * (meta.z - 1) / 2; meta.px = limite(meta.px, -w, w); meta.py = limite(meta.py, -h, h); el.classList.toggle('cerca', meta.z > 1.02); };
  const v = {
    caja, seVe: false, entro: false,
    entrar() { v.entro = true; if (!quieto) { s.y = -el.clientHeight * .5; s.ry = -26; el.classList.add('puesta'); } else { el.classList.add('puesta'); pedir(); } },
    medir() { alto = el.clientHeight; b = grande ? null : caja.getBoundingClientRect(); },
    paso(t, dt) {
      const solo = quieto || sobre || dedos.size ? 0 : 1, baja = b && solo ? limite((b.top + b.height / 2) / innerHeight - .5, -.5, .5) : 0; // en la vitrina también se mueven al bajar
      for (let i = 0; i < 2; i++) { const h = dt / 2; resorte(s, 'ry', meta.ry + solo * ((grande ? Math.sin(t / 1500 + fase) * 7 : 0) + baja * 22), h, 60, 7); resorte(s, 'rx', meta.rx, h, 60, 8); resorte(s, 'y', 0, h, 95, 8); resorte(s, 'vuelta', meta.vuelta, h, 42, 8.5); for (const k of ['z', 'px', 'py']) resorte(s, k, meta[k], h, 120, 20); }
      if (quieto) Object.assign(s, meta, { y: 0 });
      const alza = Math.min(0, s.y), l = Math.abs(alza) / (alto || 1);
      zona.style.transform = `translate(${s.px}px,${s.py}px) scale(${s.z})`;
      pz.style.transform = `perspective(900px) translateY(${alza}px) rotateX(${s.rx}deg) rotateY(${s.ry + s.vuelta}deg)`;
      disco.style.transform = `translate(calc(-50% + ${-s.ry * .7}px),${s.rx * .5}px)`; sombra.style.transform = `translateX(calc(-50% + ${-s.ry * .9}px)) scale(${1 + l * .5},1)`; sombra.style.opacity = limite(1 - l * 2.2, .1, 1);
      if (!tactil || dedos.size) for (const i of luces) i.style.backgroundPosition = 50 - s.ry * 2.6 + '% 0'; if (gotas.length) nube(dt);
      return grande || gotas.length > 0 || Math.abs(s.ry - meta.ry - solo * baja * 22) + Math.abs(s.rx - meta.rx) + Math.abs(s.y) + Math.abs(s.ryV || 0) + Math.abs(s.rxV || 0) + Math.abs(s.yV || 0) > .15;
    },
    acercar(k) { meta.z = limite(meta.z * k, 1, 4); if (meta.z < 1.05) { meta.z = 1; meta.px = meta.py = 0; } tope(); pedir(); },
    // pasa a una versión más nítida de la misma foto, sin reiniciar el movimiento
    async cambiar(c) {
      await Promise.all([c.frente, c.atras].filter(Boolean).map(async f => { const i = new Image(); i.src = f.url; await i.decode(); })); if (!vivas.has(v)) return;
      for (const [f, k] of [[c.frente, '.del'], [c.atras, '.det']]) { const q = f && el.querySelector(k); if (!q) continue; q.style.setProperty('--m', `url('${f.url}')`); q.querySelectorAll('img').forEach(i => { i.src = f.url; }); }
    },
    girar() { meta.vuelta = meta.vuelta ? 0 : 180; meta.z = 1; meta.px = meta.py = 0; tope(); pedir(); return !!meta.vuelta; },
    rociar() {
      if (quieto || !frente.corte) return; const b = im.getBoundingClientRect(), c = el.getBoundingClientRect(), an = Math.min(b.width, b.height * im.naturalWidth / im.naturalHeight), al = Math.min(b.height, b.width * im.naturalHeight / im.naturalWidth), x = b.left - c.left + b.width / 2, y = b.bottom - c.top - al * .95; s.rxV = (s.rxV || 0) - 60;
      for (let i = 0; i < 110; i++) { const a = -.45 + (Math.random() - .5) * .75, f = 90 + Math.random() * 330; gotas.push({ x: x + an * .05, y, vx: Math.cos(a) * f, vy: Math.sin(a) * f, r: 1 + Math.random() * 3.4, v: .9 + Math.random() * .8, e: -Math.random() * .16 }); }
      gotas = gotas.slice(-330); pedir();
    },
    destruir() { vivas.delete(v); ver.unobserve(caja); el.remove(); },
  };
  function nube(dt) {
    const d = Math.min(devicePixelRatio, 2), w = el.clientWidth, h = el.clientHeight; if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, w, h); cx.fillStyle = '#fff';
    gotas = gotas.filter(g => { g.e += dt; if (g.e < 0) return true; if (g.e > g.v) return false; const q = Math.exp(-dt * 2.6); g.vx *= q; g.vy = g.vy * q + 26 * dt; g.x += g.vx * dt; g.y += g.vy * dt; cx.globalAlpha = .85 * (1 - g.e / g.v); cx.beginPath(); cx.arc(g.x, g.y, g.r * (1 + g.e), 0, 7); cx.fill(); return true; }); cx.globalAlpha = 1;
  }
  const inclina = e => { const b = el.getBoundingClientRect(); meta.ry = limite((e.clientX - b.left) / b.width - .5, -.5, .5) * 44; meta.rx = limite(.5 - (e.clientY - b.top) / b.height, -.5, .5) * 16; pedir(); };
  const soltar = e => { dedos.delete(e.pointerId); dist = 0; if (!dedos.size && (e.pointerType !== 'mouse' || e.type !== 'pointerup')) { sobre = false; meta.rx = meta.ry = 0; } pedir(); };
  el.addEventListener('pointerdown', e => { if (!dedos.size) movio = 0; dedos.set(e.pointerId, e); });
  el.addEventListener('pointermove', e => {
    const a = dedos.get(e.pointerId); if (!a) { if (e.pointerType === 'mouse' && meta.z <= 1.02) { sobre = true; inclina(e); } return; }
    const dx = e.clientX - a.clientX, dy = e.clientY - a.clientY; movio += Math.abs(dx) + Math.abs(dy); dedos.set(e.pointerId, e); if (movio > 8 && !el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
    if (grande && !fijo && dedos.size === 2) { const [p, q] = [...dedos.values()], n = Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY); if (dist) v.acercar(n / dist); dist = n; movio = 99; }
    else if (meta.z > 1.02) { meta.px += dx; meta.py += dy; tope(); pedir(); } else inclina(e);
  });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, e => { if (n === 'pointerleave' && dedos.has(e.pointerId)) return; soltar(e); });
  el.addEventListener('click', e => { if (movio > 8) { e.stopPropagation(); e.preventDefault(); } else if (grande) v.rociar(); }, true); // mover no abre el detalle
  if (grande && !fijo) { el.addEventListener('wheel', e => { e.preventDefault(); v.acercar(Math.exp(-e.deltaY * .0018)); }, { passive: false }); el.addEventListener('dblclick', () => v.acercar(meta.z > 1.02 ? .01 : 2.2)); }
  vivas.add(v); ver.observe(caja); return v;
}

// Al agregar, el perfume vuela hasta el carrito.
export function volar(img, destino) {
  if (quieto) return; const a = img.r, b = destino.getBoundingClientRect(); if (!a.width) return;
  const c = document.createElement('img'); c.src = img.src; c.alt = ''; c.className = 'vuela'; Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' }); document.body.append(c);
  const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2, k = 34 / a.height;
  c.animate([{ transform: 'none' }, { transform: `translate(${x * .35}px,${y * .55 - 70}px) scale(${.55 + k * .4}) rotate(-10deg)`, offset: .5 }, { transform: `translate(${x}px,${y}px) scale(${k}) rotate(14deg)`, opacity: .5 }], { duration: 720, easing: 'cubic-bezier(.45,.05,.4,1)' }).finished.catch(() => {}).then(() => c.remove());
}
