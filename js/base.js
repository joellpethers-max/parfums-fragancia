// Catálogo de arranque: archivos de esta misma página, sin base de datos.
import { CONFIG } from './config.js';
const RAIZ = CONFIG.catalogo && new URL('../' + CONFIG.catalogo, import.meta.url), traer = async (ruta, op) => { const r = await fetch(new URL(ruta, RAIZ), op); if (r.status === 404) return null; if (!r.ok) throw new Error('catálogo ' + r.status); return r.json(); };
let lista = null;
export const tiendaBase = async () => RAIZ ? structuredClone(await (lista ||= traer('catalogo.json').catch(e => { lista = null; throw e; }))) : null;
const enCamino = new Map(); // la foto y su silueta vienen juntas
export const fotoBase = async id => {
  if (!RAIZ || !/^\w+$/.test(id || '')) return null;
  if (!enCamino.has(id)) { const q = traer(`fotos/${id}.json`), fin = () => setTimeout(() => enCamino.delete(id), 4000); enCamino.set(id, q); q.then(fin, () => enCamino.delete(id)); }
  return enCamino.get(id);
};
