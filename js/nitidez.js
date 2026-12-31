// Alta definición sin inventar: agranda con cuidado, quita el grano y enfoca solo con el detalle que ya está en la foto. Las letras de la etiqueta no cambian.
import { cargar, lienzo } from './recorte.js';
const respiro = () => new Promise(r => setTimeout(r)), lim = (v, a, b) => v < a ? a : v > b ? b : v;
// Promedio en una ventana de lado 2r+1, en tiempo constante por píxel.
function caja(s, w, h, r) {
  const t = new Float32Array(w * h), o = new Float32Array(w * h), n = 2 * r + 1;
  for (let y = 0; y < h; y++) { const f = y * w; let a = 0; for (let k = -r; k <= r; k++) a += s[f + lim(k, 0, w - 1)]; for (let x = 0; x < w; x++) { t[f + x] = a / n; a += s[f + Math.min(w - 1, x + r + 1)] - s[f + Math.max(0, x - r)]; } }
  const c = new Float32Array(w); for (let k = -r; k <= r; k++) { const f = lim(k, 0, h - 1) * w; for (let x = 0; x < w; x++) c[x] += t[f + x]; }
  for (let y = 0; y < h; y++) { const f = y * w, m = Math.min(h - 1, y + r + 1) * w, q = Math.max(0, y - r) * w; for (let x = 0; x < w; x++) { o[f + x] = c[x] / n; c[x] += t[m + x] - t[q + x]; } }
  return o;
}
// Mínimo y máximo de los vecinos: el enfoque no puede pasarse, así no aparecen halos blancos.
function extremos(s, w, h, r) {
  const pasa = (e, f) => { const t = new Float32Array(w * h), o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = e[y * w + x]; for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) v = f(v, e[y * w + k]); t[y * w + x] = v; } for (let y = 0; y < h; y++) { const a = Math.max(0, y - r), b = Math.min(h - 1, y + r); for (let x = 0; x < w; x++) { let v = t[y * w + x]; for (let k = a; k <= b; k++) v = f(v, t[k * w + x]); o[y * w + x] = v; } } return o; };
  return [pasa(s, (a, b) => a < b ? a : b), pasa(s, (a, b) => a > b ? a : b)];
}
// Grano de la foto (0 a 255), medido en las zonas lisas del perfume.
function grano(Y, A, w, h) {
  const v = []; for (let y = 1; y < h - 1; y += 2) for (let x = 1; x < w - 1; x += 2) { const i = y * w + x; if (A[i] < 200 || Y[i] < 12 || Y[i] > 243) continue; if (Math.abs(Y[i + 1] - Y[i - 1]) + Math.abs(Y[i + w] - Y[i - w]) > 14) continue; v.push(Math.abs(4 * Y[i] - 2 * (Y[i - 1] + Y[i + 1] + Y[i - w] + Y[i + w]) + Y[i - w - 1] + Y[i - w + 1] + Y[i + w - 1] + Y[i + w + 1])); }
  if (v.length < 500) return 0; v.sort((a, b) => a - b); return v[v.length >> 1] / .6745 / 6;
}
// Qué tan de golpe cambian los bordes: cerca de 1 ya está nítida, cerca de 0 está borrosa.
function filo(Y, A, w, h) {
  const v = []; for (let y = 4; y < h - 4; y += 2) for (let x = 4; x < w - 4; x += 2) { const i = y * w + x; if (A[i] < 200) continue; const g = Math.abs(Y[i + 1] - Y[i - 1]), k = Math.abs(Y[i + 4] - Y[i - 4]); if (k > 40) v.push(Math.min(1, g / k)); }
  if (v.length < 200) return .6; v.sort((a, b) => a - b); return v[Math.floor(v.length * .75)];
}
export async function nitidez(img, sil, lado = 1600) {
  const largo = Math.max(img.width, img.height), e = Math.min(2, Math.max(1, lado / largo)), w = Math.round(img.width * e), h = Math.round(img.height * e);
  // Se mide sobre la foto sin agrandar, que es la información real.
  const leer = (im, W, H) => { const x = lienzo(W, H).getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, W, H); return [x, x.getImageData(0, 0, W, H)]; };
  const luma = d => { const Y = new Float32Array(d.length / 4); for (let i = 0; i < Y.length; i++) Y[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]; return Y; }, alfa = d => { const A = new Uint8Array(d.length / 4); for (let i = 0; i < A.length; i++) A[i] = d[i * 4 + 3]; return A; };
  const s = await cargar(sil), Yo = luma(leer(img, img.width, img.height)[1].data), Ao = alfa(leer(s, img.width, img.height)[1].data), g = grano(Yo, Ao, img.width, img.height), f = filo(Yo, Ao, img.width, img.height);
  const [x, im] = leer(img, w, h), d = im.data, Y = luma(d); await respiro();
  // 1. Grano: filtro guiado, alisa lo liso y respeta los bordes.
  let L = Y; if (g > .8) {
    const r = e > 1.4 ? 3 : 2, eps = (g * 1.6) ** 2, m = caja(Y, w, h, r), q = new Float32Array(Y.length); for (let i = 0; i < q.length; i++) q[i] = Y[i] * Y[i]; const c = caja(q, w, h, r), a = new Float32Array(Y.length), b = q;
    for (let i = 0; i < a.length; i++) { const v = Math.max(0, c[i] - m[i] * m[i]); a[i] = v / (v + eps); b[i] = m[i] * (1 - a[i]); } await respiro();
    const ma = caja(a, w, h, r), mb = caja(b, w, h, r); L = new Float32Array(Y.length); for (let i = 0; i < L.length; i++) L[i] = ma[i] * Y[i] + mb[i]; await respiro();
  }
  // 2. Enfoque en dos escalas: más fuerte cuanto más borrosa, casi nada si ya está nítida.
  const falta = lim((.75 - f) / .4, 0, 1), k1 = .35 + falta * .75, k2 = .12 + falta * .4, r1 = Math.max(1, Math.round(e)), b1 = caja(caja(L, w, h, r1), w, h, r1); await respiro();
  const b2 = caja(caja(L, w, h, r1 * 3), w, h, r1 * 3); await respiro(); const [mn, mx] = extremos(L, w, h, r1 + (falta > .5 ? 1 : 0)); await respiro();
  // 3. Volumen: apenas más contraste local, para que vidrio y metal tengan cuerpo.
  const b3 = caja(L, w, h, Math.round(Math.max(w, h) * .025)), piso = 1 + g * .9;
  for (let i = 0; i < L.length; i++) {
    const v = L[i], nucleo = u => { const a = Math.abs(u); return a <= piso ? u * (a / piso) * .5 : u - Math.sign(u) * piso * .5; }; let n = v + nucleo(v - b1[i]) * k1 * 1.6 + nucleo(v - b2[i]) * k2;
    n = lim(n, mn[i] - 3, mx[i] + 3); n += lim((v - b3[i]) * .06, -5, 5); const D = n - Y[i], j = i * 4; d[j] += D; d[j + 1] += D; d[j + 2] += D;
  }
  x.putImageData(im, 0, 0); return { url: x.canvas.toDataURL('image/png'), grano: g, filo: f, aumento: e };
}
