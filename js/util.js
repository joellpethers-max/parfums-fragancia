export const SECCIONES = [
  { id: 'disenador', nombre: 'Perfumes de diseñador', texto: 'Las casas que más te gustan, en un solo lugar.' },
  { id: 'miniaturas', nombre: 'Miniaturas', texto: 'Frascos chicos, para la cartera o para probar.' },
];
export const NIVELES = [
  { id: 'bronce', nombre: 'Bronce' }, { id: 'plata', nombre: 'Plata' }, { id: 'oro', nombre: 'Oro' },
];
export const GENEROS = ['Mujer', 'Hombre', 'Unisex'];
export const ANIMOS = ['Fresco', 'Dulce', 'Elegante', 'Seductor'];
export const MOMENTOS = ['De día', 'De noche', 'Día y noche'];
export const PASOS = ['nuevo', 'pagado', 'preparando', 'enviado', 'entregado'];
export const ESTADOS = [...PASOS, 'cancelado'];
export const ESTADO_CLIENTE = { // lo que lee el cliente en el seguimiento
  nuevo: ['Pedido recibido', 'Ya tenemos tu pedido. Estamos revisando el comprobante.'], pagado: ['Pago confirmado', 'Recibimos tu transferencia.'],
  preparando: ['En preparación', 'Estamos preparando tus perfumes.'], enviado: ['En camino', 'Tu pedido ya salió.'],
  entregado: ['Entregado', 'Gracias por tu compra. Ojalá los disfrutes.'], cancelado: ['Pedido cancelado', 'Escribinos si tenés alguna duda.'],
};
export const enlaceSeguir = codigo => `${location.origin}${location.pathname}#seguimiento-${codigo}`;
export const DEPARTAMENTOS = ['Asunción', 'Alto Paraguay', 'Alto Paraná', 'Amambay', 'Boquerón', 'Caaguazú', 'Caazapá', 'Canindeyú', 'Central', 'Concepción', 'Cordillera', 'Guairá', 'Itapúa', 'Misiones', 'Ñeembucú', 'Paraguarí', 'Presidente Hayes', 'San Pedro'];

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const gs = n => 'Gs. ' + Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const entero = s => parseInt(String(s ?? '').replace(/\D/g, ''), 10) || 0;
export const nuevoId = (n = 16) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join('');
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const opciones = (lista, sel) => lista.map(o => {
  const [v, t] = Array.isArray(o) ? o : [o, o];
  return `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(t)}</option>`;
}).join('');

export const TIENDA_VACIA = () => ({
  productos: [], packs: [],
  perso: Object.fromEntries(SECCIONES.map(s => [s.id, { activo: true, min: 3, max: 10, descuento: 10 }])),
  ajustes: { nombre: 'Parfums Fragancia', whatsapp: '595976461032', instagram: 'parfums_fragancias_mayor_minor', envio: null, cuentas: [], transportadoras: [] },
});

// ---------- precios: siempre se calculan desde el catálogo vigente ----------
export const zona = p => ({ Mujer: 'ella', Hombre: 'el' })[p.genero] || 'uni'; // de qué color se viste cada perfume
export const visible = p => !!p && p.disponible;
export const comprable = p => visible(p) && p.precio > 0; // sin precio se ve, pero se consulta por WhatsApp
export const precioDe = p => p.precio > 0 ? gs(p.precio) : 'Consultar precio';
export const accion = (p, texto) => p.precio > 0 ? texto : 'Consultar';
export const buscar = (t, id) => t.productos.find(p => p.id === id);
const aMil = n => Math.floor(n / 1000) * 1000;
// Oferta opcional: solo si el precio de antes es mayor que el de ahora.
export const enOferta = p => p.precio > 0 && p.precioAntes > p.precio;
export const baja = p => Math.floor((p.precioAntes - p.precio) * 100 / p.precioAntes);
export const verPrecio = p => enOferta(p) ? `<s class="era"><span class="sr">Antes </span>${gs(p.precioAntes)}</s> <span class="hoy"><span class="sr">Ahora </span>${gs(p.precio)}</span>` : precioDe(p);
export const cinta = p => enOferta(p) && baja(p) ? `<span class="cinta">-${baja(p)}%</span>` : '';
export const suma = ps => ps.reduce((a, p) => a + p.precio, 0);
export const conDescuento = (total, d) => aMil(total * (100 - d) / 100);

export function packListo(t, pk) {
  return pk.activo && pk.precio > 0 && pk.productos.length > 0 && pk.productos.every(id => comprable(buscar(t, id)));
}
// Bronce = los más baratos, Oro = los más caros, Plata = los del medio.
export function sugerirPack(t, seccion, nivel, n) {
  const ps = t.productos.filter(p => p.seccion === seccion && comprable(p)).sort((a, b) => a.precio - b.precio);
  n = Math.min(n, ps.length);
  const desde = nivel === 'bronce' ? 0 : nivel === 'oro' ? ps.length - n : Math.floor((ps.length - n) / 2);
  return ps.slice(desde, desde + n);
}
// Convierte una línea del carrito en nombre, detalle y precio. null = ya no se puede comprar.
export function resolver(t, l) {
  if (l.tipo === 'producto') {
    const p = buscar(t, l.id);
    return comprable(p) ? { nombre: p.nombre, detalle: [nombreSeccion(p.seccion), p.ml && p.ml + ' ml'].filter(Boolean).join(', '), precio: p.precio, foto: p } : null;
  }
  if (l.tipo === 'pack') {
    const pk = t.packs.find(x => x.id === l.id);
    return pk && packListo(t, pk) ? { nombre: pk.nombre, detalle: pk.productos.map(i => buscar(t, i).nombre).join(', '), precio: pk.precio } : null;
  }
  const c = t.perso[l.id], ps = (l.ids || []).map(i => buscar(t, i));
  if (!c?.activo || ps.length < c.min || ps.length > c.max || !ps.every(p => comprable(p) && p.seccion === l.id)) return null;
  return { nombre: 'Pack personalizado ' + nombreSeccion(l.id), detalle: ps.map(p => p.nombre).join(', '), precio: conDescuento(suma(ps), c.descuento) };
}
export const nombreSeccion = id => SECCIONES.find(s => s.id === id)?.nombre || '';

// ---------- WhatsApp ----------
export function telefono(s) { // 0981 123 456 -> 595981123456
  let n = String(s || '').replace(/\D/g, '');
  if (n.startsWith('0')) n = '595' + n.slice(1);
  else if (/^9\d{8}$/.test(n)) n = '595' + n;
  return n;
}
export const telefonoValido = s => /^5959\d{8}$/.test(telefono(s));
export const enlaceWa = (num, txt) => `https://wa.me/${telefono(num)}?text=${encodeURIComponent(txt)}`;
export const enlaceMapa = u => `https://www.google.com/maps?q=${Number(u.lat)},${Number(u.lng)}`;

// ---------- fotos ----------
export function achicar(file, lado = 900, tope = 180000, calidad = .82) { // file: archivo o dirección data:
  return new Promise((ok, mal) => {
    const url = typeof file === 'string' ? file : URL.createObjectURL(file), img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('No pude leer esa imagen. Probá con una foto JPG o PNG.')); };
    img.onload = () => {
      URL.revokeObjectURL(url);
      let e = Math.min(1, lado / Math.max(img.width, img.height)), q = calidad, out;
      do {
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * e)); c.height = Math.max(1, Math.round(img.height * e));
        const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        x.drawImage(img, 0, 0, c.width, c.height);
        out = c.toDataURL('image/jpeg', q); q -= .05; if (q < .7) e *= .9;
      } while (out.length > tope && e > .05);
      ok(out);
    };
    img.src = url;
  });
}

// ---------- ventanas propias (funcionan igual en celular y computadora) ----------
export function ventana(html, clase = '') {
  const d = document.createElement('dialog');
  d.className = clase; d.innerHTML = `<button class="cerrar" type="button" aria-label="Cerrar">&times;</button>${html}`;
  document.body.append(d);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('.cerrar')) d.close(); });
  d.showModal();
  return d;
}
export const confirmar = (texto, si) => new Promise(ok => {
  const d = ventana(`<h2>${esc(texto)}</h2><p class="fila"><button class="btn" data-si>${esc(si)}</button><button class="btn claro" data-no>Volver</button></p>`, 'chica');
  let r = false;
  $('[data-si]', d).onclick = () => { r = true; d.close(); };
  $('[data-no]', d).onclick = () => d.close();
  d.addEventListener('close', () => ok(r));
});
let reloj;
export function aviso(t) {
  let a = $('#aviso'); a.textContent = t;
  a.hidden = false; try { a.hidePopover?.(); a.showPopover?.(); } catch {}
  clearTimeout(reloj); reloj = setTimeout(() => { try { a.hidePopover?.(); } catch {} a.hidden = true; }, 3600);
}
export async function copiar(t) {
  try { await navigator.clipboard.writeText(t); aviso('Copiado: ' + t); } catch { aviso('No pude copiar. Mantené apretado el texto para copiarlo.'); }
}
