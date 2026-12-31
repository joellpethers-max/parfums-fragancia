// Productos inventados, solo para la demostración. La página publicada nunca los carga.
import { TIENDA_VACIA, sugerirPack, suma, conDescuento, NIVELES, SECCIONES } from '../js/util.js';
export function EJEMPLO() {
  const t = TIENDA_VACIA();
  const filas = {
    disenador: [['Mora Silvestre', 'Mujer', 100, 690000], ['Azahar de Itá', 'Mujer', 80, 540000], ['Cedro Azul', 'Hombre', 100, 610000], ['Noche de Areguá', 'Unisex', 100, 820000], ['Lapacho Rosa', 'Mujer', 50, 390000], ['Cuero y Yerba', 'Hombre', 100, 750000], ['Vainilla Sur', 'Mujer', 90, 480000], ['Río Oscuro', 'Hombre', 75, 450000]],
    'miniaturas': [['Mini Mora', 'Mujer', 30, 35000], ['Mini Cedro', 'Hombre', 30, 35000], ['Mini Vainilla', 'Mujer', 30, 38000], ['Mini Ámbar', 'Unisex', 30, 40000], ['Mini Marea', 'Hombre', 30, 42000], ['Mini Jazmín', 'Mujer', 30, 45000]],
  };
  for (const [seccion, ps] of Object.entries(filas)) ps.forEach(([nombre, genero, ml, precio], i) =>
    t.productos.push({ id: seccion + i, seccion, nombre, genero, ml, precio, descripcion: '', foto: '', disponible: true }));
  for (const s of SECCIONES) for (const n of NIVELES) {
    const ps = sugerirPack(t, s.id, n.id, 3);
    t.packs.push({ id: s.id + n.id, seccion: s.id, nivel: n.id, nombre: `Pack ${n.nombre} ${s.nombre}`, productos: ps.map(p => p.id), precio: conDescuento(suma(ps), 10), activo: true });
  }
  Object.assign(t.ajustes, { cuentas: [{ banco: 'Banco de ejemplo', titular: 'Titular de ejemplo', numero: '000-000000-0', documento: '0.000.000', alias: '' }], transportadoras: ['Transportadora de ejemplo'] });
  return t;
}
