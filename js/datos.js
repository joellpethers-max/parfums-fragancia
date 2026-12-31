// Guarda y lee los datos. Dos motores con la misma forma: demostración (navegador) y Firebase.
import { CONFIG } from './config.js';
import { TIENDA_VACIA, nuevoId } from './util.js';
import { documento, conAtajo } from './rapido.js';
import { tiendaBase, fotoBase } from './base.js';

// Copia pública del pedido: sin nombre, teléfono, dirección ni montos.
const publica = (p, id) => ({ pedido: id, estado: p.estado || 'nuevo', items: p.items.map(i => `${i.cant} x ${i.nombre}`.slice(0, 160)), pasos: [] });

const completar = t => {
  const v = TIENDA_VACIA();
  const ajustes = { ...v.ajustes, ...t?.ajustes };
  ajustes.whatsapp ||= v.ajustes.whatsapp; // sin número no llegarían los pedidos
  return { ...v, ...t, perso: { ...v.perso, ...t?.perso }, ajustes };
};

// Sin Firebase se ven los perfumes de tienda/, pero no hay pedidos guardados ni panel: se consulta por WhatsApp.
function motorApagado() {
  const nada = async () => { throw new Error('La tienda todavía no está conectada.'); };
  return {
    demo: false, apagado: true, async iniciar(fT, fA) { fT(completar(await tiendaBase())); fA(false); }, async foto(id) { return (await fotoBase(id))?.data ?? null; }, async silueta(id) { return (await fotoBase(id))?.silueta ?? null; }, seguir(cod, f) { f(null); return () => {}; },
    entrar: nada, cambiar: nada, crearPedido: nada,
  };
}

// Solo para las pruebas en la computadora: datos inventados que nunca se cargan en la página publicada.
async function motorDemo() {
  const { EJEMPLO } = await import('../pruebas/ejemplo.js');
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem('parfums.' + k)) ?? d; } catch { return d; } };
  const poner = (k, v) => { try { localStorage.setItem('parfums.' + k, JSON.stringify(v)); } catch { throw new Error('El navegador no tiene más espacio para la demostración.'); } };
  // Las fotos HD no entran en localStorage: van a IndexedDB.
  const caja = new Promise((ok, mal) => { const r = indexedDB.open('parfums', 1); r.onupgradeneeded = () => r.result.createObjectStore('fotos'); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); }); caja.catch(() => {});
  const fotos = async (modo, fn) => { const tx = (await caja).transaction('fotos', modo), r = fn(tx.objectStore('fotos')); return new Promise((ok, mal) => { tx.oncomplete = () => ok(r.result); tx.onerror = tx.onabort = () => mal(new Error('El navegador no tiene más espacio para la demostración.')); }); };
  const leerFoto = id => fotos('readonly', s => s.get(id)).catch(() => null);
  let t = completar(leer('tienda', null) || EJEMPLO()), admin = false, alTienda, alAdmin, alPedidos;
  const oyentes = new Set(), cambiarSeg = (cod, fn, base) => { const t = leer('seg', {}); t[cod] ||= base; fn(t[cod]); poner('seg', t); oyentes.forEach(o => o.f(o.cod ? t[o.cod] || null : t)); };
  return {
    demo: true,
    async clave() { return leer('ia', ''); }, async guardarClave(k) { poner('ia', k); return true; },
    async iniciar(fT, fA) { alTienda = fT; alAdmin = fA; fT(t); fA(false); },
    async entrar() { admin = true; alAdmin(true); },
    async salir() { admin = false; alAdmin(false); },
    async cambiar(fn) { const c = structuredClone(t); fn(c); poner('tienda', c); t = c; alTienda(t); },
    async subirFoto(data, silueta) { const id = nuevoId(); await fotos('readwrite', s => s.put({ data, silueta }, id)); return id; },
    async silueta(id) { return (await leerFoto(id))?.silueta ?? leer('sil.' + id, null); },
    async foto(id) { return (await leerFoto(id))?.data ?? leer('foto.' + id, null); },
    async borrarFoto(id) { await fotos('readwrite', s => s.delete(id)); try { localStorage.removeItem('parfums.foto.' + id); localStorage.removeItem('parfums.sil.' + id); } catch {} },
    async crearPedido(p, comp) {
      const id = nuevoId(20), ps = leer('pedidos', []);
      poner('comp.' + id, comp);
      ps.unshift({ ...p, id, estado: 'nuevo', fecha: Date.now() }); poner('pedidos', ps); alPedidos?.(ps);
      cambiarSeg(p.codigo, () => {}, { ...publica(p, id), fecha: Date.now() });
      return id;
    },
    verPedidos(f) { alPedidos = f; f(leer('pedidos', [])); return () => { alPedidos = null; }; },
    async estadoPedido(p, estado) { const ps = leer('pedidos', []); ps.find(x => x.id === p.id).estado = estado; poner('pedidos', ps); alPedidos?.(ps); cambiarSeg(p.codigo, s => { s.estado = estado; s.pasos.push({ estado, fecha: Date.now() }); }, { ...publica(p, p.id), fecha: p.fecha }); return true; },
    async anotar(p, fn) { cambiarSeg(p.codigo, fn, { ...publica(p, p.id), fecha: p.fecha }); },
    seguir(cod, f) { const x = { cod, f }; oyentes.add(x); f(leer('seg', {})[cod] || null); return () => oyentes.delete(x); },
    verSeguimientos(f) { const x = { f }; oyentes.add(x); f(leer('seg', {})); return () => oyentes.delete(x); },
    async comprobante(id) { return leer('comp.' + id, null); },
    async borrarPedido(p) {
      const t = leer('seg', {}); delete t[p.codigo]; poner('seg', t); localStorage.removeItem(Object.keys(localStorage).find(k => k.endsWith('comp.' + p.id)) || '');
      const ps = leer('pedidos', []).filter(x => x.id !== p.id); poner('pedidos', ps); alPedidos?.(ps); oyentes.forEach(o => o.f(o.cod ? t[o.cod] || null : t));
    },
  };
}

async function motorFirebase() {
  const F = await import('../lib/firebase.js');
  const app = F.initializeApp(CONFIG.firebase), auth = F.getAuth(app);
  const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  const emulador = CONFIG.emulador && location.hostname === 'localhost'; // solo para pruebas en la compu
  if (emulador) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); }
  const ref = F.doc(db, 'publico', 'tienda');
  const enCamino = new Map(); // la foto y su silueta vienen juntas: se bajan una sola vez aunque las pidan dos
  const leerFoto = id => { // una foto nunca cambia de contenido: si ya está guardada en el equipo no se vuelve a bajar
    if (!enCamino.has(id)) { const r = F.doc(db, 'fotos', id), q = fotoBase(id).catch(() => null).then(async x => { if (x) return x; const s = await F.getDocFromCache(r).catch(() => null); return (s?.exists() ? s : await F.getDoc(r)).data(); }); enCamino.set(id, q); const fin = () => setTimeout(() => enCamino.delete(id), 4000); q.then(fin, () => enCamino.delete(id)); }
    return enCamino.get(id);
  };
  const esAdmin = u => !!u && u.emailVerified && CONFIG.admins.includes(u.email?.toLowerCase());
  return {
    demo: false,
    async clave() { try { const s = await F.getDoc(F.doc(db, 'privado', 'ia')); if (s.exists()) return s.data().clave || ''; } catch (e) { console.warn('Clave:', e.code); } return localStorage.getItem('parfums.ia') || ''; },
    // devuelve false si quedó guardada solo en este equipo
    async guardarClave(k) { try { await F.setDoc(F.doc(db, 'privado', 'ia'), { clave: k }); localStorage.removeItem('parfums.ia'); return true; } catch (e) { if (e.code !== 'permission-denied') throw e; localStorage.setItem('parfums.ia', k); return false; } },
    async iniciar(fT, fA, fE) {
      F.onSnapshot(ref, async s => { if (!s.exists() && s.metadata.fromCache) return; try { fT(completar(s.exists() ? s.data() : await tiendaBase()), s.metadata.fromCache); } catch (e) { fE(e); } }, fE);
      F.onAuthStateChanged(auth, u => fA(esAdmin(u)));
    },
    async entrar() {
      const prov = new F.GoogleAuthProvider(); prov.setCustomParameters({ prompt: 'select_account' });
      const r = emulador
        ? await F.signInWithCredential(auth, F.GoogleAuthProvider.credential(JSON.stringify({ sub: window.correoPrueba || 'admin', email: window.correoPrueba || CONFIG.admins[0], email_verified: true })))
        : await F.signInWithPopup(auth, prov);
      if (!esAdmin(r.user)) { await F.signOut(auth); throw new Error('Esa cuenta no tiene acceso al panel.'); }
    },
    salir: () => F.signOut(auth),
    // Transacción: dos pestañas abiertas del panel no se pisan los cambios.
    cambiar: fn => F.runTransaction(db, async tx => { const t = completar((await tx.get(ref)).data() || await tiendaBase()); fn(t); tx.set(ref, JSON.parse(JSON.stringify(t))); }),
    async subirFoto(data, silueta) { const id = nuevoId(); await F.setDoc(F.doc(db, 'fotos', id), { data, silueta: silueta || null }); return id; },
    async foto(id) { return (await leerFoto(id))?.data ?? null; },
    async silueta(id) { return (await leerFoto(id))?.silueta ?? null; },
    borrarFoto: id => F.deleteDoc(F.doc(db, 'fotos', id)),
    crearPedido(p, comp) {
      const id = nuevoId(20), guardar = conSeg => F.runTransaction(db, async tx => {
        tx.set(F.doc(db, 'pedidos', id), { ...p, estado: 'nuevo', fecha: F.serverTimestamp() });
        tx.set(F.doc(db, 'comprobantes', id), { data: comp });
        if (conSeg) tx.set(F.doc(db, 'seguimiento', p.codigo), { ...publica(p, id), fecha: F.serverTimestamp() });
        return id;
      });
      // si las reglas publicadas todavía no conocen el seguimiento, el pedido se guarda igual
      return guardar(true).catch(e => { if (e.code !== 'permission-denied') throw e; console.warn('Pedido sin seguimiento: faltan publicar las reglas.'); return guardar(false); });
    },
    verPedidos: (f, fE) => F.onSnapshot(F.query(F.collection(db, 'pedidos'), F.orderBy('fecha', 'desc'), F.limit(200)),
      s => f(s.docs.map(d => ({ ...d.data(), id: d.id, fecha: d.data().fecha?.toMillis?.() ?? Date.now() }))), fE),
    async estadoPedido(p, estado) { // devuelve false si el estado cambió pero el cliente no lo puede ver
      await F.updateDoc(F.doc(db, 'pedidos', p.id), { estado });
      return this.anotar(p, s => { s.estado = estado; s.pasos.push({ estado, fecha: Date.now() }); }).then(() => true, e => { console.error(e); return false; });
    },
    // el pedido, su comprobante y su seguimiento se van juntos
    borrarPedido: p => F.runTransaction(db, async tx => { tx.delete(F.doc(db, 'pedidos', p.id)); tx.delete(F.doc(db, 'comprobantes', p.id)); tx.delete(F.doc(db, 'seguimiento', p.codigo)); }),
    anotar: (p, fn) => F.runTransaction(db, async tx => { if (!(await tx.get(F.doc(db, 'pedidos', p.id))).exists()) throw new Error('Ese pedido ya no existe.'); const r = F.doc(db, 'seguimiento', p.codigo), s = (await tx.get(r)).data() || { ...publica(p, p.id), fecha: F.Timestamp ? F.Timestamp.fromMillis(p.fecha) : new Date(p.fecha) }; fn(s); s.pasos = s.pasos.slice(-60); tx.set(r, s); }),
    seguir: (cod, f, fE) => F.onSnapshot(F.doc(db, 'seguimiento', cod), s => { const d = s.data({ serverTimestamps: 'estimate' }); if (d || !s.metadata.fromCache) f(d ? { ...d, fecha: d.fecha?.toMillis?.() ?? Date.now() } : null); }, fE),
    verSeguimientos: (f, fE) => F.onSnapshot(F.query(F.collection(db, 'seguimiento'), F.orderBy('fecha', 'desc'), F.limit(200)), s => f(Object.fromEntries(s.docs.map(d => [d.id, d.data()]))), fE),
    async comprobante(id) { return (await F.getDoc(F.doc(db, 'comprobantes', id))).data()?.data ?? null; },
  };
}
export const crearMotor = () => CONFIG.firebase ? conAtajo({ llave: 'parfums.vista', completo: motorFirebase, leer: async () => { const t = await documento('publico/tienda') || await tiendaBase(); if (!t) throw new Error('sin tienda'); return completar(t); }, acciones: ['clave', 'guardarClave', 'entrar', 'salir', 'cambiar', 'subirFoto', 'borrarFoto', 'crearPedido', 'verPedidos', 'estadoPedido', 'borrarPedido', 'anotar', 'seguir', 'verSeguimientos', 'comprobante'] }) : CONFIG.demo && location.hostname === 'localhost' ? motorDemo() : motorApagado();
