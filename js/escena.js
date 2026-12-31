// Frascos en 3D con Three.js. Si el equipo no tiene WebGL, crear() falla y queda el dibujo.
import * as T from '../lib/three.js';
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MORA = 0x43102f;
// Resorte: acerca o[k] a la meta con rebote. o[k + 'V'] guarda la velocidad.
const resorte = (o, k, meta, dt, dureza, freno) => { const v = k + 'V'; o[v] = (o[v] || 0) + ((meta - o[k]) * dureza - (o[v] || 0) * freno) * dt; o[k] += o[v] * dt; };
const suave = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

function textoEtiqueta(arriba, abajo) {
  const c = document.createElement('canvas'), w = c.width = 512, h = c.height = 384, x = c.getContext('2d');
  x.fillStyle = '#fff8f4'; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#b98a35'; x.lineWidth = 5; x.strokeRect(20, 20, w - 40, h - 40);
  x.fillStyle = '#43102f'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const linea = (t, y, tam, fuente) => { do { x.font = `600 ${tam}px ${fuente}`; tam -= 3; } while (x.measureText(t).width > w - 90 && tam > 18); x.fillText(t, w / 2, y); };
  const tit = '"Bodoni Moda", Georgia, serif', ps = arriba.split(' ');
  if (arriba.length > 11 && ps.length > 1) { const m = Math.ceil(ps.length / 2); linea(ps.slice(0, m).join(' '), 118, 82, tit); linea(ps.slice(m).join(' '), 200, 82, tit); } else linea(arriba, 160, 104, tit);
  x.fillStyle = '#b98a35'; x.fillRect(w / 2 - 50, 258, 100, 4);
  x.fillStyle = '#43102f'; linea(abajo, 306, 36, 'Figtree, sans-serif');
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Estudio de fotos: paneles de luz grandes y cartones negros, que son los que dibujan el brillo en el vidrio y el metal.
function estudio() {
  const s = new T.Scene(), pon = (w, h, d, x, y, z, v) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial()); m.material.color.setScalar(v); m.position.set(x, y, z); s.add(m); };
  const caja = new T.Mesh(new T.BoxGeometry(22, 14, 22), new T.MeshBasicMaterial({ side: 1 })); caja.material.color.setScalar(.62); s.add(caja);
  pon(.2, 9, 4, -8, 1, 2, 9); pon(.2, 9, 2, 8, 1, 3, 7); pon(9, .2, 6, 0, 6.6, 0, 6); pon(5, 5, .2, -5, 2, 9.5, 3); pon(4, 9, .2, 5, 1, -9, 4);
  pon(.2, 10, 1.6, -8, 1, -3, .02); pon(.2, 10, 1.6, 8, 1, -1, .02); pon(.9, 10, .2, 1.6, 1, 9.6, .05); pon(22, .2, 22, 0, -6.8, 0, .5); return s;
}
export function ambiente(r, s) {
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1;
  const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(estudio(), .015).texture; s.environmentIntensity = .72; pm.dispose();
  const sol = s.userData.sol = new T.DirectionalLight(0xffffff, 1.1); sol.position.set(-3.5, 6, 4.5);
  s.add(new T.HemisphereLight(0xffffff, 0xf6c3d2, .35), sol);
}
// forma: 'ancho' (de diseñador), 'redondo', 'mini' (Miniaturas)
export function frasco({ forma, color, tapa, arriba, abajo }) {
  const g = new T.Group(), [w, h, d] = { ancho: [1.5, 1.8, .72], redondo: [1.16, 1.62, 1.16], mini: [.62, .9, .4] }[forma];
  const caja = (a, b, c, r) => forma === 'redondo' ? new T.CylinderGeometry(a / 2, a / 2, b, 56) : new T.RoundedBoxGeometry(a, b, c, 6, r);
  const poner = (geo, mat, y, sombra = true) => { const m = new T.Mesh(geo, mat); m.position.y = y; m.castShadow = sombra; g.add(m); return m; };
  const e = w * .06;
  const liquido = poner(caja(w - e * 2, h * .76, d - e * 2, .07), new T.MeshPhysicalMaterial({ color, roughness: .12, clearcoat: 1, envMapIntensity: 1.1 }), e + h * .38);
  const vidrio = poner(caja(w, h, d, .13), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .24, roughness: .03, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false }), h / 2, false);
  vidrio.renderOrder = 2; liquido.renderOrder = 1;
  const oro = new T.MeshStandardMaterial({ color: 0xe0b45a, metalness: 1, roughness: .22 }), k = w * .2;
  poner(new T.CylinderGeometry(k, k, h * .09, 40), oro, h * 1.045); poner(new T.CylinderGeometry(k * .72, k * .72, h * .07, 40), oro, h * 1.12);
  const lt = h * .24, tapaMat = new T.MeshPhysicalMaterial({ color: tapa, roughness: .18, clearcoat: 1 });
  const cap = poner(forma === 'redondo' ? new T.SphereGeometry(w * .27, 40, 28) : new T.RoundedBoxGeometry(w * .46, lt, Math.min(d * .8, w * .46), 5, .05), tapaMat, h * 1.13 + (forma === 'redondo' ? w * .22 : lt / 2));
  const et = new T.MeshStandardMaterial({ map: textoEtiqueta(arriba, abajo), roughness: .7 }), aw = w * .66, ah = aw * .75;
  if (forma === 'redondo') { const a = aw / (w / 2); const m = poner(new T.CylinderGeometry(w / 2 + .006, w / 2 + .006, ah, 40, 1, true, -a / 2, a), et, h * .44, false); m.renderOrder = 3; }
  else { const m = poner(new T.PlaneGeometry(aw, ah), et, h * .44, false); m.position.z = d / 2 + .006; m.renderOrder = 3; }
  g.userData = { alto: h * 1.4, ancho: w, boca: h * 1.12, tapa: cap, tapaY: cap.position.y, tapaAlto: lt + h * .16, giro: 0, vel: 0, sube: 0, abre: 0 };
  return g;
}
// Retrato fijo de un frasco, con fondo transparente: para los perfumes que todavía no tienen foto.
let taller = null;
export function retrato(f) {
  if (!taller) { const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), s = new T.Scene(); r.setPixelRatio(1); r.setSize(600, 900, false); ambiente(r, s); taller = [r, s, new T.PerspectiveCamera(20, 2 / 3, .1, 40)]; }
  const [r, s, c] = taller, g = frasco(f), a = g.userData, z = Math.max(a.alto * .56, a.ancho * .62 * 1.5) / Math.tan(Math.PI / 18) + .6; g.rotation.y = -.3; s.add(g); c.position.set(0, a.alto * .5 + z * .05, z); c.lookAt(0, a.alto * .5, 0); r.render(s, c);
  const u = r.domElement.toDataURL('image/png'); s.remove(g); g.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); return u;
}
function perla(r) {
  const g = new T.SphereGeometry(r, 40, 28); g.translate(0, r, 0);
  const m = new T.Mesh(g, new T.MeshPhysicalMaterial({ color: 0xf7e6dd, roughness: .16, clearcoat: 1, metalness: .15 })); m.castShadow = true; return m;
}

// frascos: [{id, forma, color, tapa, arriba, abajo, x}]
export function crear(caja, { frascos, base = true, alTocar, alMover, zoomable = false }) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  r.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1.5), 2.5)); r.shadowMap.enabled = true;
  const lienzo = r.domElement; lienzo.setAttribute('aria-hidden', 'true'); caja.append(lienzo);
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60);
  ambiente(r, s);
  const sol = s.userData.sol; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 5;
  sol.castShadow = true; Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 5, bottom: -3 });
  const piso = new T.Mesh(new T.CircleGeometry(12, 40), new T.ShadowMaterial({ opacity: .2 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; s.add(piso);

  const gs = frascos.map(f => {
    const g = f.modelo || frasco(f); g.position.x = f.x || 0; g.userData.id = f.id; g.userData.piso = 0;
    if (base) {
      const alto = f.pedestal ?? .3, p = new T.Mesh(new T.CylinderGeometry(g.userData.ancho * .78, g.userData.ancho * .78, alto, 64), new T.MeshPhysicalMaterial({ color: MORA, roughness: .35, clearcoat: .6 }));
      p.position.set(g.position.x, alto / 2, 0); p.receiveShadow = p.castShadow = true; s.add(p); g.userData.piso = alto; g.userData.pedestal = p;
    }
    Object.assign(g.userData, { ladea: 0, corcho: 0, cae: base && !quieto ? 2.6 + frascos.indexOf(f) * 1.5 : 0, caeV: 0 }); // al abrir caen y rebotan, uno detrás del otro
    g.position.y = g.userData.piso; s.add(g); return g;
  });
  const perlas = [];
  if (base) for (const [x, z, t] of [[-.3, 1.22, .17], [1.02, .95, .14], [1.3, .75, .11], [-2.75, .7, .13]]) { const m = perla(t); m.position.set(x, 0, z); m.rotation.y = x * 7; s.add(m); perlas.push(m); }

  // rocío
  const N = 90, pos = new Float32Array(N * 3).fill(-99), vel = Array.from({ length: N }, () => new T.Vector3()), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const niebla = new T.PointsMaterial({ color: 0xffffff, size: .12, transparent: true, opacity: 0, depthWrite: false }), pts = new T.Points(geo, niebla); pts.frustumCulled = false; s.add(pts);
  function rociar(g) {
    if (quieto) return;
    const a = g.userData; a.abre = 1; a.vel += 2.2; niebla.opacity = .95;
    for (let i = 0; i < N; i++) { pos.set([g.position.x, g.position.y + a.boca, .05], i * 3); vel[i].set((Math.random() - .5) * 1.5, .7 + Math.random() * 1.5, .5 + Math.random() * 1.5); }
  }

  // cámara: null = todos los frascos; un id = primer plano de ese frasco
  let foco = null, W = 1, H = 1, zoom = 1, incl = .13; const ojo = new T.Vector3(), mira = new T.Vector3(), ojoF = new T.Vector3(), miraF = new T.Vector3();
  let paso = null, llego = -1; // recorrido de la portada: 0 = todos, 1 = primer frasco, 2 = segundo…
  function marco(g) {
    const t = Math.tan(cam.fov * Math.PI / 360);
    let alto, ancho, x, y;
    if (g) { alto = g.userData.alto * (paso === null || foco ? 1.2 : 1.62); ancho = g.userData.ancho * 1.9; x = g.position.x; y = g.userData.piso + g.userData.alto * (paso === null || foco ? .46 : .54); }
    else { const iz = Math.min(...gs.map(q => q.position.x - q.userData.ancho * .75)), de = Math.max(...gs.map(q => q.position.x + q.userData.ancho * .8)); ancho = de - iz + .3; x = (iz + de) / 2; alto = Math.max(...gs.map(q => q.userData.piso + q.userData.alto)) * 1.16; y = alto * .43; }
    const z = Math.max(alto / 2 / t, ancho / 2 / t / cam.aspect) + .6;
    return [x, y, z];
  }
  function encuadrar(ya) {
    let [x, y, z] = marco(gs.find(q => q.userData.id === foco)), lado = 0;
    if (paso !== null && !foco) { const i = Math.floor(paso), u = suave(paso - i), a = marco(gs[i - 1]), b = marco(gs[Math.min(gs.length, i + 1) - 1]); [x, y, z] = a.map((q, k) => q + (b[k] - q) * u); z += Math.sin(u * Math.PI) * (i ? 1.6 : 0); lado = Math.sin(u * Math.PI) * .35; }
    const zz = z / zoom; miraF.set(x, y, 0); ojoF.set(x + zz * Math.sin(lado), y + zz * Math.sin(incl), zz * Math.cos(incl) * Math.cos(lado));
    if (ya || quieto) { ojo.copy(ojoF); mira.copy(miraF); }
  }
  function medir() { W = caja.clientWidth; H = caja.clientHeight; if (!W || !H) return; r.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); encuadrar(true); pedir(); }

  // gestos
  const rayo = new T.Raycaster(), pt = new T.Vector2(); let encima = null, agarra = null, x0 = 0, xA = 0, puntero = 0;
  const cual = e => { const b = lienzo.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pt, cam); let o = rayo.intersectObjects(gs, true)[0]?.object; while (o && !gs.includes(o)) o = o.parent; return o || null; };
  const dedos = new Map(); let pellizco = 0, yA = 0, arrastro = 0;
  const acercar = q => { zoom = Math.max(.8, Math.min(3.2, zoom * q)); encuadrar(); pedir(); };
  if (zoomable) {
    lienzo.style.touchAction = 'none'; lienzo.addEventListener('wheel', e => { e.preventDefault(); acercar(Math.exp(-e.deltaY * .0015)); }, { passive: false });
    lienzo.addEventListener('pointerdown', e => { dedos.set(e.pointerId, e); yA = e.clientY; if (dedos.size === 1) arrastro = 0; else pellizco = 0; });
    lienzo.addEventListener('pointermove', e => {
      if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, e); arrastro += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
      if (dedos.size === 2) { const [a, b] = [...dedos.values()], l = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pellizco) acercar(l / pellizco); pellizco = l; agarra = null; arrastro = 99; }
      else { incl = Math.max(-.1, Math.min(1.1, incl + (e.clientY - yA) * .006)); yA = e.clientY; encuadrar(); }
    });
    for (const n of ['pointerup', 'pointercancel']) lienzo.addEventListener(n, e => { dedos.delete(e.pointerId); pellizco = 0; yA = [...dedos.values()][0]?.clientY ?? 0; });
  }
  lienzo.addEventListener('pointerdown', e => { agarra = cual(e) || (foco || gs.length === 1 ? gs.find(g => g.userData.id === foco) || gs[0] : null); x0 = xA = e.clientX; if (agarra) lienzo.setPointerCapture(e.pointerId); pedir(); });
  lienzo.addEventListener('pointermove', e => {
    if (agarra) { const d = (e.clientX - xA) * .011; agarra.userData.giro += d; agarra.userData.vel = d * 40; xA = e.clientX; }
    else { encima = cual(e); lienzo.style.cursor = encima ? 'grab' : ''; }
    const b = lienzo.getBoundingClientRect(); puntero = (e.clientX - b.left) / b.width - .5; pedir();
  });
  lienzo.addEventListener('pointerup', e => { const g = agarra; agarra = null; if (g && Math.abs(e.clientX - x0) < 7 && cual(e) === g && arrastro < 9) { rociar(g); alTocar?.(g.userData.id); } pedir(); });
  lienzo.addEventListener('pointercancel', () => { agarra = null; });
  lienzo.addEventListener('pointerleave', () => { encima = null; puntero = 0; });

  let cuadro = 0, antes = 0, seVe = true, vivo = true; const v = new T.Vector3();
  const pedir = () => { if (!cuadro && vivo && seVe && !document.hidden) cuadro = requestAnimationFrame(dibujar); };
  function dibujar(t) {
    cuadro = 0; const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t;
    const k = 1 - Math.exp(-dt * 5);
    gs.forEach((g, i) => {
      const a = g.userData;
      if (agarra !== g) { a.giro += a.vel * dt; a.vel *= Math.exp(-dt * 2.4); if (Math.abs(a.vel) < .15) a.giro += (Math.round(a.giro / (2 * Math.PI)) * 2 * Math.PI - a.giro) * k * .35; }
      a.abre *= Math.exp(-dt * 1.3);
      for (let n = 0; n < 2; n++) { const h = dt / 2; resorte(a, 'sube', encima === g || agarra === g ? .13 : 0, h, 130, 9); resorte(a, 'ladea', Math.max(-.12, Math.min(.12, -a.vel * .012)), h, 90, 5); resorte(a, 'corcho', Math.min(1, a.abre * 1.6), h, 150, 10); if (a.corcho < 0) { a.corcho = 0; a.corchoV *= -.4; } }
      if (a.cae > 0 || a.caeV) { a.caeV -= 14 * dt; a.cae += a.caeV * dt; if (a.cae <= 0) { a.cae = 0; if (a.caeV < -.9) { a.ladeaV = (i % 2 ? 1 : -1) * a.caeV * .12; a.caeV *= -.36; } else a.caeV = 0; } }
      const vuelta = paso === null || foco ? 0 : suave(paso - i) * 2 * Math.PI;
      g.position.y = a.piso + a.sube + a.cae; g.rotation.z = a.ladea; g.rotation.y = a.giro + vuelta + (quieto ? 0 : Math.sin(t / 1700 + i * 1.3) * .24 + puntero * .5);
      a.tapa.position.y = a.tapaY + a.corcho * a.tapaAlto;
    });
    // en una sección queda solo su frasco
    const cerca = i => foco || !(paso > 0) ? 1 : suave(1.7 * (1 - Math.abs(i + 1 - Math.max(1, paso)))) || 0, resto = paso > 0 ? 1 - suave(paso) : 1;
    gs.forEach((g, i) => { const f = foco ? (g.userData.id === foco ? 1 : 0) : Math.max(cerca(i), resto), e = quieto ? f : g.scale.x + (f - g.scale.x) * k; g.scale.setScalar(Math.max(e, .0001)); g.visible = e > .02; const p = g.userData.pedestal; if (p) { p.scale.copy(g.scale); p.visible = g.visible; } });
    perlas.forEach(m => { const f = foco ? 0 : resto; m.scale.setScalar(Math.max(.0001, quieto ? f : m.scale.x + (f - m.scale.x) * k)); });
    if (niebla.opacity > .01) { niebla.opacity *= Math.exp(-dt * 1.5); for (let i = 0; i < N; i++) { vel[i].multiplyScalar(Math.exp(-dt * 1.4)); pos[i * 3] += vel[i].x * dt; pos[i * 3 + 1] += vel[i].y * dt; pos[i * 3 + 2] += vel[i].z * dt; } geo.attributes.position.needsUpdate = true; }
    ojo.lerp(ojoF, k * .7); mira.lerp(miraF, k * .7); cam.position.copy(ojo); cam.lookAt(mira); r.render(s, cam);
    alMover?.(gs.map(g => { v.set(g.position.x, 0, g.userData.ancho * .8).project(cam); return { id: g.userData.id, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; }));
    if (!quieto || agarra) pedir();
  }
  const ro = new ResizeObserver(medir), io = new IntersectionObserver(es => { seVe = es.at(-1).isIntersecting; pedir(); });
  ro.observe(caja); io.observe(caja); document.addEventListener('visibilitychange', pedir);
  lienzo.addEventListener('webglcontextlost', () => { vivo = false; });
  medir();
  return {
    recorrer(p) { // al llegar a cada frasco, se destapa y rocía
      if (p === paso) return; paso = p; const c = p === null ? -1 : Math.round(p); if (p !== null && Math.abs(p - c) < .12 && c !== llego) { llego = c; if (c) rociar(gs[c - 1]); } encuadrar(); pedir();
    },
    enfocar(id) { if (id === foco) return; foco = id; encuadrar(); pedir(); },
    acercar,
    destruir() { vivo = false; cancelAnimationFrame(cuadro); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', pedir); s.traverse(o => { o.geometry?.dispose(); for (const t of ['map', 'emissiveMap', 'alphaMap']) o.material?.[t]?.dispose(); o.material?.dispose(); }); s.environment.dispose(); r.dispose(); r.forceContextLoss(); lienzo.remove(); },
  };
}
