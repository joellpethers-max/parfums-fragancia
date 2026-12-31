// Seguimiento público de un pedido con su código. Solo muestra estado, productos y notas: nunca datos personales.
import { E } from './app.js';
import { $, $$, PASOS, ESTADO_CLIENTE, esc, enlaceWa, telefono, copiar } from './util.js';
const CORTO = ['Recibido', 'Pagado', 'Preparando', 'En camino', 'Entregado'], caja = $('#seguir'); let cortar = null, viendo = '';
const guardados = () => { try { return JSON.parse(localStorage.getItem('parfums.mios')) || []; } catch { return []; } };
export function recordar(codigo) { try { localStorage.setItem('parfums.mios', JSON.stringify([{ codigo, fecha: Date.now() }, ...guardados().filter(x => x.codigo !== codigo)].slice(0, 8))); } catch {} }
// Acepta el código solo, con espacios, el enlace o la línea entera del mensaje ("*Pedido ABC234*").
const limpio = s => { const t = String(s).toUpperCase(), m = t.match(/(?:SEGUIMIENTO-|PEDIDO:?\s+)([A-Z0-9]{6,12})(?![A-Z0-9])/); return (m ? m[1] : t.replace(/[^A-Z0-9]/g, '')).slice(0, 12); };
const cuando = f => new Date(f).toLocaleString('es-PY', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// El frasco se llena a medida que avanza el pedido.
const frasco = n => `<svg class="llenado" viewBox="0 0 200 290" role="img" aria-label="Avance del pedido: ${Math.round(n * 100)}%"><defs><clipPath id="fr-c"><rect x="26" y="92" width="148" height="182" rx="20"/></clipPath></defs>
<rect x="66" y="6" width="68" height="54" rx="8" fill="#43102f"/><rect x="74" y="12" width="10" height="42" rx="5" fill="#fff" opacity=".25"/><rect x="76" y="60" width="48" height="24" rx="3" fill="#d9ab52"/>
<rect x="18" y="84" width="164" height="198" rx="26" fill="#fff" opacity=".75"/><g clip-path="url(#fr-c)"><g class="liquido" style="--n:${n}"><path class="ola" d="M-200 98q25-14 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V480H-200z" fill="#e98aa8"/><path class="ola dos" d="M-200 102q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V480H-200z" fill="#d3135e"/></g></g>
<rect x="18" y="84" width="164" height="198" rx="26" fill="none" stroke="#43102f" stroke-opacity=".22" stroke-width="3"/><rect x="34" y="104" width="9" height="150" rx="5" fill="#fff" opacity=".55"/><text x="100" y="196" text-anchor="middle">${Math.round(n * 100)}%</text></svg>`;

export function verSeguimiento(cod = '') {
  cortar?.(); cortar = null; const c = viendo = limpio(cod), mios = guardados();
  caja.innerHTML = `<div class="seg-cab"><h1>Seguí tu pedido</h1><p>Escribí el código que te dimos al comprar. También está en el mensaje de WhatsApp.</p>
  <form class="seg-busca"><label for="s-cod"><span>Código del pedido</span><input id="s-cod" maxlength="300" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC234" required value="${esc(c)}"></label><button class="btn" type="submit">Ver mi pedido</button></form>
  ${mios.length ? `<p class="fila mios"><span>Tus pedidos en este equipo:</span>${mios.map(x => `<a class="btn chico claro" href="#seguimiento-${esc(x.codigo)}">${esc(x.codigo)}</a>`).join('')}</p>` : ''}</div><div id="seg-res" role="status"></div>`;
  $('form', caja).onsubmit = e => { e.preventDefault(); const v = limpio($('#s-cod').value); if (!v) return; if (location.hash === '#seguimiento-' + v) verSeguimiento(v); else location.hash = 'seguimiento-' + v; };
  if (!c) return;
  const res = $('#seg-res'); res.innerHTML = '<p class="cargando">Buscando tu pedido…</p>';
  const wa = t => telefono(E.t?.ajustes.whatsapp) ? `<a class="btn claro" href="${esc(enlaceWa(E.t.ajustes.whatsapp, t))}" target="_blank" rel="noopener">Consultar por WhatsApp</a>` : '';
  const no = t => { if (viendo === c) res.innerHTML = `<div class="seg-no"><h2>${t}</h2><p>Revisá que el código esté bien escrito: son 6 letras y números. Si está bien, escribinos y te contamos cómo va.</p>${wa(`Hola, quiero saber cómo va mi pedido ${c}.`)}</div>`; };
  if (c.length < 6) return no('Ese código está incompleto');
  let primera = true;
  cortar = E.motor.seguir(c, s => {
    if (viendo !== c || !res.isConnected) return; if (!s) return no('No encontramos ese pedido');
    const mal = s.estado === 'cancelado', i = Math.max(0, PASOS.indexOf(s.estado)), n = mal ? 0 : (i + 1) / PASOS.length, notas = [...(s.pasos || [])].sort((a, b) => b.fecha - a.fecha);
    const antes = $('.liquido', res)?.style.getPropertyValue('--n') ?? 0;
    res.innerHTML = `<div class="seg ${mal ? 'mal' : ''}"><div class="seg-fr">${frasco(n)}</div><div><p class="seg-cod">Pedido ${esc(c)} <button class="enlace" type="button">Copiar código</button></p><h2>${esc(ESTADO_CLIENTE[s.estado]?.[0] || s.estado)}</h2><p>${esc(ESTADO_CLIENTE[s.estado]?.[1] || '')}</p>
    ${mal ? '' : `<ol class="pasos">${PASOS.map((p, k) => `<li class="${k < i ? 'hecho' : k === i ? 'hecho ahora' : ''}" ${k === i ? 'aria-current="step"' : ''}>${CORTO[k]}</li>`).join('')}</ol>`}
    <h3>Novedades</h3><ul class="notas">${notas.map(x => `<li><time>${cuando(x.fecha)}</time>${x.nota ? `<p>${esc(x.nota)}</p>` : `<p><b>${esc(ESTADO_CLIENTE[x.estado]?.[0] || x.estado)}</b></p>`}</li>`).join('')}<li><time>${cuando(s.fecha)}</time><p><b>Recibimos tu pedido</b></p></li></ul>
    ${s.items?.length ? `<h3>Lo que pediste</h3><ul class="llevas">${s.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<p style="margin-top:20px">${wa(`Hola, tengo una consulta sobre mi pedido ${c}.`)}</p></div></div>`;
    const l = $('.liquido', res); l.style.setProperty('--n', antes); void l.getBoundingClientRect(); l.style.setProperty('--n', n);
    $('.seg-cod button', res).onclick = () => copiar(c); if (!primera) res.scrollIntoView({ block: 'nearest' }); primera = false;
  }, e => { console.warn('Seguimiento:', e.code || e.message); no('No pudimos abrir el seguimiento'); });
}
export const dejarDeSeguir = () => { cortar?.(); cortar = null; viendo = ''; };
