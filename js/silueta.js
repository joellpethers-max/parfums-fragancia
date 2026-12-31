// Une la foto con su silueta. Trabaja solo con píxeles, así corre igual en la página o en segundo plano (obrero.js).
// im: la foto; sil: la silueta, 'alfa' si la foto ya es transparente, o nada. lienzo(w, h) crea el canvas.
export function componer(im, sil, lado, lienzo) {
  const e = Math.min(1, lado / Math.max(im.width, im.height)), w = Math.round(im.width * e), h = Math.round(im.height * e);
  const c = lienzo(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h);
  const I = x.getImageData(0, 0, w, h), p = I.data; let x0 = 0, y0 = 0, x1 = w - 1, y1 = h - 1;
  if (sil) {
    const m = lienzo(w, h).getContext('2d', { willReadFrequently: true }); m.imageSmoothingQuality = 'high'; m.drawImage(sil === 'alfa' ? im : sil, 0, 0, w, h); const a = m.getImageData(0, 0, w, h).data;
    x0 = w; y0 = h; x1 = y1 = 0;
    for (let i = 0; i < w * h; i++) { const v = a[i * 4 + 3]; p[i * 4 + 3] = v; if (v > 40) { const X = i % w, Y = (i / w) | 0; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } }
    if (x1 - x0 < 8 || y1 - y0 < 8) return componer(im, null, lado, lienzo);
    // el borde toma el color de adentro del frasco: así no queda un hilo del fondo viejo
    const R = Math.max(3, Math.round(Math.max(w, h) / 260)), O = p.slice(), N = 8, giro = Array.from({ length: N }, (_, k) => [Math.cos(k * 2 * Math.PI / N), Math.sin(k * 2 * Math.PI / N)]), al = (X, Y) => X < 0 || Y < 0 || X >= w || Y >= h ? 0 : O[(Y * w + X) * 4 + 3];
    for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
      const i = (Y * w + X) * 4, v = O[i + 3]; if (v < 3 || v > 250 && al(X - R, Y) > 250 && al(X + R, Y) > 250 && al(X, Y - R) > 250 && al(X, Y + R) > 250) continue;
      let r = 0, g = 0, b = 0, n = 0; for (let d = R; d <= R * 2.5 && !n; d += R * .75) for (const [u, t] of giro) { const q = Math.round(X + u * d), s = Math.round(Y + t * d); if (al(q, s) < 250 || al(Math.round(X + u * (d + R)), Math.round(Y + t * (d + R))) < 250) continue; const j = (s * w + q) * 4; r += O[j]; g += O[j + 1]; b += O[j + 2]; n++; }
      if (!n) continue; const k = v > 250 ? .45 : .85; p[i] += (r / n - p[i]) * k; p[i + 1] += (g / n - p[i + 1]) * k; p[i + 2] += (b / n - p[i + 2]) * k;
    }
    x.putImageData(I, 0, 0);
  }
  // color del escenario: el más vivo del perfume
  let r = 0, g = 0, b = 0, n = .001; for (let i = 0; i < p.length; i += 64) { if (p[i + 3] < 200) continue; const M = Math.max(p[i], p[i + 1], p[i + 2]), v = (M - Math.min(p[i], p[i + 1], p[i + 2])) ** 2 + 1; r += p[i] * v; g += p[i + 1] * v; b += p[i + 2] * v; n += v; }
  const o = lienzo(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0);
  return { lienzo: o, tipo: sil ? 'image/png' : 'image/jpeg', tono: [r / n, g / n, b / n].map(Math.round), corte: !!sil };
}
