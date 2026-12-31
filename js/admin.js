import { ORDEN, normal, vGrupos } from './marcas.js';
import { E, cajaFoto, activarFotos, girar } from './app.js';
import { $, $$, ANIMOS, MOMENTOS, SECCIONES, NIVELES, GENEROS, ESTADOS, ESTADO_CLIENTE, enlaceSeguir, esc, gs, entero, nuevoId, opciones, comprable, precioDe, enOferta, baja, buscar, packListo, sugerirPack, suma, conDescuento, resolver, nombreSeccion, ventana, confirmar, aviso, achicar, enlaceWa, enlaceMapa, telefono, telefonoValido } from './util.js';

let segListo = false; const intentados = new Set();
// Los pedidos que entraron sin seguimiento (antes de publicar las reglas) lo reciben al abrir el panel.
function completarSeg() {
  if (!segListo || !pedidos) return;
  for (const p of pedidos) if (!segs[p.codigo] && !intentados.has(p.id)) { intentados.add(p.id); E.motor.anotar(p, () => {}).catch(e => console.error('Seguimiento de', p.codigo, e)); }
}
let tab = 'pedidos', pedidos = null, cortar = null, cortarSeg = null, segs = {}, sinSeg = false, buscaPed = '', filtro = { sec: '', q: '' };
const panel = $('#panel'), secs = SECCIONES.map(s => [s.id, s.nombre]);
const guardar = async (fn, ok = 'Guardado') => {
  try { await E.motor.cambiar(fn); aviso(ok); return true; } catch (e) { console.error(e); aviso(E.motor.demo ? e.message : 'No se pudo guardar. Revisá tu conexión.'); return false; }
};
export function alVerTienda() { if (E.admin && !panel.hidden && tab !== 'ajustes') cuerpo(); }

export function pintarPanel() {
  panel.innerHTML = `<div class="fila" style="justify-content:space-between"><h2>Panel</h2><button class="enlace" type="button" data-salir>Cerrar sesión</button></div><div class="tabs" role="tablist"></div><div id="cuerpo"></div>`;
  tabs(); cuerpo();
  if (!cortar) cortar = E.motor.verPedidos(ps => { pedidos = ps; completarSeg(); if (!panel.hidden) { tabs(); if (tab === 'pedidos') cuerpo(); } }, e => { console.error(e); aviso('No se pudieron leer los pedidos.'); });
  if (!cortarSeg) cortarSeg = E.motor.verSeguimientos(s => { segs = s; sinSeg = false; segListo = true; completarSeg(); if (tab === 'pedidos' && pedidos && !panel.hidden) $$('[data-notas]', panel).forEach(x => { x.innerHTML = listaNotas(x.dataset.notas); }); }, e => { console.error(e); sinSeg = true; cortarSeg = null; if (tab === 'pedidos' && !panel.hidden) cuerpo(); });
}
function tabs() {
  const n = pedidos?.filter(p => p.estado === 'nuevo').length;
  $('.tabs', panel).innerHTML = [['pedidos', 'Pedidos' + (n ? ` (${n} ${n === 1 ? 'nuevo' : 'nuevos'})` : '')], ['productos', 'Perfumes'], ['packs', 'Packs'], ['ajustes', 'Pagos y envíos']].map(([k, t]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${tab === k}">${t}</button>`).join('');
}
const cuerpo = () => { const c = $('#cuerpo'); c.innerHTML = { pedidos: vPedidos, productos: vProductos, packs: vPacks, ajustes: vAjustes }[tab](); if (tab === 'productos') pintarLista(); if (tab === 'ajustes') avisoIA(); };
// La clave de la IA se pide solo si falta o si Google la rechazó. Con una que anda, no se muestra nada.
async function avisoIA() { const [k, I] = await Promise.all([E.motor.clave(), import('./ia.js')]), f = $('#f-ia'); if (f) f.hidden = !!k && !I.claveMala(); }

// ---------- pedidos ----------
const RAPIDAS = ['Confirmamos tu pago', 'Tu pedido ya está empaquetado', 'Entregado a la transportadora, guía N.º ', 'Sale hoy a la tarde', 'Te escribimos por WhatsApp, revisá tus mensajes'];
const listaNotas = cod => (segs[cod]?.pasos || []).map((x, i) => [x, i]).reverse().map(([x, i]) => `<li><span><small>${new Date(x.fecha).toLocaleString('es-PY', { dateStyle: 'short', timeStyle: 'short' })}</small> ${x.nota ? esc(x.nota) : `<b>${esc(ESTADO_CLIENTE[x.estado]?.[0] || x.estado)}</b>`}</span>${x.nota ? `<button class="enlace" type="button" data-qnota="${i}" data-cod="${esc(cod)}">Borrar</button>` : ''}</li>`).join('');
const vNotas = p => `<div class="seg-adm"><h4>Notas para el cliente</h4><ul data-notas="${esc(p.codigo)}">${listaNotas(p.codigo)}</ul><form data-nota="${esc(p.id)}"><label for="n-${esc(p.id)}"><span>Nueva nota <small>(la ve quien tenga el código: no pongas datos personales)</small></span><textarea id="n-${esc(p.id)}" maxlength="400" rows="2" required></textarea></label><div class="fila rapidas">${RAPIDAS.map(r => `<button type="button" data-rap="${esc(r)}">${esc(r.trim())}</button>`).join('')}</div><div class="fila"><button class="btn chico" type="submit">Publicar nota</button><a class="btn chico claro" href="${esc(enlaceWa(p.telefono, `Hola ${p.nombre}, hay novedades de tu pedido ${p.codigo}. Miralas acá: ${enlaceSeguir(p.codigo)}`))}" target="_blank" rel="noopener">Avisarle por WhatsApp</a><a class="enlace" href="#seguimiento-${esc(p.codigo)}">Ver como cliente</a></div></form></div>`;
function vPedidos() {
  if (!pedidos) return '<p>Cargando pedidos…</p>';
  if (!pedidos.length) return '<p class="nada">Todavía no hay pedidos. Cuando alguien compre, aparece acá al instante.</p>';
  const q = buscaPed.toLowerCase(), ps = pedidos.filter(p => !q || `${p.codigo} ${p.nombre} ${p.apellido} ${p.telefono}`.toLowerCase().includes(q));
  return `${sinSeg ? '<p class="alerta" style="margin-bottom:14px">El seguimiento todavía no está activo: falta publicar las reglas nuevas en Firebase. Los pedidos entran igual.</p>' : ''}<div class="barra"><input type="search" id="f-ped" placeholder="Código, nombre o teléfono" aria-label="Buscar pedido" value="${esc(buscaPed)}"></div><div id="peds">` + (ps.map(p => {
    const items = Array.isArray(p.items) ? p.items : [];
    // El pedido lo arma el navegador del cliente: se vuelve a calcular con los precios de la tienda.
    const real = items.reduce((s, i) => { const r = resolver(E.t, i); return r && Number.isInteger(i.cant) && i.cant > 0 ? s + r.precio * i.cant : NaN; }, 0) + (p.entrega === 'ubicacion' ? E.t.ajustes.envio || 0 : 0);
    return `<article class="ped ${p.estado === 'nuevo' ? 'nuevo' : ''}"><div class="top"><h3>${esc(p.codigo)}: ${esc(p.nombre)} ${esc(p.apellido)}<br><small style="font-weight:400">${new Date(p.fecha).toLocaleString('es-PY', { dateStyle: 'medium', timeStyle: 'short' })}</small></h3><span class="precio">${gs(p.total)}</span>
    <select data-estado="${esc(p.id)}" aria-label="Estado del pedido ${esc(p.codigo)}">${opciones(ESTADOS.map(e => [e, e[0].toUpperCase() + e.slice(1)]), p.estado)}</select></div>
    ${real === p.total ? '' : `<p class="alerta">${Number.isNaN(real) ? 'Algún artículo cambió o ya no está en la tienda. Revisá el precio antes de aceptar.' : `Con los precios actuales el total sería ${gs(real)}. Revisalo antes de aceptar.`}</p>`}
    <div>${items.map(i => `<p>${esc(i.cant)} x ${esc(i.nombre)} <small>${esc(i.detalle)}</small></p>`).join('')}${p.entrega === 'ubicacion' ? `<p>Envío: ${p.envio == null ? 'a coordinar' : gs(p.envio)}</p>` : ''}</div>
    <div><p>${p.entrega === 'ubicacion' ? `Entrega en su ubicación. <a href="${esc(enlaceMapa(p.ubicacion))}" target="_blank" rel="noopener">Abrir en el mapa</a>` : `Transportadora: <b>${esc(p.transportadora)}</b>`}</p><p>${esc(p.ciudad)}, ${esc(p.departamento)}${p.referencia ? '. ' + esc(p.referencia) : ''}</p>${p.documento ? `<p>CI o RUC: ${esc(p.documento)}</p>` : ''}${p.operacion ? `<p>Operación: ${esc(p.operacion)}</p>` : ''}
    <p class="fila" style="margin-top:10px"><a class="btn chico" href="${esc(enlaceWa(p.telefono, `Hola ${p.nombre}, te escribo por tu pedido ${p.codigo}.`))}" target="_blank" rel="noopener">WhatsApp</a>${p.conComprobante ? `<button class="btn chico claro" type="button" data-comp="${esc(p.id)}">Ver comprobante</button>` : 'Sin comprobante'}</p></div>${vNotas(p)}<p class="todo"><button class="enlace" type="button" data-qped="${esc(p.id)}">Borrar pedido</button></p></article>`;
  }).join('') || '<p class="nada">Ningún pedido coincide.</p>') + '</div>';
}
export async function verPedido(id) {
  tab = 'pedidos'; pintarPanel();
  for (let i = 0; i < 40 && !pedidos; i++) await new Promise(r => setTimeout(r, 250));
  const el = $$('[data-estado]', panel).find(x => x.dataset.estado === id)?.closest('.ped');
  if (!el) return aviso('No encontré ese pedido.');
  el.scrollIntoView({ block: 'center' }); verComprobante(id);
}
async function verComprobante(id) {
  try {
    const c = await E.motor.comprobante(id);
    if (c?.startsWith('data:image/')) { const d = ventana('<h2>Comprobante</h2><img alt="Comprobante del pago">'); $('img', d).src = c; }
    else if (c?.startsWith('data:application/pdf;base64,')) {
      const url = URL.createObjectURL(new Blob([Uint8Array.from(atob(c.split(',')[1]), x => x.charCodeAt(0))], { type: 'application/pdf' }));
      ventana(`<h2>Comprobante</h2><a class="btn" href="${url}" target="_blank" rel="noopener">Abrir el PDF</a>`).addEventListener('close', () => URL.revokeObjectURL(url));
    } else aviso('El comprobante no se puede abrir.');
  } catch { aviso('No se pudo abrir el comprobante.'); }
}

// ---------- perfumes ----------
const vProductos = () => `<div class="barra"><button class="btn" type="button" data-nuevo>Agregar perfume</button><label class="btn claro" for="varias" tabindex="0">Subir varias fotos<input id="varias" type="file" accept="image/*" multiple hidden></label>
  <select id="f-sec" aria-label="Sección">${opciones([['', 'Todas las secciones'], ...secs], filtro.sec)}</select><input id="f-q" type="search" placeholder="Buscar" aria-label="Buscar perfume" value="${esc(filtro.q)}"></div><div class="avisos" id="avisos"></div><div class="avisos" id="avnotas"></div><div id="regs"></div>`;
function pintarLista() {
  const q = filtro.q.toLowerCase(), ps = E.t.productos.filter(p => (!filtro.sec || p.seccion === filtro.sec) && (p.nombre + ' ' + p.marca).toLowerCase().includes(q));
  $('#regs').innerHTML = vGrupos(ps, p => `<div class="reg">${cajaFoto(p, 'div')}<div><b>${esc(p.nombre)}</b><small>${esc(nombreSeccion(p.seccion))}${p.precio ? '' : ', falta el precio'}${enOferta(p) ? `<span class="era-p">En oferta, antes ${gs(p.precioAntes)}</span>` : ''}</small></div>
    <input inputmode="numeric" data-precio="${esc(p.id)}" value="${p.precio ? gs(p.precio) : ''}" placeholder="Precio en Gs." aria-label="Precio de ${esc(p.nombre)}"><label><input type="checkbox" data-disp="${esc(p.id)}" ${p.disponible ? 'checked' : ''}>A la venta</label><button class="btn chico claro" type="button" data-editar="${esc(p.id)}">Editar</button></div>`, nombreSeccion, p => !p.precio) || '<p class="nada">No hay perfumes acá todavía.</p>';
  activarFotos($('#regs'));
  import('./arreglar.js').then(A => {
    const c = $('#avisos'); if (!c) return; const n = A.incompletos().length, r = A.recortables().length;
    c.innerHTML = (n ? `<div><p><b>${n === 1 ? 'A 1 perfume le faltan datos' : `A ${n} perfumes les faltan datos`}.</b> Completalos todos juntos en una sola pantalla.</p><button class="btn chico" type="button" data-completar>Completar perfumes</button></div>` : '') + (r ? `<div><p><b>Podés mejorar ${r === 1 ? 'el recorte de 1 foto' : `los recortes de ${r} fotos`}.</b> Saca la caja y deja solo el perfume.</p><button class="btn chico claro" type="button" data-mejorar>Mejorar recortes</button></div>` : '');
    const b = $('[data-completar]', c), m = $('[data-mejorar]', c); if (b) b.onclick = () => A.completarTodos({ guardar, editar: fProducto }); if (m) m.onclick = () => A.mejorarRecortes({ guardar, subirCara, borrarFotos }).catch(e => { console.error(e); aviso('No se pudo empezar. Probá de nuevo.'); });
  }).catch(e => console.warn('Arreglos:', e.message));
  import('./buscanotas.js').then(N => { // perfumes que ya están en la tienda con notas sin foto
    const dame = () => N.faltan(E.t.productos.flatMap(p => [p.salida, p.corazon, p.fondo])), l = dame(), c = $('#avnotas'); if (!c || !l.length) return c?.replaceChildren();
    c.innerHTML = `<div><p><b>${l.length === 1 ? 'Hay 1 nota sin foto' : `Hay ${l.length} notas sin foto`}:</b> ${esc(l.slice(0, 5).join(', '))}${l.length > 5 ? '…' : ''}. Busco fotos reales, las recorto y elegís.</p><button class="btn chico" type="button">Buscar fotos</button></div>`;
    $('button', c).onclick = () => { const van = l.slice(0, 8), d = ventana('<h2>Fotos para las notas</h2><div class="notas-e"></div><p class="fila" style="margin-top:16px"><button class="btn" type="button" data-ok>Guardar las fotos</button></p>', 'ancha'), b = $('[data-ok]', d); N.tira($('.notas-e', d), () => van); b.onclick = async () => { b.disabled = true; b.textContent = 'Guardando…'; try { const n = await N.guardarNotas(van); aviso(n ? 'Fotos guardadas. Ya se ven en la tienda.' : 'No quedó ninguna foto para guardar.'); d.close(); } catch (e) { console.error(e); b.disabled = false; b.textContent = 'Guardar las fotos'; aviso('No se pudo guardar. Revisá tu conexión.'); } }; };
  }).catch(e => console.warn('Notas:', e.message));
}
const IDS = ['foto', 'hd', 'atras', 'atrasHd', 'etiqueta', 'etiqueta2'];
const borrarFotos = (p, menos = {}) => IDS.forEach(k => { if (p[k] && p[k] !== menos[k]) E.motor.borrarFoto(p[k]).catch(() => {}); });
// Guarda dos versiones: liviana para la vitrina y HD para el detalle.
async function subirCara(src, sil) {
  const { achicarSilueta } = await import('./recorte.js');
  let grande = sil; if (sil?.length > 260000) grande = await achicarSilueta(sil, 900);
  const chica = await E.motor.subirFoto(await achicar(src, 700, 130000, .85), sil && await achicarSilueta(sil, 700));
  return [chica, await E.motor.subirFoto(src, grande)];
}
function fProducto(id) {
  const g = id && buscar(E.t, id), p = g ? g.auto ? { ...g, salida: '', corazon: '', fondo: '', familia: '', descripcion: '', siente: '', momento: '' } : g : { nombre: '', seccion: filtro.sec || 'disenador', genero: 'Mujer', ml: '', precio: '', descripcion: '', foto: '', disponible: true };
  const cara = () => ({ src: null, sil: null, nueva: false, archivo: null }), del = cara(), det = cara(); let listo = Promise.resolve(), fin3d = null, vez = 0, sacarDet = !!p.dorsoAuto;
  const d = ventana(`<h2>${id ? 'Editar perfume' : 'Agregar perfume'}</h2><form class="campos">
  <label class="todo sube" for="e-foto"><b>${p.foto ? 'Cambiar la foto' : 'Subí la foto del perfume'}</b><span>La recorto, la paso a alta definición y completo la ficha. Vos ponés el precio.</span><input id="e-foto" type="file" accept="image/*"></label>
  <ol class="todo pasos-f" id="e-pasos" hidden><li data-p="corte">Recortar el frasco</li><li data-p="hd">Mejorar en alta definición</li><li data-p="ficha">Reconocer y completar la ficha</li><li data-p="precio">Poner el precio</li></ol>
  <div class="todo giro" id="e-prev">${cajaFoto({ ...p, nombre: p.nombre || 'Perfume' }, 'div')}</div>
  <p class="nota todo" id="e-est" role="status">Para el mejor resultado: el perfume entero, de frente, con buena luz y fondo blanco. Subí la foto tal como salió de la cámara, no la que llegó por WhatsApp.</p>
  <div class="todo" id="e-3d" ${p.foto ? '' : 'hidden'}><label for="e-vol"><input type="checkbox" id="e-vol" ${p.volumen ? 'checked' : ''}>Recortar el fondo</label><div class="fila" style="margin-top:12px"><button class="btn chico claro" type="button" data-ret="del">Recortar con pincel</button><button class="btn chico claro" type="button" data-ret="det">Recortar la de atrás</button><button class="enlace" type="button" data-sacar>Quitar foto de atrás</button></div></div>
  <details class="todo ref" id="e-ref"><summary>Usar una foto mejor de este perfume</summary><div class="ref-p"><p class="nota" id="e-enc-e" role="status">Cuando sepa el nombre del perfume, busco fotos del mismo frasco.</p><div class="encontradas" id="e-enc"></div><p class="nota">¿Ninguna te sirve? Buscala en Google, copiala y pegala acá. La recorto igual que la tuya. Usá fotos de la marca o de tu proveedor que tengas permiso para publicar.</p>
  <div class="fila"><a class="btn chico" id="e-goo" target="_blank" rel="noopener">1. Buscar en Google</a><button class="btn chico claro" type="button" data-pegar>2. Pegar la foto copiada</button><label class="btn chico claro" for="e-otra">Elegir una guardada<input id="e-otra" class="oculto" type="file" accept="image/*"></label></div><p class="nota" id="e-ref-e" role="status"></p><div class="cual" id="e-cual" role="group" aria-label="Con qué foto quedarte" hidden></div></div></details>
  <details class="todo ref"${p.atras ? ' open' : ''}><summary>Agregar foto de atrás</summary><div class="ref-p"><label for="e-det"><span>Foto de atrás <small>(opcional)</small></span><input id="e-det" type="file" accept="image/*"></label></div></details>
  <label class="todo" for="e-nom"><span>Nombre</span><input id="e-nom" maxlength="80" required list="e-lista" autocomplete="off" value="${esc(p.nombre)}"><datalist id="e-lista"></datalist></label>
  <label class="todo" for="e-mar"><span>Diseñador <small>(lo ubica en su marca; las réplicas no lo muestran)</small></span><input id="e-mar" maxlength="60" list="e-marcas" autocomplete="off" placeholder="Por ejemplo, Dior" value="${esc(p.marca || '')}"><datalist id="e-marcas">${ORDEN.map(m => `<option value="${esc(m)}">`).join('')}</datalist></label>
  <div class="todo" id="e-auto" role="status" hidden></div>
  <label for="e-sec"><span>Sección</span><select id="e-sec">${opciones(secs, p.seccion)}</select></label><label for="e-pre"><span>Precio en guaraníes</span><input id="e-pre" inputmode="numeric" required value="${p.precio || ''}"></label><label for="e-ant"><span>Precio de antes <small>(opcional, para ofertas)</small></span><input id="e-ant" inputmode="numeric" value="${p.precioAntes || ''}" aria-describedby="e-ant-n"></label><p class="nota todo" id="e-ant-n" role="status"></p>
  <label for="e-gen"><span>Para</span><select id="e-gen">${opciones(GENEROS, p.genero)}</select></label><label for="e-ml"><span>Mililitros <small>(opcional)</small></span><input id="e-ml" inputmode="numeric" value="${p.ml || ''}"></label>
  <label class="todo" for="e-des"><span>Descripción <small>(opcional)</small></span><textarea id="e-des" maxlength="600" placeholder="Podés pegar acá el texto de la marca o de tu proveedor: saco de ahí las notas">${esc(p.descripcion)}</textarea></label>
  <div class="todo fila"><button class="btn chico claro" type="button" data-ia>Completar la ficha con IA</button></div>
  <label class="todo" for="e-est2"><input type="checkbox" id="e-est2" ${p.estrella ? 'checked' : ''}>Mostrar en la portada <small>(hasta 4; si no marcás al menos 2, los elijo yo)</small></label>
  <label for="e-sal"><span>Notas de salida <small>(separadas por comas)</small></span><input id="e-sal" maxlength="120" placeholder="Bergamota, limón" value="${esc(p.salida)}"></label><label for="e-cor"><span>Notas de corazón</span><input id="e-cor" maxlength="120" placeholder="Rosa, jazmín" value="${esc(p.corazon)}"></label>
  <label for="e-fon"><span>Notas de fondo</span><input id="e-fon" maxlength="120" placeholder="Vainilla, almizcle" value="${esc(p.fondo)}"></label><label for="e-dur"><span>Cuánto dura <small>(opcional)</small></span><input id="e-dur" maxlength="40" placeholder="Unas 6 horas" value="${esc(p.dura)}"></label>
  <label for="e-sie"><span>Para sentirse</span><select id="e-sie">${opciones([['', 'Sin elegir'], ...ANIMOS], p.siente || '')}</select></label><label for="e-mom"><span>Mejor momento</span><select id="e-mom">${opciones([['', 'Sin elegir'], ...MOMENTOS], p.momento || '')}</select></label>
  <div class="todo notas-e" id="e-notas" aria-live="polite" hidden></div>
  <details class="todo elegir" id="e-ing"><summary>Elegir ingredientes tocando sus fotos</summary><div class="fila modos" role="group" aria-label="Dónde va">${[['e-sal', 'Salida'], ['e-cor', 'Corazón'], ['e-fon', 'Fondo']].map(([k, n], i) => `<button class="btn chico claro" type="button" data-en="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div><div class="ings"></div></details>
  <p class="error todo" role="alert"></p><div class="fila todo"><button class="btn" type="submit">Guardar</button>${id ? '<button class="enlace" type="button" data-borrar>Eliminar perfume</button>' : ''}</div></form>`, 'ancha');
  activarFotos(d);
  const est = t => { $('#e-est', d).textContent = t; }, vol = $('#e-vol', d), error = t => { $('.error', d).textContent = t; };
  const traer = async (c, ids) => { const f = ids.find(Boolean); if (!c.src && f) [c.src, c.sil] = await Promise.all([E.motor.foto(f), E.motor.silueta(f)]); };
  const cortar = async (c, cual, yo) => {
    est(`Recortando ${cual} en alta definición…`);
    try { const { recortar } = await import('./recorte.js'), r = await recortar(c.src); if (yo !== vez) return; c.sil = r; c.nueva = true; est(r ? 'Listo. Movelo con el dedo y tocalo para rociar. Si el recorte no quedó bien, tocá Recortar con pincel.' : `No distinguí el perfume en la foto de ${cual}. Marcalo con Recortar con pincel o probá con un fondo liso.`); return !!r; }
    catch (x) { console.error(x); if (yo === vez) est('No se pudo recortar solo. Podés marcarlo con Recortar con pincel.'); return false; }
  };
  // Completa las notas solo: por el nombre, o leyendo la etiqueta en la foto. Lo que ya escribió el administrador no se toca.
  let familia = p.familia || '', puesto = {}; const auto = $('#e-auto', d), CAMPOS = { 'e-sal': 'salida', 'e-cor': 'corazon', 'e-fon': 'fondo', 'e-sie': 'siente', 'e-mom': 'momento' };
  const completar = (c, C, porFoto) => {
    const poner = (i, v) => { const el = $('#' + i, d); if (!el.value.trim() || el.value === puesto[i]) { el.value = puesto[i] = v; } };
    if (porFoto) poner('e-nom', c.nombre); paso('ficha', 'listo'); marcaB = c.marca || ''; if (c.marca) poner('e-mar', normal(c.marca)); buscarEnGoogle(); if (porFoto) $('#e-ref', d).open = true; for (const [i, k] of Object.entries(CAMPOS)) poner(i, c[k]); poner('e-des', c.descripcion || C.describir(c, $('#e-sec', d).value !== 'disenador')); if (c.ml) poner('e-ml', String(c.ml)); if (c.dura) poner('e-dur', c.dura); if (!id) $('#e-gen', d).value = c.genero; familia = c.familia;
    auto.hidden = false; auto.innerHTML = `<b>${c.ia ? 'Lo reconocí: ' : porFoto ? 'Leí la etiqueta: ' : 'Lo conozco: '}${esc(c.nombre)}${c.marca ? ', de ' + esc(c.marca) : ''}.</b> ${c.seguro === false ? 'No estoy del todo seguro de la versión: comparalo con la caja. ' : ''}Completé la ficha. Revisala antes de guardar. <button class="enlace" type="button">Vaciar</button>`;
    $('button', auto).onclick = () => { for (const [i, v] of Object.entries(puesto)) if ($('#' + i, d).value === v) $('#' + i, d).value = ''; puesto = {}; familia = ''; auto.hidden = true; revisarNotas(); }; revisarNotas();
  };
  // Cada nota se muestra con su foto. Si alguna no tiene, se busca sola.
  let revisarNotas = () => {}; const NOTAS = ['e-sal', 'e-cor', 'e-fon'], textos = () => NOTAS.map(i => $('#' + i, d).value), sinNotas = () => !textos().some(x => x.trim());
  import('./buscanotas.js').then(N => { if (d.open) revisarNotas = N.tira($('#e-notas', d), textos); }).catch(e => console.warn('Notas:', e.message)); NOTAS.forEach(i => $('#' + i, d).addEventListener('change', () => revisarNotas()));
  // Desde el nombre o la descripción pegada. Solo llena lo que está vacío.
  let leido = ''; const desdeTexto = async pedido => {
    const nombre = $('#e-nom', d).value.trim(), marca = $('#e-mar', d).value.trim(), descripcion = $('#e-des', d).value.trim(), bt = $('[data-ia]', d); if (!nombre && !descripcion) return pedido && aviso2('Escribí el nombre o pegá una descripción y completo el resto.');
    if (!pedido && leido === nombre + descripcion) return; leido = nombre + descripcion; const [N, clave, C] = await Promise.all([import('./buscanotas.js'), E.motor.clave(), import('./catalogo.js')]), x = N.notasDeTexto(descripcion);
    for (const [i, k] of [['e-sal', 'salida'], ['e-cor', 'corazon'], ['e-fon', 'fondo']]) if (x[k] && !$('#' + i, d).value.trim()) $('#' + i, d).value = puesto[i] = x[k]; revisarNotas();
    if (!clave) return Object.keys(x).length ? aviso2('Tomé las notas de la descripción. Revisalas antes de guardar.') : pedido && aviso2('Para completar con IA hace falta tu clave gratuita de Google. Se pone una sola vez en “Pagos y envíos”.');
    bt.disabled = true; bt.textContent = 'Completando…'; aviso2('Leyendo y completando la ficha…');
    try { const { fichaConIA } = await import('./ia.js'), c = await fichaConIA(clave, { nombre, marca, descripcion }); if (!d.open) return; if (c.salida || c.corazon || c.fondo) completar({ ...c, nombre: nombre || c.nombre, genero: id ? c.genero : c.genero || $('#e-gen', d).value }, C, !nombre); else aviso2('No conozco sus notas. Escribilas o elegilas tocando las fotos de los ingredientes, más abajo.'); }
    catch (e) { aviso2(e.message); } finally { bt.disabled = false; bt.textContent = 'Completar la ficha con IA'; }
  };
  $('[data-ia]', d).onclick = () => desdeTexto(true); $('#e-des', d).addEventListener('change', e => { if (e.target.value.trim().length > 24 && e.target.value !== puesto['e-des'] && sinNotas()) desdeTexto(); });
  // Ingredientes con foto: tocar uno lo suma o lo saca del campo elegido.
  { const caja = $('#e-ing', d); let en = 'e-sal'; const pintar = N => { const l = N.separar($('#' + en, d).value).map(x => x.toLowerCase()); $$('.ings button', caja).forEach(b => b.setAttribute('aria-pressed', l.includes(b.dataset.i.toLowerCase()))); };
    caja.addEventListener('toggle', async () => { if (!caja.open) return; const N = await import('./notas.js'); if (!$('.ings', caja).children.length) $('.ings', caja).innerHTML = N.INGREDIENTES.map(n => `<button type="button" data-i="${esc(n)}" aria-pressed="false"><img src="${N.fotoNota(n)}" alt="" loading="lazy">${esc(n)}</button>`).join('');
      caja.onclick = e => { const m = e.target.closest('[data-en]'), b = e.target.closest('[data-i]'), el = $('#' + en, d); if (m) { en = m.dataset.en; $$('[data-en]', caja).forEach(x => x.setAttribute('aria-pressed', x === m)); } else if (b) { const l = N.separar(el.value), j = l.findIndex(x => x.toLowerCase() === b.dataset.i.toLowerCase()); if (j >= 0) l.splice(j, 1); else if ([...l, b.dataset.i].join(', ').length > 120 || l.length >= 8) return aviso('Ya hay muchas notas en ese lugar.'); else l.push(b.dataset.i); el.value = l.join(', '); revisarNotas(); } pintar(N); }; pintar(N); }); }
  import('./catalogo.js').then(C => {
    $('#e-lista', d).innerHTML = C.NOMBRES.map(n => `<option value="${esc(n)}">`).join(''); let ultimo = null;
    $('#e-nom', d).addEventListener('input', e => { const c = C.porNombre(e.target.value); if (c && c !== ultimo && (c.clave.length > 4 || C.NOMBRES.includes(e.target.value))) completar(c, C); ultimo = c; });
    $('#e-nom', d).addEventListener('change', e => { const c = C.porNombre(e.target.value, true); if (c && c !== ultimo) completar(c, C); else if (!c && e.target.value.trim() && !['e-sal', 'e-cor', 'e-fon'].some(i => $('#' + i, d).value.trim())) porNombreConIA(e.target.value.trim()); if (c) ultimo = c; });
    if (id && p.nombre && !p.salida && !p.corazon && !p.fondo) { const c = C.porNombre(p.nombre, true); if (c) completar(c, C); else E.motor.clave().then(k => { if (k && d.open && sinNotas()) desdeTexto(); }); }
  }).catch(e => console.warn('Catálogo:', e.message));
  const aviso2 = t => { auto.hidden = false; auto.textContent = t; }, generico = v => !v.trim() || /^img[ _]?\d+/i.test(v.trim());
  const paso = (k, est) => { const l = $(`[data-p=${k}]`, d); if (l) l.dataset.e = est; };
  const buscarEnGoogle = () => { $('#e-goo', d).href = 'https://www.google.com/search?udm=2&q=' + encodeURIComponent(`${$('#e-nom', d).value.trim() || 'perfume'} perfume frasco fondo blanco`); }; buscarEnGoogle(); $('#e-nom', d).addEventListener('change', () => { buscarEnGoogle(); if ($('#e-ref', d).open) buscarIguales(); });
  // Fotos del mismo perfume en una base abierta. Se elige con un toque y se recorta sola.
  let ultimaB = '', marcaB = ''; const buscarIguales = async () => {
    const n = $('#e-nom', d).value.trim(), av = $('#e-enc-e', d), ca = $('#e-enc', d); if (generico(n) || n + marcaB === ultimaB) return; ultimaB = n + marcaB; ca.replaceChildren(); av.textContent = `Buscando fotos de ${n}…`;
    try {
      const F = await import('./fotos.js'), l = await F.buscarFotos(n, marcaB); if (!d.open || ultimaB !== n + marcaB) return; av.textContent = l.length ? 'Tocá la que sea igual a tu frasco. Algunas muestran la caja.' : `No hay fotos libres de ${n}. Buscala en Google.`;
      ca.innerHTML = l.map((x, i) => `<button type="button" data-i="${i}"><img src="${esc(x.chica)}" alt="" loading="lazy" referrerpolicy="no-referrer"><span>${esc(x.nombre)}</span></button>`).join('');
      $$('button', ca).forEach(b => { b.onclick = async () => { const x = l[+b.dataset.i]; $$('button', ca).forEach(q => { q.disabled = true; }); refE('Bajando la foto…'); try { await traerOtra(await F.bajarFoto(x), x.fuente); } catch (e) { refE(e.message); } $$('button', ca).forEach(q => { q.disabled = false; }); }; });
    } catch (e) { console.warn('Fotos:', e.message); ultimaB = ''; av.textContent = 'El buscador de fotos no responde ahora. Probá con Google.'; }
  };
  $('#e-ref', d).addEventListener('toggle', e => { if (e.target.open) buscarIguales(); });
  // Reconoce el perfume y completa la ficha. Lo que ya escribió el administrador no se toca.
  const leerEtiqueta = async f => {
    const n = $('#e-nom', d); if (!generico(n.value)) return paso('ficha', 'listo'); paso('ficha', 'va');
    try {
      const [C, I, clave] = await Promise.all([import('./catalogo.js'), import('./ia.js'), E.motor.clave()]), c = await I.identificar(f, clave); if (!d.open) return;
      if (c?.nombre && generico(n.value)) { n.value = ''; completar(c, C, true); if (c.falla) $('b', auto).insertAdjacentText('beforebegin', c.falla + ' '); }
      else if (generico(n.value)) { paso('ficha', 'mal'); aviso2(`${c?.falla ? c.falla + ' ' : ''}No alcancé a reconocerlo en la foto. Escribí el nombre y completo el resto.`); }
    } catch (e) { console.warn('Reconocer:', e.message); paso('ficha', 'mal'); }
  };
  const porNombreConIA = async nombre => {
    const nada = 'No conozco sus notas. Escribilas o elegilas tocando las fotos de los ingredientes, más abajo: sin notas, la ficha muestra solo el perfume.', clave = await E.motor.clave(); await listo; if (!clave) return aviso2(nada); if (!del.src) return desdeTexto(true);
    aviso2('Buscando su ficha…'); try { const [C, I] = await Promise.all([import('./catalogo.js'), import('./ia.js')]), c = await I.reconocerConIA(del.archivo || del.src, clave, nombre); if (!d.open || $('#e-nom', d).value.trim() !== nombre) return; if (c?.salida || c?.corazon || c?.fondo) completar(c, C); else aviso2(nada); } catch (e) { aviso2(e.message + ' ' + nada); }
  };
  // Lo muestra tal como lo va a ver el cliente.
  const previa = async () => {
    const yo = ++vez; await traer(del, [p.hd, p.foto]); if (!sacarDet) await traer(det, [p.atrasHd, p.atras]); if (yo !== vez || !del.src) return;
    $('#e-3d', d).hidden = false; $('[data-ret=det]', d).hidden = $('[data-sacar]', d).hidden = !det.src;
    if (vol.checked) { if (!del.sil && !await cortar(del, 'adelante', yo)) { if (yo !== vez) return; vol.checked = false; } if (vol.checked && det.src && !det.sil) await cortar(det, 'atrás', yo); if (yo !== vez) return; }
    const V = await import('./viva.js'), frente = await V.recorte(del.src, vol.checked ? del.sil : null), atras = det.src && await V.recorte(det.src, vol.checked ? det.sil : null); if (yo !== vez) return;
    fin3d?.(); fin3d = await girar(d, $('#e-prev', d), null, { frente, atras });
  };
  const armar = () => { listo = previa().catch(x => console.error(x)); };
  if (p.foto) { armar(); if (/^img[ _]?\d+/i.test(p.nombre)) listo.then(() => del.src && leerEtiqueta(del.src)); }
  vol.onchange = armar;
  const elegir = (c, el) => async e => { const f = e.target.files[0]; if (!f) return; try {
    ++vez; error(''); if (el) { $('#e-pasos', d).hidden = false; paso('corte', 'va'); paso('hd', ''); paso('precio', entero($('#e-pre', d).value) ? 'listo' : ''); delete fotos.mia; } est('Buscando el perfume y recortándolo en alta definición. La primera vez puede tardar un minuto…'); const bt = $('[type=submit]', d); bt.disabled = true; let r; const rapida = el && await E.motor.clave(); if (rapida) leerEtiqueta(f); // con la IA se reconoce mientras se recorta
    try { r = await import('./estudio.js').then(m => m.estudio(f, t => { est(t); if (el && /^Mejorando/.test(t)) { paso('corte', 'listo'); paso('hd', 'va'); } })).catch(async x => { console.error(x); return { src: await achicar(f, 1600, 800000, .93), sil: null }; }); } finally { bt.disabled = false; }
    Object.assign(c, { src: r.src, sil: r.sil, nueva: true, archivo: f, fuente: '' }); vol.checked = true; if (el && fotos.otra) { fotos.mia = { src: r.src, sil: r.sil, archivo: f, fuente: '' }; cual.hidden = true; delete fotos.otra; }
    if (r.sil) est(r.chica ? 'Listo, pero el perfume sale chico en esta foto y puede verse borroso. Sacala más de cerca o subí la que salió directo de la cámara.' : 'Listo, en alta definición. Movelo con el dedo y tocalo para rociar. Si el recorte no quedó bien, tocá Recortar con pincel.'); if (el) { const i = new Image(); i.src = c.src; i.alt = ''; $('#e-prev .foto', d).replaceChildren(i); }
    if (!el) sacarDet = false; if (el) { paso('corte', r.sil ? 'listo' : 'mal'); paso('hd', r.hd ? 'listo' : 'mal'); } armar(); if (el && !rapida) leerEtiqueta(f); } catch (x) { error(x.message); } };
  $('#e-foto', d).onchange = elegir(del, true); $('#e-det', d).onchange = elegir(det, false);
  const fotos = {}, cual = $('#e-cual', d), refE = t => { $('#e-ref-e', d).textContent = t; };
  const usar = k => { Object.assign(del, fotos[k], { nueva: true }); vol.checked = !!fotos[k].sil; $$('button', cual).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); armar(); };
  const traerOtra = async (f, fuente = '') => {
    if (!f) return; const bt = $('[type=submit]', d); try {
      await listo; if (del.src && !fotos.mia) fotos.mia = { src: del.src, sil: del.sil, archivo: del.archivo, fuente: p.fuente || '' };
      bt.disabled = true; refE('Recortando la foto encontrada…'); const r = await import('./estudio.js').then(m => m.estudio(f, refE)); if (!d.open) return; if (!r.sil) return refE('No distinguí el frasco en esa foto. Probá con otra, de frente y con fondo liso.');
      fotos.otra = { src: r.src, sil: r.sil, archivo: f, fuente }; const V = await import('./viva.js'), v = async (k, n) => fotos[k] ? `<button type="button" data-k="${k}"><img src="${(await V.recorte(fotos[k].src, fotos[k].sil)).url}" alt="">${n}</button>` : '';
      cual.innerHTML = await v('mia', 'Tu foto') + await v('otra', 'La encontrada'); cual.hidden = false; $$('button', cual).forEach(b => { b.onclick = () => usar(b.dataset.k); }); usar('otra'); refE(r.chica ? 'Es chica y puede verse borrosa. Buscá una más grande si podés.' : 'Lista. Tocá la que quieras dejar.'); paso('corte', 'listo'); if (generico($('#e-nom', d).value)) leerEtiqueta(f);
    } catch (x) { console.error(x); refE(x.message || 'No pude leer esa foto.'); } finally { bt.disabled = false; } };
  $('#e-otra', d).onchange = e => { const f = e.target.files[0]; e.target.value = ''; traerOtra(f); };
  $('[data-pegar]', d).onclick = async () => { try { for (const i of await navigator.clipboard.read()) { const t = i.types.find(x => x.startsWith('image/')); if (t) return traerOtra(await i.getType(t)); } refE('No hay ninguna foto copiada. Mantené apretada la foto en Google y tocá Copiar.'); } catch { refE('El navegador no me dejó pegar. Guardá la foto y usá “Elegir una guardada”.'); } };
  d.addEventListener('paste', e => { const f = [...(e.clipboardData?.files || [])].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); traerOtra(f); } });
  const verOferta = () => { error(''); const p = { precio: entero($('#e-pre', d).value), precioAntes: entero($('#e-ant', d).value) }; $('#e-ant-n', d).textContent = !p.precioAntes ? 'Usalo en Black Friday u otra promoción: se muestra tachado al lado del precio de ahora. Vacío, se ve solo el precio normal.' : enOferta(p) ? `Se va a ver: antes ${gs(p.precioAntes)}, ahora ${gs(p.precio)}, ${baja(p)}% menos.` : 'El precio de antes tiene que ser mayor que el de ahora.'; }; $('#e-ant', d).oninput = $('#e-pre', d).oninput = verOferta; verOferta();
  $('#e-pre', d).addEventListener('input', e => paso('precio', entero(e.target.value) ? 'listo' : ''));
  $('[data-sacar]', d).onclick = () => { Object.assign(det, cara()); sacarDet = true; $('#e-det', d).value = ''; armar(); };
  $$('[data-ret]', d).forEach(b => { b.onclick = async () => { const c = b.dataset.ret === 'del' ? del : det; await listo; if (!c.src) return; const { retocar } = await import('./retoque.js'), r = await retocar(c.src, c.sil, c.archivo); if (r) { c.sil = r.sil; if (r.src) c.src = r.src; c.nueva = true; vol.checked = true; armar(); } }; });
  $('form', d).onsubmit = async e => {
    e.preventDefault(); const bt = $('[type=submit]', d), v = i => $('#' + i, d).value.trim();
    if (!v('e-nom')) return; if (!entero(v('e-pre'))) return error('Escribí el precio.'); if (v('e-ant') && entero(v('e-ant')) <= entero(v('e-pre'))) return error('El precio de antes tiene que ser mayor que el de ahora. Si no hay oferta, dejalo vacío.');
    bt.disabled = true; bt.textContent = 'Guardando…'; await listo;
    try {
      const nuevo = { id: id || nuevoId(), nombre: v('e-nom'), marca: normal(v('e-mar')), seccion: v('e-sec'), genero: v('e-gen'), ml: entero(v('e-ml')), precio: entero(v('e-pre')), precioAntes: entero(v('e-ant')), descripcion: v('e-des'), volumen: vol.checked && !!del.sil, dorsoAuto: false, estrella: $('#e-est2', d).checked, salida: v('e-sal'), corazon: v('e-cor'), fondo: v('e-fon'), dura: v('e-dur'), siente: v('e-sie'), momento: v('e-mom'), familia, corte: del.nueva ? 2 : p.corte || 0, fuente: del.fuente ?? p.fuente ?? '' };
      IDS.forEach(k => { nuevo[k] = p[k] || ''; }); if (sacarDet) nuevo.atras = nuevo.atrasHd = '';
      if (del.nueva && del.src) [nuevo.foto, nuevo.hd] = await subirCara(del.src, del.sil);
      if (det.nueva && det.src) [nuevo.atras, nuevo.atrasHd] = await subirCara(det.src, det.sil);
      nuevo.etiqueta = nuevo.etiqueta2 = '';
      const viejas = Object.fromEntries(IDS.map(k => [k, p[k]]));
      if (await guardar(t => { const y = buscar(t, nuevo.id); if (y) Object.assign(y, nuevo); else t.productos.unshift({ ...nuevo, disponible: true }); })) { borrarFotos(viejas, nuevo); const l = textos(); d.close(); import('./buscanotas.js').then(N => N.guardarNotas(l)).then(n => { if (n) aviso(n === 1 ? 'La foto de la nota nueva ya está en la tienda' : `Las fotos de ${n} notas nuevas ya están en la tienda`); }).catch(e => { console.error(e); aviso('El perfume quedó guardado, pero no pude subir la foto de una nota.'); }); }
    } catch (x) { console.error(x); error('No se pudo subir la foto.'); }
    bt.disabled = false; bt.textContent = 'Guardar';
  };
  const b = $('[data-borrar]', d); if (b) b.onclick = async () => {
    const en = E.t.packs.filter(k => k.productos.includes(id)).length;
    if (!await confirmar(`¿Eliminar ${p.nombre}?${en ? ` También sale de ${en === 1 ? '1 pack' : en + ' packs'}, que quedan pausados.` : ''}`, 'Eliminar')) return;
    if (await guardar(t => { t.productos = t.productos.filter(x => x.id !== id); t.packs.forEach(k => { if (k.productos.includes(id)) { k.productos = k.productos.filter(x => x !== id); k.activo = false; } }); }, 'Perfume eliminado')) { borrarFotos(p); d.close(); }
  };
}
async function subirVarias(files) {
  const d = ventana(`<h2>Subir ${files.length} fotos</h2><p class="nota">Creo un perfume por foto: recorto el frasco, lo reconozco y completo su ficha. Después revisás y ponés los precios; sin precio se ven con “Consultar precio”. Dejá esta pantalla abierta.</p><label for="v-sec"><span>Sección</span><select id="v-sec">${opciones(secs, filtro.sec || 'disenador')}</select></label><p id="v-est" class="nota" role="status"></p><button class="btn" type="button" id="v-ok">Subir</button>`, 'chica');
  $('#v-ok', d).onclick = async e => {
    e.target.disabled = true; const sec = $('#v-sec', d).value, ps = [], clave = await E.motor.clave(), [I, C] = await Promise.all([import('./ia.js'), import('./catalogo.js')]); let mal = 0, sinCorte = 0, conocidos = 0;
    for (const [i, f] of files.entries()) {
      $('#v-est', d).textContent = `Recortando y mejorando ${i + 1} de ${files.length}…`;
      try {
        const M = await import('./estudio.js'), { src, sil } = await M.estudio(f); if (!sil) sinCorte++;
        $('#v-est', d).textContent = `Reconociendo ${i + 1} de ${files.length}…`; const c = await I.identificar(f, clave).catch(() => null), si = c?.nombre; if (si) conocidos++;
        const [foto, hd] = await subirCara(src, sil);
        ps.push({ id: nuevoId(), nombre: si || f.name.replace(/\.\w+$/, '').replace(/[_-]+/g, ' ').slice(0, 80) || 'Perfume', seccion: sec, genero: si ? c.genero : 'Unisex', ml: c?.ml || 0, precio: 0, descripcion: si ? c.descripcion || C.describir(c, sec !== 'disenador') : '', ...(si && { salida: c.salida, corazon: c.corazon, fondo: c.fondo, familia: c.familia, siente: c.siente, momento: c.momento, dura: c.dura || '' }), foto, hd, atras: '', atrasHd: '', volumen: !!sil, disponible: true, corte: 2 });
      } catch { mal++; }
    }
    if (ps.length) await guardar(t => t.productos.unshift(...ps), `${ps.length} perfumes creados, ${conocidos} con su ficha completa${sinCorte ? `, ${sinCorte} sin recortar` : ''}${mal ? `, ${mal} no se pudieron leer` : ''}`); else aviso('No se pudo subir ninguna foto.');
    d.close();
  };
}

// ---------- packs ----------
const vPacks = () => SECCIONES.map(s => {
  const c = E.t.perso[s.id];
  return `<section class="bloque"><div class="barra"><h3 style="font-size:22px;margin-right:auto">${s.nombre}</h3><button class="btn chico" type="button" data-npack="${s.id}">Crear pack</button></div>
  ${NIVELES.flatMap(n => E.t.packs.filter(k => k.seccion === s.id && k.nivel === n.id)).map(k => `<div class="reg"><span class="${k.nivel}" style="width:44px;height:44px;border-radius:50%"></span><div><b>${esc(k.nombre)}</b><small>${esc(k.productos.map(i => buscar(E.t, i)?.nombre).filter(Boolean).join(', '))}</small>${k.activo && !packListo(E.t, k) ? '<small style="color:#a80030">No se ve en la tienda: un perfume no está a la venta</small>' : ''}</div><span class="precio">${gs(k.precio)}</span><label><input type="checkbox" data-pact="${esc(k.id)}" ${k.activo ? 'checked' : ''}>A la venta</label><button class="btn chico claro" type="button" data-epack="${esc(k.id)}">Editar</button></div>`).join('') || '<p class="nada">No hay packs en esta sección.</p>'}
  <form class="barra" data-perso="${s.id}" style="margin-top:16px;align-items:end"><label style="padding-bottom:12px"><input type="checkbox" name="activo" ${c.activo ? 'checked' : ''}>Pack personalizable</label>${[['min', 'Mínimo'], ['max', 'Máximo'], ['descuento', 'Descuento %']].map(([k, n]) => `<label style="width:110px"><span>${n}</span><input name="${k}" id="pz-${s.id}-${k}" inputmode="numeric" value="${c[k]}"></label>`).join('')}<button class="btn claro" type="submit">Guardar</button></form></section>`;
}).join('');
function fPack(sec, id) {
  const k = id ? E.t.packs.find(x => x.id === id) : { nivel: 'bronce', nombre: '', productos: [], precio: '', activo: true };
  const ps = E.t.productos.filter(p => p.seccion === sec && p.precio > 0).sort((a, b) => a.precio - b.precio);
  const nom = n => `Pack ${NIVELES.find(x => x.id === n).nombre} ${nombreSeccion(sec)}`;
  const d = ventana(`<h2>${id ? 'Editar' : 'Crear'} pack de ${nombreSeccion(sec)}</h2><form><div class="campos"><label for="k-niv"><span>Nivel</span><select id="k-niv">${opciones(NIVELES.map(n => [n.id, n.nombre]), k.nivel)}</select></label><label for="k-nom"><span>Nombre</span><input id="k-nom" maxlength="80" required value="${esc(k.nombre || nom(k.nivel))}"></label>
  <label for="k-n"><span>Cantidad de perfumes</span><input id="k-n" inputmode="numeric" value="${k.productos.length || 3}"></label><label for="k-des"><span>Descuento %</span><input id="k-des" inputmode="numeric" value="10"></label></div>
  <p class="nota">Bronce toma los más baratos, Plata los del medio y Oro los más caros. Después podés cambiar cualquiera a mano.</p><button class="btn claro" type="button" id="k-auto">Armar automáticamente</button>
  <h3>Perfumes, de menor a mayor precio</h3><div class="lista">${ps.map(p => `<label><input type="checkbox" value="${esc(p.id)}" ${k.productos.includes(p.id) ? 'checked' : ''}><b>${esc(p.nombre)}</b><small>${precioDe(p)}${comprable(p) ? '' : ', no está a la venta'}</small></label>`).join('') || 'Primero cargá perfumes en esta sección.'}</div>
  <div class="campos" style="margin-top:16px"><label for="k-pre"><span>Precio del pack en guaraníes</span><input id="k-pre" inputmode="numeric" required value="${k.precio}"></label><p id="k-sum" style="align-self:end;padding-bottom:12px"></p></div>
  <p class="error" role="alert"></p><div class="fila"><button class="btn" type="submit">Guardar</button>${id ? '<button class="enlace" type="button" data-borrar>Eliminar pack</button>' : ''}</div></form>`, 'ancha');
  const el = () => $$('.lista input:checked', d).map(i => buscar(E.t, i.value)).filter(Boolean), v = i => $('#' + i, d).value.trim();
  const sumar = () => { const e = el(); $('#k-sum', d).textContent = `${e.length} elegidos. Por separado: ${gs(suma(e))}`; };
  const precio = () => { $('#k-pre', d).value = conDescuento(suma(el()), Math.min(90, entero(v('k-des')))); };
  $('.lista', d).onchange = () => { sumar(); precio(); }; $('#k-des', d).oninput = precio; sumar();
  $('#k-niv', d).onchange = e => { if (NIVELES.some(n => nom(n.id) === v('k-nom'))) $('#k-nom', d).value = nom(e.target.value); };
  $('#k-auto', d).onclick = () => { const ids = sugerirPack(E.t, sec, v('k-niv'), entero(v('k-n')) || 3).map(p => p.id); $$('.lista input', d).forEach(i => { i.checked = ids.includes(i.value); }); sumar(); precio(); };
  $('form', d).onsubmit = async e => {
    e.preventDefault(); const productos = el().map(p => p.id);
    if (!productos.length || !entero(v('k-pre')) || !v('k-nom')) { $('.error', d).textContent = 'Elegí los perfumes, el nombre y el precio.'; return; }
    const n = { id: id || nuevoId(), seccion: sec, nivel: v('k-niv'), nombre: v('k-nom'), productos, precio: entero(v('k-pre')) };
    if (await guardar(t => { const y = t.packs.find(x => x.id === n.id); if (y) Object.assign(y, n); else t.packs.push({ ...n, activo: true }); })) d.close();
  };
  const b = $('[data-borrar]', d); if (b) b.onclick = async () => { if (await confirmar(`¿Eliminar ${k.nombre}?`, 'Eliminar') && await guardar(t => { t.packs = t.packs.filter(x => x.id !== id); }, 'Pack eliminado')) d.close(); };
}

// ---------- ajustes ----------
const CUENTA = [['banco', 'Banco o billetera'], ['titular', 'Titular'], ['numero', 'Número de cuenta'], ['documento', 'CI o RUC'], ['alias', 'Alias']];
const fCuenta = (c = {}) => `<fieldset class="campos" style="border:1px solid var(--linea);border-radius:8px;padding:16px;margin:0 0 12px">${CUENTA.map(([k, n]) => `<label><span>${n}</span><input data-c="${k}" maxlength="80" value="${esc(c[k])}"></label>`).join('')}<button class="enlace" type="button" data-qcuenta style="align-self:end">Quitar cuenta</button></fieldset>`;
function vAjustes() {
  const a = E.t.ajustes;
  return `<form id="f-aj" style="max-width:760px"><h3 style="margin-bottom:12px">Cuentas para recibir transferencias</h3><div id="cuentas">${(a.cuentas.length ? a.cuentas : [{}]).map(fCuenta).join('')}</div><button class="btn claro" type="button" data-mcuenta>Agregar otra cuenta</button>
  <div class="campos" style="margin:26px 0"><label for="a-wa"><span>WhatsApp de la tienda</span><input id="a-wa" type="tel" placeholder="0981 000 000" value="${esc(a.whatsapp)}"></label><label for="a-ig"><span>Usuario de Instagram</span><input id="a-ig" value="${esc(a.instagram)}"></label>
  <label for="a-nom"><span>Nombre de la tienda</span><input id="a-nom" maxlength="60" required value="${esc(a.nombre)}"></label><label for="a-env"><span>Envío a ubicación en Gs. <small>(0 es gratis, vacío es a coordinar)</small></span><input id="a-env" inputmode="numeric" value="${a.envio ?? ''}"></label>
  <label class="todo" for="a-tra"><span>Transportadoras, una por renglón</span><textarea id="a-tra" rows="5">${esc(a.transportadoras.join('\n'))}</textarea></label></div><p class="error" role="alert"></p><button class="btn" type="submit">Guardar cambios</button></form>
  <form id="f-ia" hidden style="max-width:760px;margin-top:44px"><h3>Reconocer perfumes con IA</h3><p class="nota">Con una clave gratuita de Google, al subir una foto se reconoce cualquier perfume y se completa su ficha. Sin clave, solo reconozco los más conocidos leyendo la etiqueta. La foto que subís se le envía a Google.</p>
  <ol class="nota"><li>Entrá a <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> con tu cuenta.</li><li>Tocá Crear clave de API y copiala. No hace falta cargar una tarjeta.</li><li>Pegala acá y guardá.</li></ol>
  <label for="i-cla"><span>Clave de Google</span><input id="i-cla" type="password" autocomplete="off" spellcheck="false" maxlength="200" placeholder="Pegala acá"></label><p class="nota" id="i-est" role="status"></p><button class="btn claro" type="submit">Probar y guardar</button></form>`;
}

panel.addEventListener('click', async e => {
  const b = e.target.closest('button'), d = b?.dataset; if (!b) return;
  if (d.tab) { tab = d.tab; tabs(); cuerpo(); }
  else if (d.rap) { const x = $('textarea', b.closest('form')); x.value = d.rap; x.focus(); }
  else if (d.qped) {
    const p = pedidos.find(x => x.id === d.qped), listo = ['entregado', 'cancelado'].includes(p.estado);
    if (!await confirmar(`${listo ? '' : 'Este pedido todavía no está entregado. '}¿Borrar el pedido ${p.codigo} de ${p.nombre} ${p.apellido}? Se borran también el comprobante y el seguimiento, y no se puede recuperar.`, 'Borrar pedido')) return;
    b.disabled = true; intentados.add(p.id);
    try { await E.motor.borrarPedido(p); aviso('Pedido borrado'); } catch (x) { console.error(x); b.disabled = false; aviso('No se pudo borrar el pedido. Revisá la conexión.'); }
  }
  else if (d.qnota) { const p = pedidos.find(x => x.codigo === d.cod); b.disabled = true; try { await E.motor.anotar(p, s => { s.pasos.splice(+d.qnota, 1); }); aviso('Nota borrada'); } catch (x) { console.error(x); b.disabled = false; aviso('No se pudo borrar.'); } }
  else if ('salir' in d) { cortar?.(); cortarSeg?.(); cortar = cortarSeg = null; segs = {}; segListo = false; intentados.clear(); pedidos = null; await E.motor.salir(); }
  else if (d.comp) verComprobante(d.comp);
  else if ('nuevo' in d) fProducto(); else if (d.editar) fProducto(d.editar);
  else if (d.npack) fPack(d.npack); else if (d.epack) fPack(E.t.packs.find(k => k.id === d.epack).seccion, d.epack);
  else if ('mcuenta' in d) $('#cuentas').insertAdjacentHTML('beforeend', fCuenta());
  else if ('qcuenta' in d) b.closest('fieldset').remove();
});
panel.addEventListener('keydown', e => { if (e.target.htmlFor === 'varias' && /Enter| /.test(e.key)) { e.preventDefault(); $('#varias').click(); } });
panel.addEventListener('input', e => { if (e.target.id === 'f-q') { filtro.q = e.target.value; pintarLista(); } if (e.target.id === 'f-ped') { buscaPed = e.target.value; const a = document.createElement('div'); a.innerHTML = vPedidos(); $('#peds').replaceWith($('#peds', a)); } });
panel.addEventListener('change', async e => {
  const x = e.target, d = x.dataset;
  if (x.id === 'f-sec') { filtro.sec = x.value; pintarLista(); }
  else if (x.id === 'varias') { const fs = [...x.files]; x.value = ''; if (fs.length) subirVarias(fs); }
  else if (d.precio) guardar(t => { const p = buscar(t, d.precio); if (p) p.precio = entero(x.value); });
  else if (d.disp) guardar(t => { const p = buscar(t, d.disp); if (p) p.disponible = x.checked; });
  else if (d.pact) guardar(t => { const k = t.packs.find(y => y.id === d.pact); if (k) k.activo = x.checked; });
  else if (d.estado) try { const v = await E.motor.estadoPedido(pedidos.find(p => p.id === d.estado), x.value); aviso(v ? 'Estado actualizado: el cliente ya lo ve' : 'Estado actualizado, pero el seguimiento no está activo'); } catch { aviso('No se pudo cambiar el estado.'); }
});
panel.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target;
  if (f.dataset.nota) {
    const p = pedidos.find(x => x.id === f.dataset.nota), x = $('textarea', f), nota = x.value.trim(), bt = $('[type=submit]', f); if (!nota) return; bt.disabled = true;
    try { await E.motor.anotar(p, s => { s.pasos.push({ nota, estado: s.estado, fecha: Date.now() }); }); x.value = ''; aviso('Nota publicada: el cliente ya la ve'); } catch (er) { console.error(er); aviso('No se pudo publicar la nota. Revisá que las reglas nuevas estén publicadas en Firebase.'); }
    bt.disabled = false; return;
  }
  if (f.dataset.perso) {
    const n = k => entero(f.elements[k].value), min = Math.max(2, n('min')), max = Math.min(50, Math.max(min, n('max')));
    return guardar(t => { t.perso[f.dataset.perso] = { activo: f.elements.activo.checked, min, max, descuento: Math.min(90, n('descuento')) }; });
  }
  if (f.id === 'f-ia') {
    const k = $('#i-cla').value.trim(), es = $('#i-est'), bt = $('[type=submit]', f); bt.disabled = true; es.textContent = k ? 'Probando la clave…' : 'Quitando la clave…';
    try { if (k) await (await import('./ia.js')).probarClave(k); const todos = await E.motor.guardarClave(k); $('#i-cla').value = ''; es.textContent = !k ? 'Clave quitada.' : todos ? 'Listo: la IA quedó activada.' : 'Listo, activada en este equipo. Para usarla en los demás, publicá las reglas nuevas de Firebase.'; } catch (x) { console.error(x); es.textContent = x.message; }
    bt.disabled = false; return;
  }
  const v = i => $('#' + i).value.trim(), er = $('.error', f); er.textContent = '';
  if (v('a-wa') && !telefonoValido(v('a-wa'))) { er.textContent = 'El WhatsApp tiene que ser un celular del Paraguay, por ejemplo 0981 000 000.'; return; }
  const cuentas = $$('#cuentas fieldset').map(s => Object.fromEntries($$('[data-c]', s).map(i => [i.dataset.c, i.value.trim()]))).filter(c => c.numero || c.alias);
  guardar(t => { Object.assign(t.ajustes, { nombre: v('a-nom') || 'Parfums Fragancia', whatsapp: telefono(v('a-wa')), instagram: v('a-ig').replace(/^@/, ''), envio: v('a-env') === '' ? null : entero(v('a-env')), transportadoras: [...new Set(v('a-tra').split('\n').map(s => s.trim().slice(0, 80)).filter(Boolean))], cuentas }); });
});
