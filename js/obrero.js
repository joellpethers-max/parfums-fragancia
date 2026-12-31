// Recorta las fotos en segundo plano: la página sigue respondiendo mientras tanto.
import { componer } from './silueta.js';
const abrir = async src => createImageBitmap(await (await fetch(src)).blob());
onmessage = async ({ data: { n, src, sil, lado } }) => {
  try {
    const [im, s] = await Promise.all([abrir(src), sil && abrir(sil)]), r = componer(im, s, lado, (w, h) => new OffscreenCanvas(w, h));
    const blob = await r.lienzo.convertToBlob({ type: r.tipo, quality: .93 }); im.close(); s?.close?.(); postMessage({ n, blob, tono: r.tono, corte: r.corte });
  } catch (e) { postMessage({ n, error: String(e?.message || e) }); }
};
