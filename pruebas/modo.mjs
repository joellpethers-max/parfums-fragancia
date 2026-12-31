// Interruptor Femenino / Masculino: cada lado muestra solo lo suyo y la tienda abre siempre en Femenino. Con los datos de demostración. Uso: node modo.mjs puerto
import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const U=`http://localhost:${process.argv[2]||8123}/`,b=await chromium.launch(),errs=[],ck=(n,c)=>{console.log(c?'ok   ':'FALLA',n);if(!c)process.exitCode=1};
const L={ella:{fondo:'rgb(255, 255, 255)',g:'Mujer,Unisex',no:'Hombre',t:'Femenino'},el:{fondo:'rgb(10, 26, 56)',g:'Hombre,Unisex',no:'Mujer',t:'Masculino'}},INI='ella',OTRO=INI==='el'?'ella':'el',ENTRADA=/243, 169, 192/;
await Promise.all([320,390,860,1280].map(async w=>{
  const c=await b.newContext({viewport:{width:w,height:w<800?640:800}}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\./,r=>r.abort());await p.route('**/js/config.js',r=>r.fulfill({contentType:'text/javascript',body:'export const CONFIG={firebase:null,demo:true,admins:[]}'}));
  const est=()=>p.evaluate(()=>{const g=[...new Set([...document.querySelectorAll('.prod small')].map(x=>/Mujer|Hombre|Unisex/.exec(x.textContent)?.[0]))].sort().join();return{g,fondo:getComputedStyle(document.querySelector('header')).backgroundColor,ancho:document.documentElement.scrollWidth-innerWidth,marcado:document.querySelector('[data-ir-modo][aria-pressed=true]')?.textContent,alto:Math.min(...[...document.querySelectorAll('.modo button')].map(x=>x.offsetHeight)),filtros:document.querySelectorAll('.col-f,[data-genero]').length,viejo:/r[ée]plica|\boriginal(es)?\b/i.test(document.body.innerText)}});
  const bien=(n,m,e)=>ck(`${w} ${n} (${e.g})`,e.fondo===L[m].fondo&&e.g===L[m].g&&e.marcado===L[m].t&&!e.filtros&&e.ancho<=0&&e.alto>=44&&!e.viejo);
  const entrar=async u=>{await p.goto('about:blank');await p.goto(u,{waitUntil:'commit'});await p.waitForSelector('#entrada',{state:'attached'});const f=await p.waitForFunction(()=>{const x=getComputedStyle(document.querySelector('#entrada')).backgroundImage;return x!=='none'&&x}).then(x=>x.jsonValue());await p.waitForSelector('.prod',{state:'attached'});await p.waitForSelector('#entrada',{state:'detached'});return f};
  const pasar=async m=>{await p.click(`.modo [data-ir-modo=${m}]`);await p.waitForTimeout(700);await p.waitForFunction(x=>![...document.querySelectorAll('.prod small')].some(e=>e.textContent.includes(x)),L[m].no,{timeout:8000}).catch(()=>{})};
  ck(w+' color de la entrada',ENTRADA.test(await entrar(U)));bien('abre en '+L[INI].t,INI,await est());
  await pasar(OTRO);bien('cambia a '+L[OTRO].t,OTRO,await est());
  await p.evaluate(()=>{location.hash='#disenador'});await p.waitForSelector('.sec .prod');bien('la sección respeta el lado',OTRO,await est());
  await p.evaluate(()=>document.querySelector('[data-lupa]').click());await p.fill('#buscar','a');const h=[...new Set((await p.locator('#lupa-r .lu-p small').allTextContents()).map(x=>/Mujer|Hombre|Unisex/.exec(x)?.[0]))].sort().join();ck(w+' el buscador busca en todos ('+h+')',h==='Hombre,Mujer,Unisex');await p.evaluate(()=>document.querySelector('#lupa').close());
  await entrar(U);bien('al volver a entrar abre otra vez en '+L[INI].t,INI,await est());
  await pasar(OTRO);await pasar(INI);bien('ida y vuelta',INI,await est());
  await c.close();
}));
ck('sin errores '+errs,!errs.length);await b.close();
