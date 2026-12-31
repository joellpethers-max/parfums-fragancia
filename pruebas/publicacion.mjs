// Hace la imagen de una publicación de Instagram (1080x1350) con la marca de la tienda.
// Uso: node pruebas/publicacion.mjs datos.json salida.jpg
// datos.json: {"lado":"rosa"|"azul","titulo":"...","puntos":[["Corto","Explicación"], ...hasta 3]}
import { createRequire } from 'module'; import fs from 'fs'; import { fileURLToPath } from 'url';
const R = fileURLToPath(new URL('..', import.meta.url)), pedir = createRequire(import.meta.url);
let pw; try { pw = pedir('playwright'); } catch { pw = pedir('/opt/node22/lib/node_modules/playwright'); }
const [, , de, a] = process.argv, d = JSON.parse(fs.readFileSync(de, 'utf8')), azul = d.lado === 'azul';
const e = s => String(s).replace(/[&<>]/g, c => `&#${c.charCodeAt(0)};`), logo = 'data:image/svg+xml;base64,' + fs.readFileSync(`${R}img/logo/marca-${azul ? 'azul' : 'rosa'}.svg`).toString('base64');
const h = `<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,600&family=Figtree:wght@500;700&display=block"><style>*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Figtree,sans-serif;color:${azul ? '#fff' : '#43102f'};background:${azul ? 'radial-gradient(circle at 80% 40%,#28518f,#0c1d40)' : 'radial-gradient(circle at 80% 40%,#ffe9ef,#f5adc4)'}}
h1{position:absolute;left:80px;right:80px;top:84px;font:600 96px/1.04 "Bodoni Moda",serif;text-wrap:balance;color:${azul ? '#f0d58c' : '#43102f'}}
img{position:absolute;height:900px;right:-190px;top:380px;filter:drop-shadow(0 34px 34px #0006)}
ul{position:absolute;left:80px;width:590px;top:430px;bottom:190px;list-style:none;padding:0;display:flex;flex-direction:column;justify-content:space-evenly}b{display:block;font-size:46px;line-height:1.15;margin-bottom:8px}li{font-size:35px;line-height:1.32;font-weight:500}
p{position:absolute;left:0;right:0;bottom:0;height:130px;display:flex;align-items:center;justify-content:space-between;padding:0 80px;background:#fff;color:#43102f;font-size:32px;font-weight:700}p span{font:600 44px "Bodoni Moda",serif}</style>
<h1>${e(d.titulo)}</h1><img src="${logo}"><ul>${d.puntos.slice(0, 3).map(([c, x]) => `<li><b>${e(c)}</b>${e(x)}</li>`).join('')}</ul><p><span>Parfums Fragancia</span>0976 461 032</p>`;
const n = await pw.chromium.launch(), p = await n.newPage({ viewport: { width: 1080, height: 1350 } });
await p.setContent(h, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
const mal = await p.evaluate(() => { const q = s => document.querySelector(s).getBoundingClientRect(), u = document.querySelector('ul'); return q('h1').bottom > 410 ? 'el título es largo' : u.scrollHeight > u.clientHeight ? 'los puntos son largos' : ''; });
await p.screenshot({ path: a, type: 'jpeg', quality: 95 }); await n.close();
if (mal) { console.error('No entra: ' + mal); process.exit(1); } console.log('ok', a);
