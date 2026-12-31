// Lee la etiqueta en la foto del perfume para reconocerlo. Todo pasa en el equipo del administrador: la foto no se manda a ningún lado.
import { cargar, lienzo } from './recorte.js';
import { porEtiqueta } from './catalogo.js';
const base = new URL('../lib/leer/', import.meta.url).href;
export async function reconocer(archivo) {
  const url = typeof archivo === 'string' ? archivo : URL.createObjectURL(archivo); let w;
  try {
    const { default: T } = await import('../lib/leer/tesseract.esm.min.js'), im = await cargar(url);
    w = await T.createWorker('eng', 1, { workerPath: base + 'worker.min.js', corePath: base + 'tesseract-core-simd-lstm.wasm.js', langPath: base.slice(0, -1), gzip: true, workerBlobURL: false });
    await w.setParameters({ tessedit_pageseg_mode: '11', user_defined_dpi: '300' });
    let todo = '';
    for (const lado of [1300, 1000, 1800]) { // las letras se leen distinto según el tamaño: junta lo que sale en cada pasada
      const e = lado / Math.max(im.width, im.height), c = lienzo(Math.round(im.width * e), Math.round(im.height * e)), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
      const I = x.getImageData(0, 0, c.width, c.height), p = I.data; for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = (p[i] * .21 + p[i + 1] * .72 + p[i + 2] * .07 - 128) * 1.4 + 128; x.putImageData(I, 0, 0);
      todo += ' ' + (await w.recognize(c)).data.text; const r = porEtiqueta(todo), ml = todo.match(/\b(\d{2,3})\s?m[lL1I]\b/)?.[1]; if (r) return { ...r, ml: ml > 4 && ml < 501 ? +ml : 0 };
    }
    return null;
  } finally { w?.terminate(); if (url !== archivo) URL.revokeObjectURL(url); }
}
