import { E, lineas, guardarCarrito } from './app.js';
import { CONTORNO, CIUDADES } from './paraguay.js';
import { $, $$, DEPARTAMENTOS, esc, gs, opciones, ventana, aviso, copiar, achicar, nuevoId, telefono, telefonoValido, enlaceWa, enlaceMapa, enlaceSeguir } from './util.js';
import { recordar } from './seguir.js';
// El mapa pesa bastante y solo se usa al pagar: se trae recién ahí.
let conMapa = null; const traerMapa = () => conMapa ||= new Promise((ok, mal) => { const c = document.createElement('link'), s = document.createElement('script'); c.rel = 'stylesheet'; c.href = 'lib/leaflet.css'; s.src = 'lib/leaflet.js'; s.onload = ok; s.onerror = () => { conMapa = null; mal(new Error('no cargó')); }; document.head.append(c, s); });

// Rectángulo que contiene al Paraguay (incluye algo de los países vecinos; el departamento lo elige el cliente).
const enParaguay = u => u.lat > -27.7 && u.lat < -19.2 && u.lng > -62.7 && u.lng < -54.2;
const borrador = () => { try { return JSON.parse(localStorage.getItem('parfums.cliente')) || {}; } catch { return {}; } };

const enMarco = window.top !== window; // vista previa: el navegador no comparte la ubicación

export function abrirPago() {
  const a = E.t.ajustes, b = borrador();
  let ubi = null, comp = null, mapa, marca;
  const items = lineas().map(({ l, r }) => ({ tipo: l.tipo, id: l.id, ids: l.ids || [], nombre: r.nombre, detalle: r.detalle, precio: r.precio, cant: l.cant }));
  const total = items.reduce((s, i) => s + i.precio * i.cant, 0);
  const cuenta = c => `<div class="cuenta">${[['Banco', c.banco], ['Titular', c.titular], ['Cuenta', c.numero], ['CI o RUC', c.documento], ['Alias', c.alias]].filter(x => x[1]).map(([n, v]) => `<div><span>${n}: <b>${esc(v)}</b></span>${/Cuenta|RUC|Alias/.test(n) ? `<button class="enlace" type="button" data-copia="${esc(v)}">Copiar</button>` : ''}</div>`).join('')}</div>`;
  const d = ventana(`<h2>Datos y pago</h2><form id="f-pago" novalidate>
  <h3>Tus datos</h3><div class="campos">
    <label for="p-nombre"><span>Nombre</span><input id="p-nombre" name="nombre" maxlength="60" autocomplete="given-name" required value="${esc(b.nombre)}"></label>
    <label for="p-apellido"><span>Apellido</span><input id="p-apellido" name="apellido" maxlength="60" autocomplete="family-name" required value="${esc(b.apellido)}"></label>
    <label for="p-tel"><span>WhatsApp</span><input id="p-tel" name="telefono" type="tel" maxlength="20" placeholder="0981 000 000" autocomplete="tel" required value="${esc(b.telefono)}"></label>
    <label for="p-doc"><span>Cédula o RUC <small>(opcional)</small></span><input id="p-doc" name="documento" maxlength="20" value="${esc(b.documento)}"></label></div>
  <h3>Entrega</h3><div class="elige">
    <label><input type="radio" name="entrega" value="ubicacion" checked><b>A mi ubicación</b><br><small>Marcás el punto exacto en el mapa</small></label>
    <label><input type="radio" name="entrega" value="transportadora" ${a.transportadoras.length ? '' : 'disabled'}><b>Por transportadora</b><br><small>${a.transportadoras.length ? 'Coordinás el envío por WhatsApp' : 'No disponible por ahora'}</small></label></div>
  <div id="con-mapa"><p class="nota">Tocá “Usar mi ubicación” o marcá el lugar en el mapa. Podés arrastrar el punto para corregirlo.</p>
    <button class="btn claro" type="button" id="mi-ubi">Usar mi ubicación</button><div id="mapa"></div><p id="ubi-txt" role="status">Todavía no marcaste el lugar.</p></div>
  <div class="campos" style="margin-top:14px">
    <label class="todo" id="con-trans" for="p-trans" hidden><span>Transportadora</span><select id="p-trans" name="transportadora"><option value="">Elegí una</option>${opciones(a.transportadoras)}</select></label>
    <label for="p-dep"><span>Departamento</span><select id="p-dep" name="departamento" required><option value="">Elegí uno</option>${opciones(DEPARTAMENTOS, b.departamento)}</select></label>
    <label for="p-ciu"><span>Ciudad</span><input id="p-ciu" name="ciudad" maxlength="80" required value="${esc(b.ciudad)}"></label>
    <label class="todo" for="p-ref"><span>Dirección o referencia <small>(opcional)</small></span><textarea id="p-ref" name="referencia" maxlength="400" placeholder="Casa blanca frente a la plaza">${esc(b.referencia)}</textarea></label></div>
  <h3>Pago por transferencia</h3>
  <p class="total"><span>Perfumes</span><span>${gs(total)}</span></p><p class="total"><span>Envío</span><span id="p-envio"></span></p><p class="total fin"><span>Total a transferir</span><span id="p-total"></span></p>
  ${a.cuentas.length ? a.cuentas.map(cuenta).join('') : '<p class="nota">La tienda todavía no cargó su cuenta. Consultá por WhatsApp antes de transferir.</p>'}
  <p class="nota" id="nota-pago"></p>
  <div class="campos"><label for="p-comp"><span>Foto o PDF del comprobante</span><input id="p-comp" type="file" required accept="image/*,application/pdf"></label>
    <label for="p-op"><span>Número de operación <small>(opcional)</small></span><input id="p-op" name="operacion" maxlength="60"></label></div>
  <img class="prev" id="p-prev" alt="Comprobante elegido" hidden>
  <p class="error" role="alert"></p><button class="btn ancho" type="submit">Enviar pedido</button>
  <p class="nota">Tus datos y tu ubicación los ve solamente la tienda, para entregar tu pedido.</p></form>`);
  const f = $('form', d), campo = n => f.elements[n].value.trim(), error = t => { $('.error', d).textContent = t; };
  const porMapa = () => f.elements.entrega.value === 'ubicacion';
  const envio = () => porMapa() ? a.envio : null;

  function marcar(u, acerca) {
    if (!enParaguay(u)) return error('Ese lugar está fuera del Paraguay. Por ahora enviamos solo dentro del país.');
    error(''); ubi = { lat: +u.lat.toFixed(6), lng: +u.lng.toFixed(6) };
    $('#ubi-txt', d).innerHTML = `Lugar marcado. <a href="${enlaceMapa(ubi)}" target="_blank" rel="noopener">Comprobarlo en Google Maps</a>`;
    if (!mapa) return;
    if (!marca) { marca = L.marker(ubi, { draggable: true, icon: L.divIcon({ className: '', html: '<i class="pin"></i>', iconSize: [26, 26], iconAnchor: [13, 30] }) }).addTo(mapa); marca.on('dragend', () => { const antes = ubi; marcar(marca.getLatLng()); marca.setLatLng(ubi || antes); }); }
    marca.setLatLng(ubi); if (acerca) mapa.setView(ubi, 17);
  }
  traerMapa().then(() => {
    if (!d.open || !$('#mapa', d)) return;
    mapa = L.map($('#mapa', d)).setView([-25.3, -57], 7);
    let fallo = false;
    // Base propia: se ve siempre. Las calles se dibujan encima cuando cargan.
    mapa.createPane('base').style.zIndex = 100;
    L.polygon(CONTORNO, { pane: 'base', color: '#6b1d4b', weight: 2, fillColor: '#fff', fillOpacity: 1, interactive: false }).addTo(mapa);
    const nombres = L.layerGroup(CIUDADES.map(([n, a, b]) => L.circleMarker([a, b], { pane: 'base', radius: 4, color: '#6b1d4b', fillOpacity: 1, interactive: false }).bindTooltip(n, { permanent: true, direction: 'right', className: 'ciudad' }))).addTo(mapa);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' })
      .on('tileerror', () => { if (fallo) return; fallo = true; if (!ubi) $('#ubi-txt', d).textContent = 'No cargaron las calles. Acercá el mapa, marcá tu zona y escribí la dirección abajo.'; })
      .on('tileload', () => nombres.remove()).addTo(mapa);
    mapa.on('click', e => marcar(e.latlng));
    setTimeout(() => mapa.invalidateSize(), 60);
    d.addEventListener('close', () => mapa.remove()); if (ubi) marcar(ubi, true);
  }).catch(e => console.warn('Mapa:', e.message));
  $('#mi-ubi', d).onclick = e => {
    const bt = e.currentTarget;
    if (!navigator.geolocation) return error('Este navegador no comparte la ubicación. Marcá el lugar en el mapa.');
    bt.disabled = true; bt.textContent = 'Buscando tu ubicación…';
    const fin = () => { bt.disabled = false; bt.textContent = 'Usar mi ubicación'; };
    const pedir = fino => navigator.geolocation.getCurrentPosition(p => { fin(); marcar({ lat: p.coords.latitude, lng: p.coords.longitude }, true); if (p.coords.accuracy > 200) aviso('La señal es aproximada. Corregí el punto en el mapa.'); },
      x => { if (fino && x.code !== 1) return pedir(false); fin(); error(enMarco ? 'La vista previa no permite leer tu ubicación; en la página publicada sí. Por ahora marcá el lugar en el mapa.' : x.code === 1 ? 'No diste permiso para ver tu ubicación. Activala en el navegador o marcá el lugar en el mapa.' : 'No pudimos encontrar tu ubicación. Marcá el lugar en el mapa.'); },
      { enableHighAccuracy: fino, timeout: 12000, maximumAge: 60000 });
    pedir(true);
  };
  function modo() {
    const m = porMapa(), e = envio();
    $('#con-mapa', d).hidden = !m; $('#con-trans', d).hidden = m;
    if (m) mapa?.invalidateSize();
    $('#p-envio', d).textContent = !m ? 'A coordinar por WhatsApp' : e == null ? 'A coordinar' : e ? gs(e) : 'Gratis';
    $('#p-total', d).textContent = gs(total + (e || 0));
    $('#nota-pago', d).textContent = 'Transferí el total a esta cuenta y subí el comprobante. Sin comprobante no se puede enviar el pedido.' + (m ? '' : ' El costo del envío lo coordinás después por WhatsApp.');
  }
  f.addEventListener('change', async e => {
    if (e.target.name === 'entrega') modo();
    if (e.target.id !== 'p-comp') return;
    const file = e.target.files[0], pv = $('#p-prev', d); comp = null; pv.hidden = true; error('');
    if (!file) return;
    try {
      if (file.type === 'application/pdf') {
        if (file.size > 650000) throw new Error('El PDF es muy pesado. Subí una captura de pantalla del comprobante.');
        comp = await new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = mal; r.readAsDataURL(file); });
      } else { comp = await achicar(file, 1400, 500000); pv.src = comp; pv.hidden = false; }
    } catch (x) { e.target.value = ''; error(x.message || 'No pude leer el archivo.'); }
  });
  f.addEventListener('input', () => { try { localStorage.setItem('parfums.cliente', JSON.stringify(Object.fromEntries(['nombre', 'apellido', 'telefono', 'documento', 'departamento', 'ciudad', 'referencia'].map(n => [n, campo(n)])))); } catch {} });
  $$('[data-copia]', d).forEach(x => { x.onclick = () => copiar(x.dataset.copia); });

  f.onsubmit = async ev => {
    ev.preventDefault();
    const m = porMapa(), falta = ['nombre', 'apellido'].find(n => !campo(n));
    const mal = (n, t) => { error(t); f.elements[n]?.focus(); };
    if (falta) return mal(falta, 'Completá tu ' + falta + '.');
    if (!telefonoValido(campo('telefono'))) return mal('telefono', 'Escribí un celular del Paraguay, por ejemplo 0981 000 000.');
    if (m && !ubi) { $('#mi-ubi', d).focus(); return error('Marcá en el mapa dónde querés recibir el pedido.'); }
    if (!m && !campo('transportadora')) return mal('transportadora', 'Elegí la transportadora.');
    if (!campo('departamento')) return mal('departamento', 'Elegí tu departamento.');
    if (!campo('ciudad')) return mal('ciudad', 'Escribí tu ciudad.');
    if (!comp) { $('#p-comp', d).focus(); return error('Subí la foto o el PDF del comprobante de la transferencia.'); }
    const p = {
      codigo: nuevoId(6), nombre: campo('nombre'), apellido: campo('apellido'), documento: campo('documento'), telefono: telefono(campo('telefono')),
      departamento: campo('departamento'), ciudad: campo('ciudad'), referencia: campo('referencia'), entrega: m ? 'ubicacion' : 'transportadora',
      transportadora: m ? '' : campo('transportadora'), ubicacion: m ? ubi : null, items, envio: envio(), total: total + (envio() || 0), operacion: campo('operacion'), conComprobante: true,
    };
    const bt = $('[type=submit]', d); bt.disabled = true; bt.textContent = 'Enviando…'; error('');
    let id;
    try { id = await E.motor.crearPedido(p, comp); } catch (x) { console.error(x); bt.disabled = false; bt.textContent = 'Enviar pedido'; return error('No se pudo enviar el pedido. Revisá tu conexión y probá de nuevo; no hace falta que transfieras otra vez.'); }
    E.carrito = []; guardarCarrito(); recordar(p.codigo); d.close(); listo(p, id);
  };
  modo();
}

function listo(p, id) {
  const m = p.entrega === 'ubicacion';
  const txt = [`*Pedido ${p.codigo}*`, ...p.items.map(i => `${i.cant} x ${i.nombre}: ${gs(i.precio * i.cant)}${i.tipo !== 'producto' ? ` (${i.detalle})` : ''}`),
    `Envío: ${p.envio == null ? 'a coordinar' : p.envio ? gs(p.envio) : 'gratis'}`, `*Total transferido: ${gs(p.total)}*`, '',
    `Nombre: ${p.nombre} ${p.apellido}`, `WhatsApp: +${p.telefono}`, p.documento && `CI o RUC: ${p.documento}`, '',
    m ? 'Entrega: en mi ubicación' : `Entrega: por transportadora ${p.transportadora}`, `${p.ciudad}, ${p.departamento}`, p.referencia && `Referencia: ${p.referencia}`, m && `Mapa: ${enlaceMapa(p.ubicacion)}`, '',
    p.operacion && `Operación: ${p.operacion}`, E.motor.demo ? 'Comprobante: cargado en la página' : `Comprobante (para la tienda): ${location.origin}${location.pathname}#pedido-${id}`, E.motor.demo ? '' : `Seguimiento: ${enlaceSeguir(p.codigo)}`].filter(x => x || x === '').join('\n').replace(/\n{3,}/g, '\n\n');
  const url = enlaceWa(E.t.ajustes.whatsapp, txt);
  const v = ventana(`<h2>Falta un paso: enviá el mensaje</h2><p>Guardamos tu pedido <b class="precio">${p.codigo}</b> con el comprobante. Se abre WhatsApp con todos los datos escritos; tocá enviar para avisarle a la tienda.</p>
  <p style="margin-top:16px"><a class="btn ancho" href="${esc(url)}" target="_blank" rel="noopener">Enviar por WhatsApp</a></p>
  <div class="tu-codigo"><span>Tu código de seguimiento</span><b>${p.codigo}</b><div class="fila"><button class="btn chico claro" type="button" data-cop>Copiar código</button><a class="btn chico claro" href="#seguimiento-${p.codigo}" data-ir>Ver mi pedido</a></div></div>`);
  $('[data-cop]', v).onclick = () => copiar(p.codigo); $('[data-ir]', v).onclick = () => v.close();
  if (!enMarco) location.href = url;
}
