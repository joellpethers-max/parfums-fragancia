// Recién conectado Firebase, con la base vacía: se ven los perfumes de tienda/ y el primer cambio los copia. Necesita el emulador. Uso: node arranque.mjs [puerto]
import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const U=`http://localhost:${process.argv[2]||8123}/`,R='http://127.0.0.1:8080',D='projects/demo-parfums/databases/(default)/documents',ck=(n,c)=>{console.log(c?'ok   ':'FALLA',n);if(!c)process.exitCode=1},vaciar=()=>fetch(`${R}/emulator/v1/${D}`,{method:'DELETE'});await vaciar();
const b=await chromium.launch(),p=await b.newPage(),er=[];p.setDefaultTimeout(20000);p.on('pageerror',e=>er.push(e.message));
await p.route('**/js/config.js',r=>r.fulfill({contentType:'text/javascript',body:"export const CONFIG={firebase:{apiKey:'x',projectId:'demo-parfums',appId:'a',authDomain:'x'},catalogo:'tienda/',emulador:true,admins:['joellpethers@gmail.com']}"}));
const n=(await(await fetch(U+'tienda/catalogo.json')).json()).productos.length;await p.goto(U);await p.waitForSelector('.prod',{state:'attached'});await p.waitForSelector('#entrada',{state:'detached'});await p.waitForTimeout(3000);
ck('se ven los perfumes con la base vacía',await p.evaluate(async()=>{const{E}=await import('./js/app.js');return E.t.productos.length})===n);
ck('se ven sus fotos',await p.evaluate(async()=>{const{E}=await import('./js/app.js'),x=E.t.productos[0];return(await E.motor.foto(x.hd))?.startsWith('data:image')&&!!(await E.motor.silueta(x.hd))}));
ck('administrador a la vista',await p.locator('#btn-admin').count()===1&&!await p.evaluate(()=>document.querySelector('#btn-admin').hidden));
await p.evaluate(async()=>{const{E}=await import('./js/app.js');await E.motor.entrar();await E.motor.cambiar(t=>{t.productos.find(x=>x.id==='VANGEL').precio=123000})});await p.waitForTimeout(1500);
const g=await(await fetch(`${R}/v1/${D}/publico/tienda`)).json(),l=g.fields?.productos.arrayValue.values||[];ck(`el primer cambio copia los ${n} (${l.length})`,l.length===n&&l.some(x=>x.mapValue.fields.id.stringValue==='VANGEL'&&x.mapValue.fields.precio.integerValue==='123000'));
ck('y la página lo muestra',await p.evaluate(async()=>{const{E}=await import('./js/app.js');return E.t.productos.find(x=>x.id==='VANGEL').precio})===123000);ck('sin errores '+er,!er.length);await vaciar();await b.close();
