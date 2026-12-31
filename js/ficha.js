// Ficha del perfume: carrusel con la foto real, el frasco entre sus ingredientes y cada nota por separado.
import { $, $$, esc, gs, visible, verPrecio, comprable, precioDe, accion } from './util.js';
import { vParecidos } from './marca.js';
import { slug } from './marcas.js';
import { separar, dibujo, fotoNota, tonoNota, esLiviana, creditoNota } from './notas.js';
const PARTES = [['Salida', 'lo primero que se siente', 'salida'], ['Corazón', 'lo que queda al rato', 'corazon'], ['Fondo', 'lo que dura en la piel', 'fondo']];
const notasDe = p => PARTES.map(([n, q, k]) => [n, q, separar(p[k])]).filter(x => x[2].length);
const flecha = (d, t, k) => `<button type="button" class="ir ${k}" data-ir="${d}" aria-label="${t}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
const ver = (n, k = '') => { const f = fotoNota(n); return f ? `<img class="${k}" src="${f}" alt="" loading="lazy" decoding="async" draggable="false">` : `<span class="${k} dib">${dibujo(n)}</span>`; };
const pliegue = (t, dentro, abierto) => `<details ${abierto ? 'open' : ''}><summary>${t}</summary><div>${dentro}</div></details>`;

const FONDO = '<i class="luz"></i><i class="haz"></i><i class="piso"></i>';
// Lugares alrededor del frasco: [x, y, ancho, capa]. Lo que pesa va apoyado adelante; flores y hojas, atrás y arriba.
const ABAJO = [[18, 9, 35, 4], [82, 8, 35, 4], [37, 3, 21, 5], [64, 3, 21, 5], [9, 27, 24, 3], [91, 27, 24, 3], [50, 1, 15, 6]];
const ARRIBA = [[20, 37, 31, 1], [80, 38, 31, 1], [15, 62, 25, 1], [85, 63, 25, 1], [35, 76, 20, 0], [66, 77, 20, 0], [50, 82, 16, 0]];
function ubicar(notas) {
  const n = notas.length, na = Math.min(ABAJO.length, Math.max(Math.ceil(n / 2), n - ARRIBA.length)), orden = notas.map((x, i) => [i, esLiviana(x) ? 1 : 0]).sort((a, b) => a[1] - b[1] || a[0] - b[0]), r = [];
  orden.forEach(([i], j) => { r[i] = j < na ? ABAJO[j] : ARRIBA[(j - na) % ARRIBA.length]; });
  return r;
}

// Así cambia en tu piel: se arrastra el tiempo y las notas aparecen, crecen y se van.
const MOMENTOS_P = [['Recién puesto', 'Lo primero que se siente'], ['Al rato', 'Aparece el corazón'], ['Horas después', 'Lo que queda en la piel']];
const vPiel = ns => ns.length < 2 ? '' : `<section class="piel"><h3>Así cambia en tu piel</h3><div class="piel-e">${ns.flatMap(([n, , l]) => l.slice(0, 3).map((x, i, a) => `<figure data-e="${['Salida', 'Corazón', 'Fondo'].indexOf(n)}" data-t="${tonoNota(x)}" style="--x:${a.length === 1 ? 50 : 50 + (i - (a.length - 1) / 2) * 31}%">${ver(x)}<figcaption>${esc(x)}</figcaption></figure>`)).join('')}</div><p aria-live="polite"><b></b><span></span></p><input type="range" min="0" max="100" value="0" aria-label="Tiempo desde que te lo ponés"><small>Es una guía: en cada piel cambia un poco.</small></section>`;
function activarPiel(d) {
  const s = $('.piel', d); if (!s) return; const r = $('input', s), fs = $$('figure', s), hay = [...new Set(fs.map(f => +f.dataset.e))]; let auto = 0;
  const pintar = () => { const t = r.value / 100 * (hay.length - 1), k = hay[Math.round(t)]; let R = 0, G = 0, B = 0, q = 0;
    fs.forEach(f => { const e = hay.indexOf(+f.dataset.e) - t, v = Math.max(0, 1 - Math.abs(e) * 1.8); f.style.setProperty('--v', v); f.style.setProperty('--e', e); const c = f.dataset.t.split(','); R += c[0] * v; G += c[1] * v; B += c[2] * v; q += v; });
    if (q) s.style.setProperty('--t', [R, G, B].map(x => Math.round(x / q)).join()); $('p b', s).textContent = MOMENTOS_P[k][0]; $('p span', s).textContent = MOMENTOS_P[k][1]; r.style.setProperty('--p', r.value + '%'); };
  r.oninput = () => { cancelAnimationFrame(auto); auto = -1; pintar(); }; pintar();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // la primera vez se mueve sola, para que se entienda
  const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); const t0 = performance.now(), paso = t => { if (auto === -1 || !s.isConnected) return; const u = Math.min(1, (t - t0 - 500) / 4200); if (u > 0) { r.value = 100 * (u * u * (3 - 2 * u)); pintar(); } if (u < 1) auto = requestAnimationFrame(paso); }; auto = requestAnimationFrame(paso); }, { threshold: .6 }); io.observe(s);
}
export function htmlFicha(p, t, foto, porWa) {
  const ns = notasDe(p), vistas = new Map();
  // una lámina por ingrediente; si dos notas comparten foto, van juntas
  for (const [parte, , l] of ns) for (const n of l) { const k = fotoNota(n) || dibujo(n).replace(/n\d+/g, ''), v = vistas.get(k); if (!v) vistas.set(k, { n, parte, nombres: [n] }); else if (!v.nombres.some(x => x.toLowerCase() === n.toLowerCase())) v.nombres.push(n); }
  const todas = [...vistas.values()], lugares = ubicar(todas.map(x => x.n));
  const iguales = t.productos.filter(q => q.seccion === p.seccion && q.nombre === p.nombre && q.ml && visible(q)).sort((a, b) => a.ml - b.ml);
  const laminas = [`<figure class="lam uno"><div class="giro">${foto}</div></figure>`,
    ...(todas.length ? [`<figure class="lam escena" aria-label="${esc(p.nombre)} con ${esc(todas.flatMap(x => x.nombres).join(', '))}">${FONDO}${todas.map((x, i) => { const [X, Y, W, Z] = lugares[i]; return `<div class="ing${Z < 2 ? ' lejos' : ''}" style="--x:${X}%;--y:${Y}%;--w:${W}cqw;--z:${Z};--d:${(i % 5) * 70}ms;--de:${X < 50 ? -40 : 40}%">${ver(x.n)}</div>`; }).join('')}<div class="frasco"></div></figure>`] : []),
    ...todas.map(({ n, parte, nombres }) => { const f = fotoNota(n), eco = f ? `<img class="eco a" src="${f}" alt="" loading="lazy" draggable="false"><img class="eco b" src="${f}" alt="" loading="lazy" draggable="false">` : ''; return `<figure class="lam sola" style="--t:${tonoNota(n)}">${FONDO}${eco}<div class="pieza">${ver(n)}${f ? ver(n, 'refl') : ''}</div><figcaption>${esc(nombres.join(' y '))}<small>${parte}</small></figcaption></figure>`; })];
  const cred = ns.flatMap(x => x[2]).map(n => [n, creditoNota(n)]).filter(x => x[1]).map(([n, c]) => { const t = `${n}: ${[c.titulo, c.autor].filter(Boolean).join(', de ')}`; return `${/^https:\/\//.test(c.url) ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t)}${c.lic ? `, ${/^https:\/\//.test(c.licUrl) ? `<a href="${esc(c.licUrl)}" target="_blank" rel="noopener">${esc(c.lic)}</a>` : esc(c.lic)}` : ''}, con el fondo recortado.`; });
  return `<div class="ficha2"><div class="carril-f"><div class="lams" tabindex="0" aria-label="Fotos de ${esc(p.nombre)}">${laminas.join('')}</div>${laminas.length > 1 ? flecha(-1, 'Foto anterior', 'izq') + flecha(1, 'Foto siguiente', 'der') + `<div class="pts-f" aria-hidden="true">${laminas.map((_, i) => `<i ${i ? '' : 'class="si"'}></i>`).join('')}</div>` : ''}</div>
  <div class="datos-f">${p.marca ? `<a class="marca-f" href="#marca-${slug(p.marca)}">${esc(p.marca)}</a>` : ''}<h2>${esc(p.nombre)}</h2><p class="sub">${esc([p.seccion === 'disenador' ? 'De diseñador' : 'Miniatura', p.genero].filter(Boolean).join(', '))}</p>
  ${p.familia ? `<p class="familia">${esc(p.familia)}</p>` : ''}
  ${iguales.length > 1 ? `<div class="mls" role="group" aria-label="Tamaño">${iguales.map(q => `<button type="button" data-ml="${esc(q.id)}" aria-pressed="${q.id === p.id}">${q.ml} ml</button>`).join('')}</div>` : p.ml ? `<div class="mls"><b>${p.ml} ml</b></div>` : ''}
  <button class="btn compra" type="button">${p.precio > 0 ? `<span>Agregar al carrito</span><b>${verPrecio(p)}</b>` : '<span>Consultar precio por WhatsApp</span>'}</button>
  <button class="comparte" type="button" data-comparte><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 15V4M8 7.500L12 3.500l4 4M5 12v8h14v-8"/></svg>Compartir este perfume</button>
  ${vPiel(ns)}
  ${/^https:\/\/world\.openbeautyfacts\.org\/product\/\d+$/.test(p.fuente || '') ? `<p class="nota">Foto: <a href="${p.fuente}" target="_blank" rel="noopener">Open Beauty Facts</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.es" target="_blank" rel="noopener">CC BY-SA</a>, con el fondo recortado.</p>` : ''}
  <div class="pliegues">${p.descripcion ? pliegue('Descripción', `<p style="white-space:pre-line">${esc(p.descripcion)}</p>`, true) : ''}
  ${ns.length ? pliegue('Notas', `<p>Ingredientes que evoca el aroma.</p>${ns.map(([n, q, l]) => `<h3>${n} <small>${q}</small></h3><ul class="notas-f">${l.map(x => `<li><span>${ver(x)}</span>${esc(x)}</li>`).join('')}</ul>`).join('')}<p class="nota"><a href="img/notas/creditos.html" target="_blank" rel="noopener">Autores de las fotos de ingredientes</a></p>${cred.map(x => `<p class="nota">${x}</p>`).join('')}`, !p.descripcion) : ''}
  ${p.dura || p.siente || p.momento ? pliegue('Cuándo usarlo', `<dl>${[['Para sentirse', p.siente], ['Mejor momento', p.momento], ['Cuánto dura', p.dura]].filter(x => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`) : ''}
  ${pliegue('Envío y pago', `<p>Enviamos dentro de Paraguay. ${porWa ? 'Consultanos por WhatsApp y te confirmamos si está disponible y cómo pagarlo.' : 'Pagás por transferencia y subís tu comprobante al hacer el pedido.'}</p>`)}</div></div></div>${vParecidos(p)}`;
}

// Da vida a la ficha. caras: la foto recortada; alCambiar(id): otro tamaño.
export function activarFicha(d, { caras, mejor, alCambiar }) {
  const l = $('.lams', d), ls = $$('.lam', l), ps = $$('.pts-f i', d); let en = 0;
  const ir = i => { en = (i + ls.length) % ls.length; l.scrollTo({ left: en * l.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(en * l.clientWidth - l.scrollLeft) > l.clientWidth * 1.5 ? 'instant' : 'smooth' }); };
  const marcar = () => { const i = Math.round(l.scrollLeft / (l.clientWidth || 1)); en = i; ps.forEach((x, j) => x.classList.toggle('si', i === j)); ls.forEach((x, j) => x.classList.toggle('aca', i === j)); };
  l.addEventListener('scroll', marcar, { passive: true }); marcar();
  $$('[data-ir]', d).forEach(b => { b.onclick = () => ir(en + +b.dataset.ir); });
  l.onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); ir(en + k); } };
  $$('[data-ml]', d).forEach(b => { b.onclick = () => b.getAttribute('aria-pressed') === 'true' || alCambiar(b.dataset.ml); });
  activarPiel(d);
  const f = $('.frasco', d);
  if (f) caras.then(({ frente }) => { const [r, g, b] = frente.tono; f.closest('.escena').style.setProperty('--t', `${r},${g},${b}`); f.innerHTML = frente.corte ? `<img src="${frente.url}" alt="" draggable="false"><img class="refl" src="${frente.url}" alt="" draggable="false">` : ''; if (!frente.corte) f.innerHTML = `<img class="entera" src="${frente.url}" alt="" draggable="false">`;   mejor?.then(async ({ frente: g }) => { const i = new Image(); i.src = g.url; await i.decode(); $$('img', f).forEach(x => { x.src = g.url; }); }).catch(() => {}); }).catch(() => f.closest('.lam').remove());
}
