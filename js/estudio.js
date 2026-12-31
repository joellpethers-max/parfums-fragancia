// Foto de estudio automática y gratis, dentro del navegador: nada sale del equipo ni usa servicios pagos.
// No se usa IA para "inventar" definición: se probó y deformaba las letras chicas de las etiquetas.
import { cargar, lienzo, recortar, recortarMarcado } from './recorte.js';
import { achicar } from './util.js';
import { nitidez } from './nitidez.js';
const LADO = 1600, media = v => { const s = [...v].sort((a, b) => a - b); return s[s.length >> 1] || 0; };
const px = (im, w, h) => { const c = lienzo(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h); return [c, x, x.getImageData(0, 0, w, h)]; };

// Quita el tinte de la lámpara y aclara la foto, solo si el fondo es un blanco confiable.
async function luz(src, sil) {
  const img = await cargar(src), s = await cargar(sil), w = 160, h = Math.max(1, Math.round(w * img.height / img.width)), d = px(img, w, h)[2].data, a = px(s, w, h)[2].data, f = [[], [], []];
  for (let i = 0; i < w * h; i++) if (a[i * 4 + 3] < 5) for (let k = 0; k < 3; k++) f[k].push(d[i * 4 + k]);
  if (f[0].length < w * h * .08) return src;
  const [r, g, b] = f.map(media), min = Math.min(r, g, b), max = Math.max(r, g, b), parejo = media(f[1].map(v => Math.abs(v - g))) < 14;
  // un fondo rosado o de color no es tinte de lámpara: no se toca
  if (!parejo || min < 140 || max - min > 45 || Math.abs(g - (r + b) / 2) > 7) return src;
  const sube = Math.min(1.2, Math.max(1, 242 / max)), gan = [r, g, b].map(v => (1 + (max / v - 1) * .8) * sube); if (Math.max(...gan) < 1.02) return src;
  const tabla = gan.map(q => Uint8ClampedArray.from({ length: 256 }, (_, v) => { const t = v * q; return t < 225 ? t : 225 + 30 * (1 - Math.exp(-(t - 225) / 30)); }));
  const [c, x, im] = px(img, img.width, img.height), p = im.data; for (let i = 0; i < p.length; i += 4) for (let k = 0; k < 3; k++) p[i + k] = tabla[k][p[i + k]];
  x.putImageData(im, 0, 0); return achicar(c.toDataURL('image/png'), LADO, 800000, .93);
}
// Un rectángulo (0 a 1) de la foto original, con todos sus píxeles.
async function pedazo(img, r) {
  const w = Math.round(r.w * img.width), h = Math.round(r.h * img.height), e = Math.min(1, 2200 / Math.max(w, h)), c = lienzo(Math.round(w * e), Math.round(h * e)), x = c.getContext('2d');
  x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, r.x * img.width, r.y * img.height, w, h, 0, 0, c.width, c.height);
  return achicar(c.toDataURL('image/png'), LADO, 800000, .93);
}
// Lo marcado con pincel en la foto entera pasa a ser la foto del perfume, de cerca y en HD. aMano: respeta el borde corregido.
export async function acercar(archivo, sil, aMano, avisar, firme) {
  const url = URL.createObjectURL(archivo);
  try {
    const [img, s] = await Promise.all([cargar(url), cargar(sil)]), W = s.width, H = s.height, a = px(s, W, H)[2].data; let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let i = 0; i < W * H; i++) if (a[i * 4 + 3] > 128) { const X = i % W, Y = (i / W) | 0; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
    const ax = Math.max((x1 - x0) * .14, (y1 - y0) * .05), ay = (y1 - y0) * .1, x = Math.max(0, x0 - ax) / W, y = Math.max(0, y0 - ay) / H, r = { x, y, w: Math.min(1, (x1 + 1 + ax) / W) - x, h: Math.min(1, (y1 + 1 + ay) / H) - y };
    const src = await pedazo(img, r), i = await cargar(src), e = Math.min(1, 1024 / Math.max(i.width, i.height)), c = lienzo(Math.round(i.width * e), Math.round(i.height * e)), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(s, r.x * W, r.y * H, r.w * W, r.h * H, 0, 0, c.width, c.height);
    const fino = !aMano && await recortarMarcado(src, c, avisar, firme) || c.toDataURL('image/png'); return definir({ src: await luz(src, fino), sil: fino, chica: Math.max((x1 - x0) / W * img.width, (y1 - y0) / H * img.height) < 800 }, avisar);
  } finally { URL.revokeObjectURL(url); }
}
// Último paso antes de guardar: la foto en alta definición. Si algo falla queda la foto sin tocar.
async function definir(r, avisar) {
  if (!r.sil) return r; avisar?.('Mejorando la foto en alta definición…'); await new Promise(k => setTimeout(k, 60));
  try { const n = await nitidez(await cargar(r.src), r.sil, LADO); return { ...r, hd: true, src: await achicar(n.url, LADO, 800000, .93) }; } catch (e) { console.warn('Nitidez:', e.message); return r; }
}
// Encuentra el frasco (sin la caja) en la foto original y recorta alrededor, así todos los píxeles HD son del perfume.
export async function estudio(archivo, avisar) {
  const entera = await achicar(archivo, LADO, 800000, .93), sil = await recortar(entera, avisar, true); if (!sil) return { src: entera, sil: null, chica: false };
  try { return await acercar(archivo, sil, false, avisar, true); } catch (e) { console.warn('Acercar:', e.message); return definir({ src: await luz(entera, sil), sil, chica: false }, avisar); }
}
