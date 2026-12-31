// Lectura rápida: trae la tienda y las fotos con pedidos comunes, sin esperar a Firebase, que pesa mucho y se carga después.
// Solo lee lo que ya es público. Todo lo demás (pedidos, panel, cambios) sigue pasando por el motor completo.
import { CONFIG } from './config.js';
import { fotoBase } from './base.js';
const local = CONFIG.emulador && location.hostname === 'localhost';
const RAIZ = `${local ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com'}/v1/projects/${CONFIG.firebase?.projectId}/databases/(default)/documents/`;
const valor = v => { const [k, x] = Object.entries(v)[0]; return k === 'integerValue' || k === 'doubleValue' ? Number(x) : k === 'mapValue' ? campos(x.fields) : k === 'arrayValue' ? (x.values || []).map(valor) : k === 'nullValue' ? null : x; };
const campos = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, valor(v)]));
// Devuelve el documento, o null si no existe.
export async function documento(ruta, op) { const r = await fetch(RAIZ + ruta, op); if (r.status === 404) return null; if (!r.ok) throw new Error('lectura rápida ' + r.status); return campos((await r.json()).fields); }

const SIEMPRE = ['demo', 'iniciar', 'foto', 'silueta'], CORTAN = ['verCostos', 'verPedidos', 'seguir', 'verSeguimientos']; // las segundas devuelven cómo dejar de escuchar
// llave: dónde se recuerda la última tienda vista. leer(): la tienda por el camino rápido. completo(): el motor de Firebase.
export function conAtajo({ llave, leer, completo, acciones }) {
  let m = null, yendo = null; const cargar = () => yendo ||= completo().then(x => m = x).catch(e => { yendo = null; throw e; });
  const enCamino = new Map(), foto = id => { // la foto y su silueta vienen juntas, y una foto nunca cambia: si ya se bajó, no se vuelve a pedir
    if (!enCamino.has(id)) { const q = fotoBase(id).catch(() => null).then(x => x || documento('fotos/' + encodeURIComponent(id), { cache: 'force-cache' })).catch(async () => { const x = await cargar(); return { data: await x.foto(id), silueta: await x.silueta(id) }; }); enCamino.set(id, q); const fin = () => setTimeout(() => enCamino.delete(id), 4000); q.then(fin, () => enCamino.delete(id)); }
    return enCamino.get(id);
  };
  const recordar = t => { try { localStorage.setItem(llave, JSON.stringify(t)); } catch {} };
  const motor = {
    demo: false, get sinReglas() { return m?.sinReglas; },
    async foto(id) { return (await foto(id))?.data ?? null; },
    async silueta(id) { return (await foto(id))?.silueta ?? null; },
    async iniciar(alTienda, alAdmin, alFallar) {
      let nivel = 0; const dar = (t, n) => { if (n < nivel) return; nivel = n; if (n) recordar(t); alTienda(t); }; // 0 lo recordado, 1 lo recién leído, 2 en vivo
      try { const t = JSON.parse(localStorage.getItem(llave)); if (t?.productos?.length) dar(t, 0); } catch {}
      const listo = leer().then(t => dar(t, 1), e => console.warn('Lectura rápida:', e.message));
      const vivo = () => cargar().then(x => x.iniciar((t, guardada) => dar(t, guardada ? .5 : 2), alAdmin, alFallar)).catch(alFallar);
      listo.then(() => nivel < 1 ? vivo() : setTimeout(vivo, 1500)); // primero que se vea la tienda; después, la conexión en vivo
    },
  };
  for (const k of acciones) if (!SIEMPRE.includes(k)) motor[k] = CORTAN.includes(k)
    ? (...a) => { let cortado = false, dejar = null; cargar().then(x => { if (!cortado) dejar = x[k](...a); }).catch(e => a.at(-1) !== a[0] && a.at(-1)?.(e)); return () => { cortado = true; dejar?.(); }; }
    : (...a) => m ? m[k](...a) : cargar().then(x => x[k](...a));
  return motor;
}
