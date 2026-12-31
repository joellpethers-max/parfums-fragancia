// Recorte con pincel: se pinta más o menos el perfume y el borde exacto se busca solo. Después se puede corregir a mano.
import { cargar, lienzo, recortarMarcado } from './recorte.js';
import { $, $$, ventana } from './util.js';
const MODOS = {
  marcar: ['Marcar', 'Pasá el pincel por encima del perfume, de la tapa a la base. No hace falta cubrirlo todo: al soltar, el borde exacto se busca solo.', 34],
  borrar: ['Borrar', 'Pasá el pincel por lo que sobra. Lo rosado no se va a ver.', 30],
  sumar: ['Recuperar', 'Pasá el pincel por la parte del perfume que falta.', 30],
};
// archivo: la foto original, si se acaba de elegir. Devuelve { sil, src } (src solo si cambió el encuadre) o null.
export async function retocar(foto, silueta, archivo) {
  let img, w, h, s, sx, marca, mx, entera = false, aMano = false;
  const abrir = async (src, sil) => {
    img = await cargar(src); const e = Math.min(1, 1024 / Math.max(img.width, img.height)); w = Math.round(img.width * e); h = Math.round(img.height * e);
    s = lienzo(w, h); sx = s.getContext('2d', { willReadFrequently: true }); marca = lienzo(w, h); mx = marca.getContext('2d', { willReadFrequently: true }); if (sil) sx.drawImage(await cargar(sil), 0, 0, w, h);
  };
  await abrir(foto, silueta);
  return new Promise(ok => {
    const d = ventana(`<h2>Retocar el recorte</h2><div class="fila modos" role="group" aria-label="Herramienta">${Object.entries(MODOS).map(([k, m]) => `<button class="btn chico claro" type="button" data-m="${k}" aria-pressed="false">${m[0]}</button>`).join('')}</div>
    <div class="r-previa"><figure><canvas id="r-v" width="320" height="320" role="img" aria-label="Vista previa del recorte"></canvas><figcaption></figcaption></figure><div><p class="nota" id="r-ayuda"></p><p id="r-est" role="status"></p></div></div>
    <canvas id="r-l" aria-label="Foto para marcar con el pincel"></canvas>
    <div class="fila"><label for="r-tam">Pincel <input type="range" id="r-tam" min="6" max="140" value="70"></label><button class="btn chico claro" type="button" data-atras disabled>Deshacer</button><button class="btn chico claro" type="button" data-cero>Empezar de nuevo</button>${archivo ? '<button class="enlace" type="button" data-entera>Usar la foto entera</button>' : ''}</div>
    <div class="pegado"><button class="btn" type="button" data-ok>Usar este recorte</button></div>`, 'ancha');
    const c = $('#r-l', d), x = c.getContext('2d'), pasos = [], est = t => { $('#r-est', d).textContent = t; }, listo = $('[data-ok]', d); let vivo = null, preguntando = false, f, fx, modo, ult = null, res = null, vez = 0, reloj, ocupado = false;
    const medir = () => { c.width = w; c.height = h; f = lienzo(w, h); fx = f.getContext('2d'); };
    const hay = () => { const p = sx.getImageData(0, 0, w, h).data; for (let i = 3; i < p.length; i += 64) if (p[i] > 128) return true; return false; };
    // Mientras el dedo se mueve, el recorte se va armando a la vista.
    const capa = () => vivo || s, conCorte = () => !!vivo || hayCorte;
    const alVuelo = async () => {
      if (preguntando || modo !== 'marcar') return; preguntando = true; const yo = vez;
      try {
        const q = lienzo(256, 256).getContext('2d', { willReadFrequently: true }); q.drawImage(marca, 0, 0, 256, 256); const p = q.getImageData(0, 0, 256, 256).data, pista = Float32Array.from({ length: 65536 }, (_, i) => p[i * 4 + 3] > 100 ? 1 : 0), m = await (await import('./sam.js')).alVuelo(img, pista);
        if (m && yo === vez && (ult || ocupado)) { const im = q.createImageData(256, 256); m.forEach((z, i) => { im.data[i * 4 + 3] = z * 255; }); q.clearRect(0, 0, 256, 256); q.putImageData(im, 0, 0); const c2 = lienzo(w, h), k = c2.getContext('2d', { willReadFrequently: true }); k.imageSmoothingQuality = 'high'; k.drawImage(q.canvas, 0, 0, w, h); vivo = c2; if (ult) est('Seguí pintando: el recorte se arma solo.'); ver(); }
      } catch (e) { console.warn('En vivo:', e.message); } preguntando = false;
    };
    const ver = () => {
      const s = capa(), hayCorte = conCorte();
      x.globalAlpha = 1; x.drawImage(img, 0, 0, w, h);
      if (hayCorte) { fx.globalCompositeOperation = 'source-over'; fx.clearRect(0, 0, w, h); fx.fillStyle = '#f3a9c1'; fx.fillRect(0, 0, w, h); fx.globalCompositeOperation = 'destination-out'; fx.drawImage(s, 0, 0); x.globalAlpha = modo === 'marcar' ? .72 : .85; x.drawImage(f, 0, 0); }
      if (modo === 'marcar' && (ult || ocupado)) { x.globalAlpha = .45; x.drawImage(marca, 0, 0); } x.globalAlpha = 1; previa();
    };
    // Cuadrado de arriba: el perfume sobre blanco, como va a quedar. Al corregir a mano, de cerca lo que tapa el dedo.
    const v = $('#r-v', d), vx = v.getContext('2d'), sol = lienzo(320, 320), so = sol.getContext('2d'); let zona = null;
    const encuadre = c => { const p = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) if (p[(j * w + i) * 4 + 3] > 128) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } const l = Math.max(x1 - x0, y1 - y0) * 1.12; return x1 < 0 ? null : { x: (x0 + x1 - l) / 2, y: (y0 + y1 - l) / 2, l }; }, encuadrar = () => { zona = encuadre(s); };
    const previa = () => {
      const s = capa(), hayCorte = conCorte();
      const lupa = ult && modo !== 'marcar', l = Math.max(w, h), z = lupa ? { x: ult[0] - l * .11, y: ult[1] - l * .11, l: l * .22 } : hayCorte && (vivo ? encuadre(vivo) : zona) || { x: (w - l) / 2, y: (h - l) / 2, l }, k = 320 / z.l, pinta = (q, o) => q.drawImage(o, -z.x * k, -z.y * k, w * k, h * k);
      so.globalCompositeOperation = 'source-over'; so.clearRect(0, 0, 320, 320); pinta(so, img); if (hayCorte) { so.globalCompositeOperation = 'destination-in'; pinta(so, s); }
      vx.globalAlpha = 1; vx.fillStyle = '#fff'; vx.fillRect(0, 0, 320, 320); if (lupa) { vx.globalAlpha = .3; pinta(vx, img); vx.globalAlpha = 1; } vx.drawImage(sol, 0, 0);
      if (modo === 'marcar' && !hayCorte) { vx.globalAlpha = .45; pinta(vx, marca); vx.globalAlpha = 1; }
      if (lupa) { vx.strokeStyle = '#d3135e'; vx.lineWidth = 3; vx.beginPath(); vx.arc(160, 160, Math.min(158, $('#r-tam', d).value * (w / c.getBoundingClientRect().width) * k / 2), 0, 7); vx.stroke(); }
      $('.r-previa figcaption', d).textContent = lupa ? 'De cerca' : vivo ? 'En vivo' : hayCorte ? 'Así va a quedar' : 'Tu foto';
    };
    let hayCorte = hay(); encuadrar();
    const adelantar = () => import('./sam.js').then(async m => { const de = img; if (modo === 'marcar' && !ult && !ocupado) est('Preparando la vista previa en vivo…'); await m.preparar(de); if (de === img && modo === 'marcar' && !ocupado && !ult) est('Lista. Pintá y mirá el recorte en el cuadrado.'); if (de === img && ult) alVuelo(); }).catch(e => console.warn('Recorte de precisión:', e.message)); // va mirando la foto mientras se elige el pincel
    const botones = () => { listo.disabled = ocupado || !hayCorte; $('[data-atras]', d).disabled = !pasos.length; };
    const elegir = m => { modo = m; $$('[data-m]', d).forEach(b => { const si = b.dataset.m === m; b.setAttribute('aria-pressed', si); b.classList.toggle('claro', !si); }); $('#r-ayuda', d).textContent = MODOS[m][1]; $('#r-tam', d).value = MODOS[m][2]; ver(); };
    // solo la transparencia de cada capa: ocupa cuatro veces menos memoria en el celular
    const alfa = q => { const p = q.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = p[i * 4 + 3]; return a; };
    const poner = (q, a, [r, g, b]) => { const im = q.createImageData(w, h); for (let i = 0; i < a.length; i++) { im.data[i * 4] = r; im.data[i * 4 + 1] = g; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = a[i]; } q.putImageData(im, 0, 0); };
    const anotar = () => { pasos.push({ s: alfa(sx), m: alfa(mx), aMano }); if (pasos.length > 10) pasos.shift(); };
    const frenar = () => { vez++; vivo = null; clearTimeout(reloj); ocupado = false; };
    const recortar = async () => {
      const yo = ++vez; ocupado = true; botones(); est('Recortando… La primera vez puede tardar un minuto.'); ver(); await new Promise(r => setTimeout(r, 60)); let r = null;
      try { r = await recortarMarcado(img.src, marca, t => yo === vez && est(t)); } catch (e) { console.error(e); }
      const im = r && await cargar(r); if (yo !== vez) return; ocupado = false; vivo = null;
      if (im) { sx.globalCompositeOperation = 'source-over'; sx.clearRect(0, 0, w, h); sx.drawImage(im, 0, 0, w, h); hayCorte = true; aMano = false; encuadrar(); est('Listo. Si faltó una parte, pasale el pincel también.'); }
      else est('No pude recortar eso. Pintá una parte más grande del perfume.');
      ver(); botones();
    };
    const trazo = ev => {
      const b = c.getBoundingClientRect(), k = w / b.width, p = [(ev.clientX - b.left) * k, (ev.clientY - b.top) * k], q = modo === 'marcar' ? mx : sx;
      q.globalCompositeOperation = modo === 'borrar' ? 'destination-out' : 'source-over'; q.strokeStyle = modo === 'marcar' ? '#d3135e' : '#000'; q.lineCap = q.lineJoin = 'round'; q.lineWidth = $('#r-tam', d).value * k; q.beginPath(); q.moveTo(...(ult || p)); q.lineTo(p[0] + .01, p[1]); q.stroke(); ult = p; ver(); alVuelo();
    };
    c.onpointerdown = ev => { if (ult || !ev.isPrimary) return; ev.preventDefault(); c.setPointerCapture(ev.pointerId); frenar(); anotar(); if (modo !== 'marcar') { aMano = true; hayCorte = true; } trazo(ev); botones(); };
    c.onpointermove = ev => { if (ult && ev.isPrimary) trazo(ev); };
    // espera un momento por si sigue pintando con otro trazo
    c.onpointerup = c.onpointercancel = ev => { if (!ult || !ev.isPrimary) return; ult = null; if (modo === 'marcar') { ocupado = true; est('Recortando…'); reloj = setTimeout(recortar, 650); } else { hayCorte = hay(); encuadrar(); est(''); } ver(); botones(); };
    d.addEventListener('click', async ev => {
      const b = ev.target.closest('button'); if (!b) return; const t = b.dataset;
      if (t.m) { elegir(t.m); if (!ocupado) est(''); }
      else if ('atras' in t && pasos.length) { frenar(); const p = pasos.pop(); sx.globalCompositeOperation = mx.globalCompositeOperation = 'source-over'; poner(sx, p.s, [0, 0, 0]); poner(mx, p.m, [211, 19, 94]); aMano = p.aMano; hayCorte = hay(); encuadrar(); est(''); ver(); botones(); }
      else if ('cero' in t) { frenar(); anotar(); sx.clearRect(0, 0, w, h); mx.clearRect(0, 0, w, h); hayCorte = aMano = false; est(''); elegir('marcar'); botones(); }
      else if ('entera' in t) {
        frenar(); b.disabled = true;
        try { const { achicar } = await import('./util.js'); await abrir(await achicar(archivo, 1600, 800000, .93)); entera = true; aMano = hayCorte = false; pasos.length = 0; medir(); b.remove(); elegir('marcar'); adelantar(); est('Esta es la foto completa. Pintá el perfume que querés.'); botones(); } catch (e) { console.error(e); b.disabled = false; est('No pude abrir la foto original.'); }
      } else if ('ok' in t) {
        listo.disabled = true; const sil = s.toDataURL('image/png');
        try { if (entera) { est('Acercando el perfume en alta definición…'); await new Promise(r => setTimeout(r, 60)); const { acercar } = await import('./estudio.js'); res = await acercar(archivo, sil, aMano); } else res = { sil }; } catch (e) { console.error(e); res = { sil, src: img.src }; }
        d.close();
      }
    });
    d.addEventListener('close', () => { frenar(); ok(res); }); medir(); elegir('marcar'); adelantar(); botones();
  });
}
