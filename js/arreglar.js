// Arreglos de a muchos: completar datos que faltan y rehacer recortes viejos con el recortador nuevo.
import { E, cajaFoto, activarFotos } from './app.js';
import { $, $$, esc, gs, entero, buscar, ventana, aviso, confirmar } from './util.js';
import { NOMBRES, porNombre, describir } from './catalogo.js';
const sinNotas = p => p.auto || !(p.salida || p.corazon || p.fondo), generico = p => /^(img|dsc|photo|image|perfume)[ _-]?\d*/i.test(p.nombre);
export const esSet = p => /\b(set|kit|cofre|estuche|pack)\b/i.test(p.nombre) || p.id === 'MEGX3QDXNEYDRKY3';
const sugerido = p => porNombre(p.nombre, true) ? p.nombre : generico(p) ? '' : p.nombre;
// Le falta algo que se nota en la tienda: precio, un nombre de verdad o las notas.
export const incompletos = () => E.t.productos.filter(p => !p.precio || generico(p) || !p.auto && sinNotas(p) && !esSet(p));
export const recortables = () => E.t.productos.filter(p => (p.hd || p.foto) && !esSet(p) && !(p.corte >= 2));

export function completarTodos({ guardar, editar }) {
  const ps = incompletos(), campo = (p, k, t, v, x = '') => `<label for="f${k}-${esc(p.id)}"><span>${t}</span><input id="f${k}-${esc(p.id)}" data-k="${k}" value="${esc(v)}" ${x}></label>`;
  const d = ventana(`<h2>Completar perfumes</h2><p class="nota">Revisá el nombre y poné el precio. Las notas y la descripción se completan solas cuando conozco el perfume. Los que queden sin precio se ven con “Consultar precio”.</p><datalist id="f-lista">${NOMBRES.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
  <form><div class="faltan">${ps.map(p => `<div class="falta" data-id="${esc(p.id)}">${cajaFoto(p, 'div')}${campo(p, 'nombre', 'Nombre', sugerido(p), 'maxlength="80" list="f-lista" autocomplete="off"')}<div class="dos">${campo(p, 'precio', 'Precio en Gs.', p.precio ? gs(p.precio) : '', 'inputmode="numeric" placeholder="250.000"')}${campo(p, 'ml', 'ml', p.ml || '', 'inputmode="numeric"')}</div><small role="status"></small></div>`).join('')}</div><p class="error" role="alert"></p><div class="pegado"><button class="btn" type="submit">Guardar todo</button></div></form>`, 'ancha');
  activarFotos(d);
  const conoce = f => { const p = buscar(E.t, f.dataset.id), n = $('[data-k=nombre]', f).value, c = porNombre(n, true), s = $('small', f); s.className = c ? 'bien' : ''; s.innerHTML = c ? `${sinNotas(p) ? 'Completo sus notas' : 'Lo conozco'}: ${esc([c.salida, c.corazon, c.fondo].join(', '))}` : !sinNotas(p) ? 'Ya tiene sus notas.' : esSet({ ...p, nombre: n }) ? 'Es un set: no lleva notas.' : n.trim() ? `No conozco sus notas. <button class="enlace" type="button" data-ed>Elegirlas con fotos</button>` : 'Escribí el nombre.'; };
  $$('.falta', d).forEach(f => { conoce(f); f.addEventListener('input', e => e.target.dataset.k === 'nombre' && conoce(f)); f.addEventListener('click', e => { if (e.target.closest('[data-ed]')) { d.close(); editar(f.dataset.id); } }); });
  $('form', d).onsubmit = async e => {
    e.preventDefault(); const bt = $('[type=submit]', d); bt.disabled = true;
    const cambios = $$('.falta', d).map(f => ({ id: f.dataset.id, ...Object.fromEntries($$('[data-k]', f).map(i => [i.dataset.k, i.value.trim()])) }));
    const ok = await guardar(t => { for (const c of cambios) { const p = buscar(t, c.id); if (!p) continue; if (c.nombre) p.nombre = c.nombre; p.precio = entero(c.precio) || 0; p.ml = entero(c.ml) || 0;
      const k = porNombre(c.nombre, true); if (k && !p.salida && !p.corazon && !p.fondo) Object.assign(p, { salida: k.salida, corazon: k.corazon, fondo: k.fondo, familia: p.familia || k.familia, siente: p.siente || k.siente, momento: p.momento || k.momento, descripcion: p.descripcion || describir(k, p.seccion !== 'disenador'), genero: k.genero }); } }, 'Perfumes completados');
    bt.disabled = false; if (ok) d.close();
  };
}

// Vuelve a recortar cada foto guardada. No cambia nada hasta que se aprueba.
export async function mejorarRecortes({ guardar, subirCara, borrarFotos }) {
  const ps = recortables(), hechos = new Map(); let sigue = true;
  const d = ventana(`<h2>Mejorar recortes</h2><p class="nota">Vuelvo a recortar tus ${ps.length} fotos y te muestro el antes y el después. Tarda cerca de un minuto por foto: dejá esta pantalla abierta. No cambia nada hasta que toques Guardar.</p><p id="c-est" role="status"></p><div class="cortes"></div><div class="pegado"><button class="btn" type="button" disabled>Guardar los marcados</button></div>`, 'ancha');
  d.addEventListener('close', () => { sigue = false; }); const est = t => { $('#c-est', d).textContent = t; }, bt = $('.pegado .btn', d);
  const contar = () => { const n = $$('.cortes input:checked', d).length; bt.disabled = !n; bt.textContent = n ? `Guardar ${n} ${n === 1 ? 'recorte' : 'recortes'}` : 'Guardar los marcados'; };
  $('.cortes', d).addEventListener('change', contar); let termino = false;
  bt.onclick = async () => {
    if (!termino && !await confirmar('Todavía faltan fotos por recortar. ¿Guardar las que ya están?', 'Guardar')) return;
    sigue = false; bt.disabled = true; const ids = $$('.cortes input:checked', d).map(i => i.value), nuevas = {};
    try { for (const [i, id] of ids.entries()) { est(`Guardando ${i + 1} de ${ids.length}…`); const r = hechos.get(id); nuevas[id] = await subirCara(r.src, r.sil); } } catch (e) { console.error(e); if (!Object.keys(nuevas).length) { est('No se pudo guardar. Revisá tu conexión.'); contar(); return; } }
    const viejas = Object.fromEntries(Object.keys(nuevas).map(id => [id, { ...buscar(E.t, id) }]));
    if (await guardar(t => { for (const [id, [foto, hd]] of Object.entries(nuevas)) { const p = buscar(t, id); if (p) Object.assign(p, { foto, hd, volumen: true, corte: 2 }); } }, 'Recortes mejorados')) { for (const [id, [foto, hd]] of Object.entries(nuevas)) borrarFotos({ foto: viejas[id].foto, hd: viejas[id].hd }, { foto, hd }); d.close(); } else contar();
  };
  const [{ estudio }, V] = await Promise.all([import('./estudio.js'), import('./viva.js')]); let mal = 0;
  for (const [i, p] of ps.entries()) {
    if (!sigue) break; const paso = t => est(`${i + 1} de ${ps.length}, ${p.nombre}: ${t || 'recortando…'}`); paso();
    try {
      const f = p.hd || p.foto, [src, sil] = await Promise.all([E.motor.foto(f), E.motor.silueta(f)]); if (!src) throw new Error('Sin foto');
      const r = await estudio(new File([await (await fetch(src)).blob()], 'foto.jpg', { type: 'image/jpeg' }), paso); if (!sigue) break; if (!r.sil) throw new Error('No distinguí el perfume');
      const [antes, luego] = await Promise.all([V.recorte(src, p.volumen ? sil : null), V.recorte(r.src, r.sil)]); hechos.set(p.id, r);
      const g = document.createElement('figure'); g.innerHTML = `<b>${esc(p.nombre)}</b><div class="par"><span>Antes<img src="${antes.url}" alt="Recorte anterior"></span><span>Después<img src="${luego.url}" alt="Recorte nuevo"></span></div><label><input type="checkbox" value="${esc(p.id)}" checked>Usar el nuevo</label>`; $('.cortes', d).append(g); contar();
    } catch (e) { mal++; console.warn('Mejorar', p.nombre, e.message); }
  }
  termino = true; if (d.open && sigue) est(hechos.size ? `Listo. Desmarcá los que prefieras dejar como estaban y tocá Guardar.${mal ? ` ${mal === 1 ? 'Una foto no se pudo recortar' : mal + ' fotos no se pudieron recortar'} y queda como estaba.` : ''}` : 'No pude mejorar estas fotos. Probá Recortar con pincel en cada una.');
}
