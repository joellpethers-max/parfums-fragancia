// El interruptor de arriba. Femenino: la tienda rosa, y solo sus perfumes.
// Masculino: la azul y dorada (css/noche.css), y solo los suyos. Los unisex están de los dos lados, al final. Al entrar, la tienda abre siempre del mismo lado (el que trae index.html), y después cada persona cambia cuando quiere.
import { $, $$ } from './util.js';
const raiz = document.documentElement;
export const ella = () => raiz.dataset.modo === 'ella';
export const genero = () => ella() ? 'Mujer' : 'Hombre';
export const rango = p => p.genero === genero() ? 0 : p.genero === 'Unisex' ? 1 : 2; // primero los de ese lado, después los unisex
export const primero = ps => [...ps].sort((a, b) => rango(a) - rango(b));
export const deAca = p => rango(p) < 2;
export const enLado = t => t && { ...t, productos: t.productos.filter(deAca) }; // la tienda como se ve de este lado
export function poner(m) {
  raiz.dataset.modo = m;
  $('#noche').media = ella() ? 'not all' : 'all'; $('meta[name=theme-color]').content = ella() ? '#ffffff' : '#0a1a38';
  $$('[data-ir-modo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.irModo === m));
}
