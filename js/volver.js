// Volver sin empezar de cero: la cruz y el gesto de atrás del celular cierran la ficha, y el botón Volver de las secciones regresa al lugar exacto donde estabas.
import { $, $$ } from './util.js';

// ---------- lugares: dónde quedó cada pantalla ----------
try { history.scrollRestoration = 'manual'; } catch {}
const GUARDA = 'parfums.lugares'; let lugares = {}, tope = 0;
try { const g = JSON.parse(sessionStorage.getItem(GUARDA)); if (g) ({ lugares, tope } = g); } catch {}
let aca = history.state?.n ?? 0, tocado = null; history.replaceState({ n: aca }, '');
const guardar = () => { try { sessionStorage.setItem(GUARDA, JSON.stringify({ lugares, tope })); } catch {} };
const tarjetas = () => $$('#vitrina .prod [data-ver]');
// La primera tarjeta que se ve: sirve aunque cambie el alto de lo que hay arriba
const tomar = () => { const cab = $('header').offsetHeight, l = tarjetas(), k = l.findIndex(e => { const b = e.getBoundingClientRect(); return b.height && b.bottom > cab + 30; }), e = l[k], b = e?.getBoundingClientRect(); return b && b.top < innerHeight ? { y: scrollY, id: e.dataset.ver, k: l.filter(x => x.dataset.ver === e.dataset.ver).indexOf(e), dy: b.top } : { y: scrollY }; };
addEventListener('click', e => { if (e.target.closest?.('a[href^="#"],[data-volver]')) { tocado = tomar(); setTimeout(() => { tocado = null; }, 400); } }, true);
export const hayAntes = () => aca > 0;
function ubicar(l) {
  const fin = performance.now() + 900; let sigue = true; const parar = () => { sigue = false; }, ev = ['wheel', 'touchstart', 'keydown', 'pointerdown']; ev.forEach(n => addEventListener(n, parar, { once: true, passive: true }));
  const paso = () => { if (!sigue) return; const e = l.id && tarjetas().filter(x => x.dataset.ver === l.id)[l.k], b = e?.getBoundingClientRect(), y = b?.height ? scrollY + b.top - l.dy : l.y; if (Math.abs(y - scrollY) > 2) scrollTo({ top: y, behavior: 'instant' }); if (performance.now() < fin) requestAnimationFrame(paso); else ev.forEach(n => removeEventListener(n, parar)); }; paso();
}
// Se llama al cambiar de pantalla. Devuelve qué hacer después de dibujarla: volver al lugar, o arrancar arriba.
export function cambio() {
  lugares[aca] = tocado || tomar(); tocado = null; const n = history.state?.n, vuelve = n != null;
  if (vuelve) aca = n; else { aca = ++tope; history.replaceState({ n: aca }, ''); } guardar();
  const l = vuelve && lugares[aca]; return () => l ? ubicar(l) : scrollTo({ top: 0, behavior: 'instant' });
}
export const volver = () => { if (hayAntes()) history.back(); else location.hash = '#inicio'; };

// ---------- capas: cada ficha abierta es un paso que se puede deshacer ----------
const capas = [], luegos = []; let reloj = 0;
function retirar(n, luego) { luegos.push(luego); history.go(-n); clearTimeout(reloj); reloj = setTimeout(() => luegos.splice(0).forEach(f => f?.()), 700); }
addEventListener('popstate', () => { if (luegos.length) return luegos.shift()?.(); const n = history.state?.capa || 0; while (capas.length > n) capas.pop().close(); });
export function apilar(d, en) { // en: la ficha que reemplaza (otro tamaño del mismo perfume)
  const i = en ? capas.indexOf(en) : -1; if (i >= 0) capas[i] = d; else { capas.push(d); history.pushState({ n: aca, capa: capas.length }, ''); }
  d.addEventListener('close', () => { const i = capas.indexOf(d); if (i < 0) return; const fuera = capas.splice(i); fuera.slice(1).forEach(x => x.close()); retirar(fuera.length); });
}
export const cerrarTodo = () => capas[0]?.close();
// Desde una ficha a otra pantalla: cierra todo lo que está encima y recién ahí cambia
export function irDesdeCapa(hash) { const n = capas.length; capas.splice(0); $$('dialog[open]').forEach(d => d.close()); const va = () => { if (location.hash === hash) scrollTo({ top: 0, behavior: 'instant' }); else location.hash = hash; }; if (n) retirar(n, va); else va(); }
