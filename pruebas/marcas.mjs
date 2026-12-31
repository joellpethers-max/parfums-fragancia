// Diseñadores: cada perfume en su marca, las más buscadas primero, y la ficha que abre con foto. node marcas.mjs [puerto]
import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const ck=(n,c)=>{console.log(c?'ok   ':'FALLA',n);if(!c)process.exitCode=1},b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await c.newPage(),er=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>er.push(e.message));
await p.route(/openstreetmap|fonts\./,r=>r.abort());await p.route('**/js/config.js',r=>r.fulfill({contentType:'text/javascript',body:"export const CONFIG={firebase:null,demo:true,admins:['a@a.com']}"}));
await p.route('**/pruebas/ejemplo.js',async r=>{const x=await r.fetch(),t=await x.text();r.fulfill({response:x,body:t.replace(/export (const|function) EJEMPLO/,'$1 EJ0')+"\nexport const EJEMPLO=()=>{const r=EJ0(),t=Array.isArray(r)?r[0]:r;t.productos.filter(p=>p.seccion==='disenador').forEach((p,i)=>{p.marca=['Lattafa','Dior','Rabanne'][i%3]});return r};"})});
await p.goto(`http://localhost:${process.argv[2]||8123}/`);await p.waitForSelector('#coleccion .prod',{state:'attached'});
const r=await p.evaluate(async()=>{const M=await import('./js/marcas.js'),q=(x)=>({id:x.nombre,seccion:'disenador',...x});
 const d=[q({nombre:'Zeta',marca:'Lattafa'}),q({nombre:'Sauvage',marca:'Christian Dior'}),q({nombre:'X',descripcion:'Cítrico, de Bond No. 9. Combina rosa.'}),q({nombre:'Y',descripcion:'Floral, de Giorgio Armani. Abre con rosa.'}),q({nombre:'Nuevo',marca:'Casa Nueva'}),q({nombre:'Miss Dior'}),q({nombre:'Copia',seccion:'miniaturas',marca:'Dior',descripcion:'Floral, de Dior. Abre con rosa.'})].map(x=>({...x,marca:M.marcaDe(x)}));
 return {m:d.map(x=>x.marca),o:M.marcas(d).map(g=>g.marca),bl:M.bloques(d).map(x=>x.titulo+x.ps.length),ps:M.ordenar(d).map(x=>x.nombre)}});
ck('reconoce la marca '+r.m,r.m.join()==='Lattafa,Dior,Bond No. 9,Armani,Casa Nueva,Dior,');
ck('orden por prestigio '+r.o,r.o.join()==='Dior,Armani,Bond No. 9,Lattafa,Casa Nueva,');
ck('bloques '+r.bl,r.bl.join()==='Dior2,Más diseñadores4,Miniaturas1');
const casas=await p.$$eval('#coleccion .casa b',l=>l.map(x=>x.textContent));ck('diseñadores en la colección: '+casas,casas.length>0);
await p.evaluate(()=>{location.hash='disenadores'});await p.waitForSelector('.sec .casas .casa');ck('panel de diseñadores',await p.textContent('#titulo')==='Diseñadores');
await p.click('.sec .casa');await p.waitForSelector('.sec .prod');const t=await p.textContent('#titulo');ck('entra a '+t,t===casas[0]&&(await p.$$eval('.sec .de-m',l=>l.map(x=>x.textContent))).every(x=>x===t));
await p.click('.sec .prod [data-ver]');await p.waitForSelector('dialog .lista3d .cara img');ck('la ficha abre con su foto y su marca',await p.textContent('dialog .marca-f')===t);
await p.click('dialog .marca-f');await p.waitForSelector('dialog.ficha-d',{state:'detached'});ck('la marca de la ficha lleva a su panel',await p.evaluate(()=>location.hash.startsWith('#marca-')));
await p.reload();await p.waitForSelector('.sec .prod');ck('la dirección de una marca se puede compartir',await p.textContent('#titulo')===t);
ck('sin errores '+er,!er.length);await b.close();
