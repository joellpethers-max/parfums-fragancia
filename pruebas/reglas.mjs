import {initializeTestEnvironment as I,assertFails as F,assertSucceeds as S} from '@firebase/rules-unit-testing';
import {doc,getDoc,setDoc,getDocs,collection,writeBatch,serverTimestamp as ts,updateDoc,deleteDoc} from 'firebase/firestore';
import fs from 'fs';
const e=await I({projectId:'demo-reglas',firestore:{rules:fs.readFileSync(new URL('../firestore.rules',import.meta.url),'utf8'),host:'127.0.0.1',port:8080}});
await e.clearFirestore();
const tok=(m,v=true,p='google.com')=>({email:m,email_verified:v,firebase:{sign_in_provider:p}});
const an=e.unauthenticatedContext().firestore(),ad=e.authenticatedContext('a',tok('joellpethers@gmail.com')).firestore(),
ot=e.authenticatedContext('o',tok('otro@gmail.com')).firestore(),nv=e.authenticatedContext('n',tok('joellpethers@gmail.com',false)).firestore(),pw=e.authenticatedContext('p',tok('joellpethers@gmail.com',true,'password')).firestore();
let ok=0,bad=0;const t=async(n,p)=>{try{await p;ok++}catch(x){bad++;console.log('FALLA',n,x.message.slice(0,150))}};
const P=(o={})=>({codigo:'ABC234',nombre:'Ana',apellido:'B',documento:'',telefono:'595981123456',departamento:'Central',ciudad:'Luque',referencia:'',entrega:'ubicacion',transportadora:'',ubicacion:{lat:-25.3,lng:-57.5},items:[{id:'x'}],total:1000,envio:null,operacion:'',conComprobante:true,estado:'nuevo',fecha:ts(),...o});
const mk=(db,id,p,c)=>{const b=writeBatch(db);b.set(doc(db,'pedidos',id),p);if(c)b.set(doc(db,'comprobantes',id),{data:c});return b.commit()};
const T={entrega:'transportadora',transportadora:'X',ubicacion:null};
await t('admin escribe',S(setDoc(doc(ad,'publico/tienda'),{a:1})));await t('anon lee',S(getDoc(doc(an,'publico/tienda'))));
for(const[n,d]of[['anon',an],['otro',ot],['sinverif',nv],['clave',pw]]){await t(n+' escribe tienda',F(setDoc(doc(d,'publico/tienda'),{a:2})));await t(n+' escribe foto',F(setDoc(doc(d,'fotos/z'),{data:'a'})));await t(n+' lista pedidos',F(getDocs(collection(d,'pedidos'))));}
await t('pedido ubicacion',S(mk(an,'p1',P(),'data:image/jpeg;base64,'+'A'.repeat(900000))));
await t('pedido transp',S(mk(an,'p2',P(T),'data:x')));
await t('transp con comp',S(mk(an,'p3',P(T),'data:x')));
await t('transp sin comp',F(mk(an,'r1',P({...T,conComprobante:false}))));await t('transp miente comp',F(mk(an,'r2',P(T))));await t('ubic sin comp',F(mk(an,'p4',P({conComprobante:false}))));
await t('miente comp',F(mk(an,'p5',P())));
await t('comp solo',F(setDoc(doc(an,'comprobantes/p6'),{data:'a'})));
await t('comp en pedido ajeno',F(setDoc(doc(an,'comprobantes/p2'),{data:'a'})));
await t('pisar pedido',F(mk(an,'p1',P(),'data:x')));
await t('estado pagado',F(mk(an,'p7',P({...T,estado:'pagado'}),'data:x')));
await t('campo extra',F(mk(an,'p8',P({...T,z:1}),'data:x')));await t('total 0',F(mk(an,'p9',P({...T,total:0}),'data:x')));
await t('fuera PY',F(mk(an,'q1',P({ubicacion:{lat:-34.6,lng:-58.4}}),'data:x')));
await t('tel',F(mk(an,'q2',P({...T,telefono:'1'}),'data:x')));
await t('anon lee pedido',F(getDoc(doc(an,'pedidos/p1'))));await t('anon lee comp',F(getDoc(doc(an,'comprobantes/p1'))));await t('anon actualiza',F(updateDoc(doc(an,'pedidos/p1'),{estado:'pagado'})));
await t('admin lee',S(getDocs(collection(ad,'pedidos'))));await t('admin comp',S(getDoc(doc(ad,'comprobantes/p1'))));await t('admin estado',S(updateDoc(doc(ad,'pedidos/p1'),{estado:'pagado'})));await t('admin total',F(updateDoc(doc(ad,'pedidos/p1'),{total:1})));
const G=(o={})=>({pedido:'s1',estado:'nuevo',items:['1 x X'],pasos:[],fecha:ts(),...o});
const ms=(db,id,cod,p,g)=>{const b=writeBatch(db);b.set(doc(db,'pedidos',id),p);b.set(doc(db,'comprobantes',id),{data:'data:x'});b.set(doc(db,'seguimiento',cod),g);return b.commit()};
await t('pedido con seg',S(ms(an,'s1','ABC234',P(T),G())));await t('anon ve seg',S(getDoc(doc(an,'seguimiento/ABC234'))));await t('anon busca inexistente',S(getDoc(doc(an,'seguimiento/ZZZ999'))));
await t('anon lista seg',F(getDocs(collection(an,'seguimiento'))));await t('otro lista seg',F(getDocs(collection(ot,'seguimiento'))));
await t('seg suelto',F(setDoc(doc(an,'seguimiento/QQQ234'),G({pedido:'s1'}))));await t('seg sin pedido',F(setDoc(doc(an,'seguimiento/QQQ235'),G({pedido:'nada'}))));
await t('seg otro codigo',F(ms(an,'s2','OTR234',P(T),G({pedido:'s2'}))));await t('seg ya pagado',F(ms(an,'s3','PAG234',P({...T,codigo:'PAG234'}),G({pedido:'s3',estado:'pagado'}))));await t('seg con nota',F(ms(an,'s4','NOT234',P({...T,codigo:'NOT234'}),G({pedido:'s4',pasos:[{nota:'x'}]}))));await t('seg con telefono',F(ms(an,'s5','TEL234',P({...T,codigo:'TEL234'}),G({pedido:'s5',telefono:'1'}))));
await t('pisar seg ajeno',F(ms(an,'s6','ABC234',P(T),G({pedido:'s6'}))));for(const[n,d]of[['anon',an],['otro',ot],['sinverif',nv],['clave',pw]]){await t(n+' cambia seg',F(updateDoc(doc(d,'seguimiento/ABC234'),{estado:'pagado'})));await t(n+' borra seg',F(deleteDoc(doc(d,'seguimiento/ABC234'))))}
await t('admin nota',S(updateDoc(doc(ad,'seguimiento/ABC234'),{estado:'enviado',pasos:[{nota:'x',fecha:1}]})));await t('admin lista seg',S(getDocs(collection(ad,'seguimiento'))));await t('admin crea seg viejo',S(setDoc(doc(ad,'seguimiento/VIE234'),G({pedido:'p1',estado:'pagado'}))));
await t('admin clave IA',S(setDoc(doc(ad,'privado/ia'),{clave:'x'})));for(const[n,d]of[['anon',an],['otro',ot],['sinverif',nv],['clave',pw]])await t(n+' lee clave IA',F(getDoc(doc(d,'privado/ia'))));await t('otro privado',F(setDoc(doc(ad,'privado/z'),{a:1})));
await t('otra coleccion',F(setDoc(doc(an,'otra/x'),{a:1})));
console.log('reglas ok',ok,'fallas',bad);await e.cleanup();process.exit(bad?1:0);
