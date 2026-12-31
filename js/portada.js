// Portada: los perfumes marcados como estrella se presentan solos a medida que se baja.
import { $, $$, esc, gs, verPrecio, SECCIONES, visible, comprable, precioDe, accion } from './util.js';
import { separar, dibujo, notaChica } from './notas.js';
const verNota = n => { const f = notaChica(n); return f ? `<img src="${f}" alt="" decoding="async">` : dibujo(n); };
import { ella, genero } from './modo.js';
import { CONTORNO, CIUDADES } from './paraguay.js';
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = t => t * t * (3 - 2 * t), tramo = (v, a, b) => suave(lim((v - a) / (b - a))), mez = (a, b, t) => a + (b - a) * t;
// Escribe un estilo solo si cambió: es lo que mantiene fluido el recorrido.
const pon = (e, k, v) => { const m = e._p ||= {}; if (m[k] !== v) e.style[k] = m[k] = v; };
const INTRO = .75, CAP = 2.1; // pantallas que dura el principio y cada perfume
// Si el administrador marcó dos o más, van esos. Si no, se completa hasta cuatro con los que mejor se ven: recortados y con notas.
const puntos = p => (/gaultier divine/i.test(p.nombre) ? 8 : 0) + (p.corte >= 2 ? 4 : 0) + (p.seccion === 'disenador' ? 2 : 0) + (p.descripcion ? 1 : 0);
export const estrellas = t => {
  // de cada lado del interruptor van los suyos
  const otro = ella() ? 'Hombre' : 'Mujer', ps = t.productos.filter(p => p.foto && visible(p) && p.genero !== otro), si = ps.filter(p => p.estrella); if (si.length > 1) return si.slice(0, 4);
  return [...si, ...ps.filter(p => !si.includes(p) && p.volumen && (p.salida || p.corazon || p.fondo)).sort((a, b) => (b.genero === genero()) - (a.genero === genero()) || puntos(b) - puntos(a))].slice(0, 4);
};
const tipo = p => p.seccion === 'disenador' ? 'De diseñador' : 'Miniatura';
export const datosDe = p => [tipo(p), p.genero, p.ml && p.ml + ' ml'].filter(Boolean).join(', ');
const notasDe = p => [['Salida', 'lo primero que se siente', p.salida], ['Corazón', 'lo que queda al rato', p.corazon], ['Fondo', 'lo que dura en la piel', p.fondo]].map(([n, q, s]) => [n, q, separar(s)]).filter(x => x[2].length);
export function hsl([r, g, b]) { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [340, 0]; const h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d / (1 - Math.abs(2 * l - 1))]; }
// lugares donde flotan las notas: x, y (en % del escenario), profundidad, tamaño
const LUGAR = [[14, 24, .7, .8], [86, 20, 1.1, 1], [9, 52, 1.5, 1.25], [91, 50, .6, .75], [24, 8, .5, .6], [78, 66, 1.6, 1.2], [20, 72, .9, .8], [70, 6, .8, .7], [95, 80, 1.2, .9]];

const LUGAR_PC = [[31, 22, .7, .8], [90, 14, 1, 1], [6, 50, 1.4, 1.2], [68, 12, .6, .75], [50, 4, .5, .6], [90, 82, 1.5, 1.2], [29, 74, .9, .8], [12, 3, .8, .6], [68, 84, 1.1, .9]];
// renglones del nombre gigante: las palabras cortitas van con la siguiente
const renglones = n => n.split(' ').slice(0, 5).reduce((r, w) => { r.length && r.at(-1).length < 4 ? r[r.length - 1] += ' ' + w : r.push(w); return r; }, []).slice(0, 3);
export function crearHistoria(caja, ps, { caras, montar, alAgregar, alVer }) {
  const N = ps.length; caja.innerHTML = `<div class="escenario"><div class="cielo"></div>${ps.map((p, i) => `<div class="gigante" aria-hidden="true" data-i="${i}" data-z="${p.genero}">${renglones(p.nombre).map(w => `<b>${esc(w)}</b>`).join('')}</div>`).join('')}
  ${ps.map((p, i) => { const ns = notasDe(p).flatMap(x => x[2]); return `<div class="flotan" aria-hidden="true" data-i="${i}">${ns.length ? LUGAR.map((_, k) => `<i>${verNota(ns[k % ns.length])}</i>`).join('') : ''}</div>`; }).join('')}
  ${ps.map((p, i) => `<div class="botella" data-i="${i}"></div>`).join('')}
  ${ps.map((p, i) => `<article class="ficha-e" data-i="${i}"><div class="f1"><h2>${esc(p.nombre)}</h2><p>${esc(datosDe(p))}</p>${p.descripcion ? `<p>${esc(p.descripcion)}</p>` : ''}</div>
    <dl class="f2">${notasDe(p).map(([n, q, l]) => `<div><dt>${n} <small>${q}</small></dt><dd>${esc(l.join(', '))}</dd></div>`).join('')}</dl>
    <div class="f3"><p class="f3-n">${esc(p.nombre)}</p><p class="precio">${verPrecio(p)}</p><ul>${[p.siente && ['Para sentirte', p.siente.toLowerCase()], p.momento && ['Mejor momento', p.momento.toLowerCase()], p.dura && ['Dura', p.dura]].filter(Boolean).map(([a, b]) => `<li>${a}: <b>${esc(b)}</b></li>`).join('')}</ul><div class="fila"><button class="btn" type="button" data-ag="${i}">${accion(p, 'Agregar al carrito')}</button><button class="btn claro" type="button" data-de="${i}">Ver detalle</button></div></div></article>`).join('')}
  <div class="intro"></div><p class="baja" aria-hidden="true"><span>Bajá y conocelos</span></p>
  <nav class="puntos" aria-label="Perfumes de la portada">${ps.map((p, i) => `<button type="button" data-ir="${i}" aria-label="${esc(p.nombre)}"></button>`).join('')}</nav></div>`;
  const esc0 = $('.escenario', caja), bot = $$('.botella', caja), gig = $$('.gigante', caja), flo = $$('.flotan', caja).map(f => $$('i', f)), fic = $$('.ficha-e', caja), pun = $$('.puntos button', caja), cielo = $('.cielo', caja), intro = $('.intro', caja), baja = $('.baja', caja);
  const pose = ps.map(() => ({ x: 0, y: 0, s: .5, r: 0, o: 1 })), tonos = ps.map(() => [340, .5]); const gigB = gig.map(g => $$('b', g)), f2 = fic.map(f => $$('.f2>div', f)); const ancho = ps.map(() => .5); let alto = 0, altoCab = 0, W = 0, H = 0, arriba = 0, P = 0, ver = 0, cuadro = 0, viva = true, frentes = [];
  caja.style.setProperty('--n', INTRO + CAP * N + .9);
  ps.forEach((p, i) => caras(p).then(c => { if (!viva) return; frentes[i] = c.frente; tonos[i] = hsl(c.frente.tono); const puesta = montar(bot[i], { frente: c.frente, nombre: p.nombre, grande: true, fijo: true }); if (p.hd && p.hd !== p.foto) caras(p, true, false).then(g => puesta.cambiar({ frente: g.frente })).catch(() => {}); // entra la que ya está y enseguida la reemplaza la de alta definición
    const im = $('.cara img', bot[i]); im.decode().then(() => { ancho[i] = Math.min(.92, .82 * im.naturalWidth / im.naturalHeight); pedir(); }).catch(() => {}); const [h, s] = tonos[i]; fic[i].style.setProperty('--h', h); gig[i].style.color = `hsl(${h} ${lim(s, .3, .75) * 100}% 95%)`; bot[i].classList.add('esta'); pedir(); }).catch(e => console.warn('Portada:', e.message)));
  const medir = () => {
    W = esc0.clientWidth; H = esc0.clientHeight; altoCab = $('header').offsetHeight; arriba = caja.getBoundingClientRect().top + scrollY;
    const cel = W < 860; caja.classList.toggle('cel', cel); gig.forEach((g, i) => { const l = Math.max(...renglones(ps[i].nombre).map(w => w.length)), k = $$('b', g).length; g.style.fontSize = Math.min(W * 1.02 / (Math.max(l, 3) * .56), H * (cel ? .52 : .8) / k) + 'px'; });
    bot.forEach(b => { const a = cel ? Math.min(H * .5, W * 1.05) : Math.min(H * .84, W * .5); alto = a; b.style.width = b.style.height = a + 'px'; b.style.marginLeft = -a / 2 + 'px'; });
    pedir();
  };
  // Dónde va el frasco i cuando el recorrido está en la pantalla p
  const lugar = (i, p) => {
    const cel = W < 860, t = (p - INTRO - i * CAP) / CAP, k = i - (N - 1) / 2;
    const fila = cel ? { x: W * (.5 + k * (N > 3 ? .235 : .27)), y: H * .4 - alto + Math.abs(k) * -6, s: N > 3 ? .41 : .62, r: k * 4 } : { x: W * (.72 + k * (N > 3 ? .133 : .17)), y: H * .86 - alto, s: N > 3 ? .43 : .64, r: k * 4 };
    // un frasco muy ancho se achica lo justo para no salirse ni tapar al de al lado
    const m2 = ancho[i] * alto / 2, paso = Math.abs(cel ? (N > 3 ? .235 : .27) : (N > 3 ? .133 : .17)) * W; fila.s = Math.min(fila.s, paso * 1.12 / (m2 * 2)); fila.x = Math.min(fila.x, W * .97 - m2 * fila.s * 1.12); if (cel) fila.x = Math.max(fila.x, W * .02 + m2 * fila.s);
    const a = cel ? { x: W / 2, y: H * .56 - alto, s: 1, r: 0 } : { x: W * .5, y: H * .93 - alto, s: 1, r: 0 }, b = { ...a, s: cel ? .8 : .84, y: a.y - (cel ? H * .03 : H * .05), r: -7 }, c = cel ? { ...a, s: .96, r: 5 } : { x: W * .36, y: a.y, s: 1.04, r: 5 };
    const sale = { x: W * -.25, y: a.y - H * .5, s: .8, r: -34 }, espera = { x: W * 1.3, y: a.y + H * .1, s: .8, r: 30 };
    const m = (u, v, q) => ({ x: mez(u.x, v.x, q), y: mez(u.y, v.y, q), s: mez(u.s, v.s, q), r: mez(u.r, v.r, q) });
    const guarda = i ? m(fila, espera, tramo(p, .12 + i * .05, INTRO * .95)) : fila;
    let z = m(guarda, a, tramo(t, i ? -.1 : -.26, .06)); z = m(z, b, tramo(t, .3, .4)); z = m(z, c, tramo(t, .66, .76)); if (i < N - 1) z = m(z, sale, tramo(t, .92, 1.08)); return z;
  };
  function pintar() {
    cuadro = 0; if (!viva || !W) return; const meta = lim((scrollY - arriba + cab()) / H, 0, 99); P += (meta - P) * (quieto ? 1 : .16); if (Math.abs(meta - P) < .0006) P = meta;
    const q = P - INTRO, cual = lim(Math.floor((q + CAP * .06) / CAP), 0, N - 1), t = (q - cual * CAP) / CAP, dentro = q > -CAP * .06, ahora = performance.now() / 1000; ver = cual;
    bot.forEach((b, i) => { const z = lugar(i, P); b.style.transform = `translate3d(${z.x}px,${z.y}px,0) rotate(${z.r}deg) scale(${z.s})`; pon(b, 'zIndex', i === cual ? 4 : 3); pon(b, 'visibility', z.x > W * 1.28 || z.x < W * -.22 ? 'hidden' : ''); b.classList.toggle('suelta', !dentro); });
    gig.forEach((g, i) => { const u = (q - i * CAP) / CAP, o = tramo(u, -.12, .04) * (1 - tramo(u, .3, .38)); pon(g, 'opacity', o); pon(g, 'visibility', o ? '' : 'hidden'); if (o) gigB[i].forEach((x, k) => { x.style.transform = `translateX(${(k % 2 ? 1 : -1) * (.12 - u) * W * .55}px)`; }); });
    flo.forEach((f, i) => { const u = (q - i * CAP) / CAP, v = u > .22 && u < .84; f.forEach((el, k) => { pon(el, 'visibility', v ? '' : 'hidden'); if (!v) return; const [x, y, z, s] = (W < 860 ? LUGAR : LUGAR_PC)[k], e = tramo(u, .27 + k * .008, .38 + k * .008) * (1 - tramo(u, .7, .8)), cel = W < 860; el.style.transform = `translate3d(${mez(50, x, e) / 100 * W}px,${(y * (cel ? .56 : .92) / 100 + (.5 - u) * z * .55) * H + Math.sin(ahora * .9 + k * 2) * 7}px,0) translate(-50%,-50%) rotate(${Math.sin(ahora * .5 + k) * 14 + u * 120 * (k % 2 ? 1 : -1)}deg) scale(${e * s})`; }); });
    fic.forEach((f, i) => { const u = i === cual && dentro ? t : -1, fase = u < -.02 ? 0 : u < .29 ? 1 : u < .66 ? (f2[i].length ? 2 : 3) : i === N - 1 || u < .95 ? 3 : 0; if (f.dataset.f !== '' + fase) { f.dataset.f = fase; f.inert = fase !== 3; } f2[i].forEach((d, k) => d.classList.toggle('si', u > .34 + k * .085)); });
    const fuera = tramo(P, .1, INTRO * .6); pon(intro, 'opacity', 1 - fuera); pon(intro, 'transform', `translateY(${-fuera * H * .16}px)`); if (intro.inert !== fuera > .6) intro.inert = fuera > .6; pon(intro, 'visibility', fuera > .98 ? 'hidden' : ''); baja.classList.toggle('no', P > .06);
    const [h, s] = dentro ? tonos[cual] : [340, .72]; if (ella()) pon(cielo, 'backgroundColor', `hsl(${h} ${lim(s, .3, .7) * 100}% ${dentro ? 79 : 66}%)`);
    const z = dentro && !ella() ? ps[cual].genero : ''; if (!ella() && esc0.dataset.z !== z) { esc0.dataset.z = z; cielo.style.backgroundColor = { Mujer: '#f3b4c8', Hombre: '#1b3767', Unisex: '#4a78c0' }[z] || '#2b5296'; } pun.forEach((b, i) => { const si = '' + (dentro && i === cual); if (b.getAttribute('aria-current') !== si) b.setAttribute('aria-current', si); }); caja.classList.toggle('dentro', dentro); document.body.classList.toggle('en-intro', P < INTRO * .7); document.body.classList.toggle('en-historia', dentro && P < INTRO + CAP * N - .1);
    if (P !== meta || dentro && t > .2 && t < .86 && !quieto) pedir();
  }
  const cab = () => altoCab, pedir = () => { if (!cuadro && viva && caja.offsetParent !== null) { const b = caja.getBoundingClientRect(); if (b.bottom > -200 && b.top < innerHeight) cuadro = requestAnimationFrame(pintar); } };
  const ir = i => scrollTo({ top: arriba - cab() + H * (INTRO + i * CAP + CAP * .12), behavior: 'smooth' });
  caja.onclick = e => { const b = e.target.closest('button,.botella'), d = b?.dataset; if (!b) return; if (d.ir) ir(+d.ir); else if (d.ag) { const im = $('.cara.del>img', bot[d.ag]); alAgregar(ps[d.ag], im && { src: im.src, r: im.getBoundingClientRect() }); } else if (d.de) alVer(ps[d.de]); else if (b.classList.contains('suelta')) ir(+d.i); };
  const ro = new ResizeObserver(medir); ro.observe(esc0); addEventListener('scroll', pedir, { passive: true }); medir();
  // Rectángulo que ocupan los frascos al principio, de la tapa al reflejo
  const zona = () => ps.reduce((z, _, i) => { const q = lugar(i, 0), y = q.y + alto * .86, m = alto * .4 * q.s; return { x0: Math.min(z.x0, q.x - m), x1: Math.max(z.x1, q.x + m), y0: Math.min(z.y0, y - alto * .86 * q.s), y1: Math.max(z.y1, y + alto * .1 * q.s) }; }, { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 });
  return { intro, medir, zona, destruir() { viva = false; document.body.classList.remove('en-intro', 'en-historia'); ro.disconnect(); removeEventListener('scroll', pedir); caja.innerHTML = ''; } };
}

// ---------- el pack se arma, el pedido viaja ----------
const mapa = () => { const X = a => (a + 62.7) * 60, Y = b => (-19.2 - b) * 66, pos = Object.fromEntries(CIUDADES.map(([n, a, b]) => [n, [X(b), Y(a)]])), A = pos['Asunción'], van = CIUDADES.filter(c => c[0] !== 'Asunción').slice(0, 6);
  return `<svg viewBox="-10 -6 530 590" role="img" aria-label="Mapa del Paraguay con envíos desde Asunción a otras ciudades"><path class="borde" pathLength="1" d="M${CONTORNO.map(([a, b]) => X(b).toFixed(1) + ' ' + Y(a).toFixed(1)).join('L')}Z"/>${van.map(([n]) => { const [x, y] = pos[n], mx = (A[0] + x) / 2 + (y - A[1]) * .22, my = (A[1] + y) / 2 - Math.abs(x - A[0]) * .22 - 14; return `<path class="ruta" pathLength="1" d="M${A}Q${mx} ${my} ${x} ${y}"/><circle class="llega" cx="${x}" cy="${y}" r="6"/>`; }).join('')}<circle class="sale" cx="${A[0]}" cy="${A[1]}" r="10"/></svg>`; };
export const vPedido = (titulo = 'Del frasco a tu puerta', porWa = false) => `<section class="viaja" id="viaja"><div class="viaja-m">${mapa()}</div><div><h2>${titulo}</h2><ol><li><b>Elegís</b><p>Sumás perfumes sueltos, un pack o armás el tuyo.</p></li>${porWa ? '<li><b>Consultás</b><p>Nos mandás tu lista por WhatsApp desde el carrito.</p></li><li><b>Confirmamos</b><p>Te decimos si está disponible y cómo pagarlo.</p></li>' : '<li><b>Transferís</b><p>Pagás por transferencia y subís el comprobante en la página.</p></li><li><b>Lo preparamos</b><p>Te damos un código para seguir el pedido y ver las novedades.</p></li>'}<li><b>Lo recibís</b><p>En tu ubicación o por transportadora, en todo el Paraguay.</p></li></ol></div></section>`;
export const vPreguntas = (wa, porWa = false) => `<section class="dudas d2"><div><h2>Preguntas frecuentes</h2>${wa ? `<p>¿Te quedó otra duda? Te respondemos en persona.</p><a class="btn" href="${esc(wa)}" target="_blank" rel="noopener">Escribinos por WhatsApp</a>` : ''}</div><div>${[['¿Cómo elijo sin olerlo antes?', 'Cada perfume muestra sus notas, para qué momento va y cómo te hace sentir. En “Mi ideal” respondés tres preguntas y te decimos cuáles van con vos. Si seguís con dudas, escribinos.'], ...(porWa ? [['¿Cómo compro?', 'Agregás los perfumes al carrito y tocás “Consultar por WhatsApp”. Te confirmamos si están disponibles y cómo pagarlos.'], ['¿Llegan a mi ciudad?', 'Enviamos solo dentro del Paraguay. Contanos tu ciudad por WhatsApp y coordinamos la entrega.']] : [['¿Cómo pago?', 'Por transferencia bancaria. Antes de terminar la compra subís la foto del comprobante y nos avisás por WhatsApp.'], ['¿Cómo sé en qué está mi pedido?', 'Al comprar te damos un código. Escribilo en Mi pedido y vas a ver en qué paso está y las notas que te dejamos.'], ['¿Llegan a mi ciudad?', 'Enviamos solo dentro del Paraguay. Podés marcar tu ubicación en el mapa o elegir una transportadora.']])].map(([a, b]) => `<details><summary>${a}</summary><p>${b}</p></details>`).join('')}</div></section>`;
export const vArmado = (pk, ps, total) => `<section class="armado" id="armado" style="--k:${ps.length}"><div class="armado-e"><div class="armado-t"><h2>${esc(pk.nombre)}</h2><p>${ps.map(p => esc(p.nombre)).join(', ')}</p></div><div class="junta">${ps.map(() => '<img alt="">').join('')}</div><div class="armado-p"><p class="precio">${gs(pk.precio)}</p>${total > pk.precio ? `<p>Por separado <s>${gs(total)}</s>. Ahorrás ${gs(total - pk.precio)}.</p>` : ''}<button class="btn" type="button" data-pack="${esc(pk.id)}">Agregar el pack</button></div></div></section>`;
export function animarResto(raiz, ps, caras) {
  const ar = $('#armado', raiz), vi = $('#viaja', raiz), im = ar ? $$('.junta img', ar) : []; let c = 0;
  ps.forEach((p, i) => caras(p, true).then(x => { if (im[i]) im[i].src = x.frente.url; }).catch(() => {}));
  const paso = () => {
    c = 0; if (!raiz.isConnected) return; const h = innerHeight;
    if (ar) { const b = ar.getBoundingClientRect(), t = quieto ? 1 : lim((h * .75 - b.top) / (b.height - h * .35)); im.forEach((x, i) => { const k = i - (im.length - 1) / 2, e = 1 - tramo(t, .02 + i * .07, .5 + i * .07); x.style.transform = `translate(${k * 58 + (k < 0 ? -1 : k > 0 ? 1 : 0) * e * innerWidth * .8}%,${(k ? 0 : e * 130)}%) rotate(${k * 6 + e * (k <= 0 ? -50 : 50)}deg)`; }); ar.classList.toggle('listo', t > .62); }
    if (vi) { const b = vi.getBoundingClientRect(), t = quieto ? 1 : lim((h * .82 - b.top) / (b.height * .95)); vi.style.setProperty('--t', t); $$('li', vi).forEach((l, i) => l.classList.toggle('si', t > .16 + i * .2)); }
  };
  const pedir = () => { if (!raiz.isConnected || !ar?.isConnected && !vi?.isConnected) return removeEventListener('scroll', pedir); c ||= requestAnimationFrame(paso); }; addEventListener('scroll', pedir, { passive: true }); paso();
}
