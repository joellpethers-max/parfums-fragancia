import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
import fs from 'fs';fs.mkdirSync('shots',{recursive:true});
const fb=process.argv[2]==='fb';const b=await chromium.launch();
const o={reducedMotion:'reduce',geolocation:{latitude:-25.2867,longitude:-57.647},permissions:['geolocation','clipboard-write']};
const errs=[],mk=async(v,m)=>{const c=await b.newContext({...o,viewport:v,isMobile:!!m,hasTouch:!!m});const p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&errs.push(m.text()));
 await p.route(/openstreetmap|fonts\./,r=>r.abort());
 if(!fb)await p.route('**/js/config.js',r=>r.fulfill({contentType:'text/javascript',body:"export const CONFIG={firebase:null,demo:true,admins:['joellpethers@gmail.com']}"}));
 if(fb)await p.route('**/js/config.js',r=>r.fulfill({contentType:'text/javascript',body:"export const CONFIG={firebase:{apiKey:'x',projectId:'demo-parfums',appId:'a',authDomain:'x'},emulador:true,admins:['joellpethers@gmail.com']}"}));
 await p.route('https://wa.me/**',r=>r.fulfill({status:204}));await p.goto('http://localhost:8123/');return p};
const nav=async(q,x)=>{if(await q.isVisible('#btn-menu'))await q.click('#btn-menu');await q.click(x)}; // en el celular los enlaces están en el menú
const ck=(n,c)=>{console.log(c?'ok   ':'FALLA',n);if(!c)process.exitCode=1};
const S=n=>`shots/${fb?'fb-':''}${n}.png`;
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
const p=await mk({width:1280,height:850});
if(fb){await p.waitForSelector('#avisame:not([hidden])');ck('sin catálogo avisa que está en preparación',/en preparación/.test(await p.textContent('#titulo'))&&await p.isHidden('#btn-carrito'));
 await p.evaluate(()=>{window.correoPrueba='otro@gmail.com'});await p.click('#btn-admin');await p.waitForFunction(()=>/no tiene acceso/.test(document.querySelector('#aviso').textContent));ck('otra cuenta rechazada',await p.isHidden('#panel'));
 await p.evaluate(()=>{window.correoPrueba=''});}
else{await p.waitForSelector('.puerta');await p.screenshot({path:S('inicio')});await nav(p,'nav a[href="#disenador"]');await p.waitForSelector('.prod');ck('un panel por seccion',await p.locator('.sec').count()===1&&await p.textContent('#titulo')==='Perfumes de diseñador'&&await p.isHidden('#buscar'));await p.screenshot({path:S('seccion')});await p.click('#logo');await p.waitForSelector('#entrada',{state:'detached'});await p.click('header [data-lupa]');await p.fill('#buscar','mora');ck('busqueda general',await p.locator('.lu-p').count()===2);await p.fill('#buscar','zzz');ck('busqueda sin resultados ofrece ayuda',await p.locator('#lupa-r a[href*="wa.me"]').count()===1);await p.click('#lupa .cerrar');
 const nCol=()=>p.locator('#coleccion .prod:visible').count(),tot=await nCol();await p.click('[data-ir-modo=el]');await p.waitForTimeout(700);ck('el interruptor cambia la coleccion',await nCol()>0&&await nCol()!==tot);await p.click('[data-ir-modo=ella]');await p.waitForTimeout(700);ck('y vuelve',await nCol()===tot);
 await p.click('header [data-favoritos]');ck('favoritos vacio',/corazón/.test(await p.textContent('dialog[open]')));await p.keyboard.press('Escape');}
await p.click('#btn-admin');await p.waitForSelector('#panel:not([hidden]) .tabs');
await p.click('[data-tab=productos]');
for(let i=1;i<=(fb?4:1);i++){await p.click('[data-nuevo]');await p.fill('#e-nom','<b>Prueba</b> '+i);await p.fill('#e-pre',String(i*100)+'.000');await p.setInputFiles('#e-foto',{name:'a.png',mimeType:'image/png',buffer:png});await p.waitForSelector('#e-prev img',{state:'attached'});await p.click('dialog[open] [type=submit]');await p.waitForSelector('dialog[open]',{state:'detached'});}
ck('producto con foto y texto escapado',await p.locator('#regs b',{hasText:'<b>Prueba</b> 1'}).count()===1);
await p.setInputFiles('#varias',[{name:'mi_perfume-uno.png',mimeType:'image/png',buffer:png},{name:'dos.png',mimeType:'image/png',buffer:png}]);await p.click('#v-ok');await p.waitForSelector('dialog[open]',{state:'detached'});
await p.waitForTimeout(300);ck('fotos en lote',await p.locator('#regs b',{hasText:'mi perfume uno'}).count()===1);
await p.screenshot({path:S('panel')});
await p.click('[data-tab=packs]');await p.click('[data-npack=disenador]');await p.fill('#k-n','2');await p.click('#k-auto');await p.screenshot({path:S('pack')});
const bar=await p.$$eval('.lista input:checked',x=>x.length),pr=await p.inputValue('#k-pre');ck('pack auto 2 baratos, precio '+pr,bar===2&&(!fb||pr==='270000'));
await p.click('dialog[open] [type=submit]');await p.waitForSelector('dialog[open]',{state:'detached'});
await p.click('[data-tab=ajustes]');await p.fill('[data-c=banco]','Banco X');await p.fill('[data-c=numero]','12345');ck('whatsapp cargado',await p.inputValue('#a-wa')==='595976461032');await p.fill('#a-tra','Trans Uno\nTrans Dos');await p.fill('#a-env','25000');await p.click('#f-aj [type=submit]');
await p.waitForFunction(()=>document.querySelector('#aviso').textContent==='Guardado');await p.screenshot({path:S('ajustes')});
await p.click('#btn-admin');
// cliente: en demo es el mismo navegador; en fb es otro sin sesion
const c=fb?await mk({width:390,height:800},true):p;await nav(c,'nav a[href="#disenador"]');await c.waitForSelector('.prod');
if(!fb)await c.setViewportSize({width:390,height:800});
await c.screenshot({path:S('movil')});
ck('sin desborde',await c.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
const sinP=c.locator('.prod',{hasText:'mi perfume'}).first();ck('sin precio pide consultar',/Consultar precio/.test(await sinP.textContent()));await c.evaluate(()=>{window.__o=window.open;window.open=u=>{window.__u=u}});await sinP.locator('[data-prod]').click();ck('sin precio no entra al carrito',await c.textContent('#cuenta')==='0'&&/wa\.me/.test(await c.evaluate(()=>{window.open=window.__o;return window.__u})));
await c.locator('[data-prod][aria-label^=Agregar]').first().click();await c.locator('[data-pack]').first().click();
await c.locator('[data-perso]').first().click();for(let i=0;i<3;i++)await c.locator('.lista input').nth(i).check();await c.screenshot({path:S('armar')});await c.click('#ok-pack');
ck('carrito 3',await c.textContent('#cuenta')==='3');
await c.click('#btn-carrito');await c.screenshot({path:S('carrito')});await c.click('#ir-pago');
await c.click('#f-pago [type=submit]');ck('valida nombre',/nombre/.test(await c.textContent('#f-pago .error')));
await c.fill('#p-nombre','Ana');await c.fill('#p-apellido','Prueba');await c.fill('#p-tel','0981555111');await c.selectOption('#p-dep','Central');await c.fill('#p-ciu','Luque');
await c.click('#f-pago [type=submit]');ck('exige mapa',/mapa/.test(await c.textContent('#f-pago .error')));
await c.click('#mi-ubi');await c.waitForSelector('.pin');ck('ubicacion exacta',/-25.2867,-57.647/.test(await c.getAttribute('#ubi-txt a','href')));
await c.click('#f-pago [type=submit]');ck('exige comprobante',/comprobante/.test(await c.textContent('#f-pago .error')));
await c.setInputFiles('#p-comp',{name:'c.png',mimeType:'image/png',buffer:png});await c.waitForSelector('#p-prev:not([hidden])');
await c.locator('#mapa').scrollIntoViewIfNeeded();await c.screenshot({path:S('pago')});
ck('sin desborde pago',await c.evaluate(()=>{const d=document.querySelector('dialog[open]');return d.scrollWidth<=d.clientWidth}));
await c.click('#f-pago [type=submit]');await c.waitForFunction(()=>/Falta un paso/.test(document.querySelector('dialog[open] h2')?.textContent));
const h=decodeURIComponent(await c.getAttribute('dialog[open] a.btn','href'));ck('whatsapp',h.startsWith('https://wa.me/595976461032')&&/Nombre: Ana Prueba/.test(h)&&/Luque, Central/.test(h)&&/maps\?q=-25.2867/.test(h));console.log(h);
const cod=(await c.textContent('.tu-codigo b')).trim(),viejas=process.argv[3]==='viejas';ck('codigo en el mensaje',h.includes('*Pedido '+cod+'*')&&(!fb||h.includes('#seguimiento-'+cod)));
await c.click('dialog[open] .cerrar');ck('carrito vacio',await c.textContent('#cuenta')==='0');
// transportadora
await c.locator('[data-prod][aria-label^=Agregar]').first().click();await c.click('#btn-carrito');await c.click('#ir-pago');await c.check('[value=transportadora]');await c.selectOption('#p-trans','Trans Dos');await c.click('#f-pago [type=submit]');ck('transportadora exige comprobante',/comprobante/.test(await c.textContent('#f-pago .error')));await c.setInputFiles('#p-comp',{name:'c.png',mimeType:'image/png',buffer:png});await c.waitForSelector('#p-prev:not([hidden])');await c.click('#f-pago [type=submit]');await c.waitForFunction(()=>/Falta un paso/.test(document.querySelector('dialog[open] h2')?.textContent));
ck('transportadora wa',/Trans Dos/.test(decodeURIComponent(await c.getAttribute('dialog[open] a.btn','href'))));await c.click('dialog[open] .cerrar');
if(!fb)await p.setViewportSize({width:1280,height:850});
await p.click('#btn-admin');await p.click('[data-tab=pedidos]');await p.waitForFunction(()=>document.querySelectorAll('.ped').length>=2);
ck('sin alertas falsas de precio '+(await p.locator('.alerta').allTextContents()),await p.locator('.alerta').count()===0);await p.screenshot({path:S('pedidos')});
await p.locator('[data-comp]').first().click();await p.waitForSelector('dialog[open] img');await p.click('dialog[open] .cerrar');
if(viejas){ck('reglas viejas: el pedido entra y el panel avisa',await p.locator('.alerta',{hasText:'reglas nuevas'}).count()===1);console.log('viejas ok');await b.close();process.exit()}
// seguimiento: en fb el cliente mira en vivo mientras el administrador publica
const v=fb?c:null;if(v){await nav(v,'nav a[href="#seguimiento"]');await v.locator('.mios a',{hasText:cod}).click();await v.waitForSelector('.seg');ck('cliente ve recibido',/Pedido recibido/.test(await v.textContent('.seg h2')));}
const ped=p.locator('.ped',{hasText:cod+':'});await ped.locator('[data-estado]').selectOption('enviado');await p.waitForFunction(()=>/cliente ya lo ve/.test(document.querySelector('#aviso').textContent));
await p.fill('#f-ped',cod);ck('buscar pedido',await p.locator('.ped').count()===1);await ped.locator('textarea').fill('Guía <b>123</b>');await ped.locator('[data-nota] [type=submit]').click();await p.waitForFunction(()=>/Guía/.test(document.querySelector('[data-notas]').textContent));await p.screenshot({path:S('notas')});
if(v){await v.waitForFunction(()=>/Guía <b>123<\/b>/.test(document.querySelector('.notas').textContent));ck('nota en vivo y escapada',/En camino/.test(await v.textContent('.seg h2')));ck('sin datos personales',!/Ana|Prueba,|0981|595981|Luque/.test(await v.textContent('.seg')));await v.waitForTimeout(400);await v.screenshot({path:S('seguir'),fullPage:true});ck('sin desborde seguir',await v.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const x=await mk({width:900,height:900});await x.goto('http://localhost:8123/#seguimiento-'+cod.toLowerCase());await x.reload();await x.waitForSelector('.seg');ck('otro equipo con el codigo',true);await x.fill('#s-cod','zzz999');await x.click('.seg-busca .btn');await x.waitForSelector('.seg-no');ck('codigo inexistente',/No encontramos/.test(await x.textContent('.seg-no')));await x.context().close();
 await v.click('#logo');await v.waitForSelector('.puerta');ck('vuelve a la tienda',await v.isHidden('#seguir'));}
await p.locator('[data-qnota]').first().click();await p.waitForFunction(()=>!/Guía/.test(document.querySelector('[data-notas]').textContent));ck('borrar nota',true);
const PROY='demo-parfums';let borrar=null;if(fb){ // pedido que entró sin seguimiento: el panel se lo crea solo, con el estado que ya tenía
 const u='http://127.0.0.1:8080/v1/projects/'+PROY+'/databases/(default)/documents/seguimiento/'+cod,H={headers:{Authorization:'Bearer owner'}};
 const hay=await fetch(u,H);ck('existe antes',hay.status===200);await p.goto('about:blank');await fetch(u,{...H,method:'DELETE'});ck('sin seguimiento',(await fetch(u,H)).status===404);
 await p.goto('http://localhost:8123/');await p.waitForSelector('.puerta');await p.click('#btn-admin');await p.waitForSelector('.ped');let d;for(let i=0;i<30&&!d?.fields;i++){await p.waitForTimeout(200);d=await(await fetch(u,H)).json();}
 ck('el panel crea el que falta',d.fields?.estado.stringValue==='enviado'&&!d.fields.pasos.arrayValue.values);
 await p.waitForSelector('#f-ped');for(let i=0;i<2;i++){await p.fill('#f-ped',cod);await p.locator('.ped a[href^="#seguimiento"]').click();await p.waitForSelector('.seg');ck('ver como cliente, vez '+(i+1),await p.isVisible('.seg'));await p.click('#btn-admin');await p.waitForSelector('#f-ped');}
 const y=await mk({width:390,height:780},true);await y.goto('http://localhost:8123/#seguimiento');for(const t of['Pedido '+cod,'*Pedido '+cod+'*',' '+cod.toLowerCase()+' ','http://localhost:8123/#seguimiento-'+cod]){await y.goto('http://localhost:8123/#seguimiento');await y.waitForFunction(()=>document.querySelector('#s-cod')?.value==='');await y.fill('#s-cod',t);await y.click('.seg-busca .btn');await y.waitForSelector('.seg');ck('pegar "'+t+'"',/En camino/.test(await y.textContent('.seg h2')));}
 // borrar un pedido: se va junto con su comprobante y su seguimiento, y el cliente deja de verlo
 borrar=async()=>{const y=await mk({width:390,height:780},true);await y.goto('http://localhost:8123/#seguimiento-'+cod);await y.waitForSelector('.seg');await p.keyboard.press('Escape');await p.waitForSelector('#f-ped');const base=u.split('/seguimiento/')[0],pid=d.fields.pedido.stringValue,st=async r=>(await fetch(base+'/'+r,H)).status;ck('comprobante guardado',await st('comprobantes/'+pid)===200);
 await p.fill('#f-ped',cod);await p.click('[data-qped]');await p.click('[data-no]');ck('volver no borra',await st('pedidos/'+pid)===200);
 const antes=await p.locator('[data-qped]').count();await p.click('[data-qped]');await p.click('[data-si]');await p.waitForFunction(()=>/Pedido borrado/.test(document.querySelector('#aviso').textContent));await y.waitForSelector('.seg-no');await p.waitForTimeout(1200);
 ck('borrado completo',antes===1&&await st('pedidos/'+pid)===404&&await st('comprobantes/'+pid)===404&&await st('seguimiento/'+cod)===404&&await p.locator('[data-qped]').count()===0);await p.fill('#f-ped','');ck('los demas pedidos siguen',await p.locator('.ped').count()>0);
 await p.goto('about:blank');await p.goto('http://localhost:8123/#pedido-'+pid);await p.waitForFunction(()=>/No encontré ese pedido/.test(document.querySelector('#aviso').textContent));ck('enlace de un pedido borrado avisa',true);await y.context().close();};
 await y.context().close();}
await p.fill('#f-ped','');
if(!fb){await p.click('.ped:has-text("'+cod+':") a[href^="#seguimiento"]');await p.waitForSelector('.seg');await p.screenshot({path:S('seguir')});await p.click('#logo');await p.waitForSelector('#guia');for(let i=0;i<3&&await p.locator('.guia-o button').count();i++)await p.locator('.guia-o button').first().click();ck('guia recomienda',await p.locator('.guia-r .prod,.an-f .fr').count()>0);await nav(p,'nav a[href="#disenador"]');await p.locator('.grilla .fav').first().click();ck('favorito',await p.locator('.grilla .fav[aria-pressed=true]').count()===1);await p.click('#logo');await p.waitForSelector('#guia');await p.screenshot({path:S('guia'),fullPage:true});await p.click('#btn-admin');await p.waitForSelector('.ped');}
const nn=(await p.textContent('.tabs')).match(/\((\d+)/)?.[1];console.log('nuevos',nn);await p.locator('.ped:has(option[value=nuevo]:checked) [data-estado]').first().selectOption('pagado');await p.waitForFunction(()=>!/nuevo/.test(document.querySelector('.tabs').textContent));ck('estado',true);
if(fb){const id=h.match(/#pedido-(\w+)/)[1];await p.goto('about:blank');await p.goto('http://localhost:8123/#pedido-'+id);await p.waitForSelector('dialog[open] img');ck('enlace del mensaje abre el comprobante',true);const a=await mk({width:800,height:700});await a.goto('about:blank');await a.goto('http://localhost:8123/#pedido-'+id);await a.waitForTimeout(1500);ck('enlace no muestra nada a otros',await a.isHidden('#panel')&&await a.locator('dialog[open]').count()===0);}
if(borrar)await borrar();
ck('sin errores js '+errs.join('|'),!errs.length);await b.close();process.exit();
