import test from 'node:test';
import assert from 'node:assert/strict';
import {turnoGuia} from '../dist/mapa-guia-consulta.js';
import {hiloGuia,memoriaGuia,resumenGuia} from '../dist/mapa-guia-hilo.js';
import {responder} from '../local/atlas-plan/respuestas.mjs';

const a={tema:'Tema A',titulo:'Apunte A',pagina:4,id:'a',snippet:'La primera columna contiene la figura azul.'};
const b={tema:'Tema B',titulo:'Apunte B',pagina:5,id:'b',snippet:'El indicador se anota en el recuadro verde.'};
const ok=(p,h={})=>'CITA='+JSON.stringify([p.snippet])+'\nHILO='+JSON.stringify(h)+'\nRespuesta fundamentada';
const inicial={inventario:'Dos documentos',temas:['Tema A'],pasajes:[a]};
const ejecutar=op=>turnoGuia({actual:inicial,mapa:'Mapa'.repeat(30000),anterior:c=>c?'breve':'conversación',q:'Quiero una explicación',estado(){},signal:AbortSignal.timeout(2000),...op});

test('una búsqueda puede cambiar el tema o traer otro pasaje de la misma página',async()=>{
 for(const pasaje of [b,{...b,id:a.id,pagina:a.pagina}]){
  const envios=[];
  const r=await ejecutar({enviar:async d=>{
   envios.push(d);
   return envios.length===1?'BUSCAR=indicador recuadro':ok(pasaje,{duda:'Me faltó '+b.snippet});
  },buscar:async texto=>{
   assert.equal(texto,'indicador recuadro');
   return {pasajes:[pasaje]};
  }});
  assert.equal(envios.length,2);
  assert.ok(envios.every(d=>d.contexto.length<12000&&d.pregunta.length<=2000));
  assert.equal(r.texto,'Respuesta fundamentada');
  assert.deepEqual(r.actual.temas,['Tema B']);
  assert.equal(r.refs[0].pagina,pasaje.pagina);
  const h=hiloGuia({id:'a'},'pc','page');
  h.recordar(r.actual,r.hilo,r.refs);
  assert.doesNotMatch(JSON.stringify(h.leer()),/recuadro/);
 }
});

test('el índice orienta una consulta sin pasajes sin permitir una respuesta no verificada',async()=>{
 const actual={...inicial,pasajes:[],temas:[]};
 let n=0;
 const r=await ejecutar({actual,buscar:async()=>({pasajes:[b]}),enviar:async d=>{
  if(++n===1){assert.match(d.pregunta,/Faltan pasajes/);return 'BUSCAR=recuadro'}
  return ok(b);
 }});
 assert.equal(r.refs[0].titulo,b.titulo);
});

test('la Guía renueva la ventana al desbordar sin acortar la pregunta y respeta la cuota del plan',async()=>{
 const estado=[],q='b'.repeat(2000);
 const items=[];
 const r=await ejecutar({q,estado:s=>estado.push(s),enviar:async d=>{
  items.push(d);
  assert.ok(d.pregunta.length<=2000);
  assert.equal(JSON.parse(d.contexto).pedido,q);
  if(items.length===1)throw Error('La consulta es demasiado larga. Seleccioná una rama más corta.');
  return ok(a);
 }});
 assert.equal(r.texto,'Respuesta fundamentada');
 assert.match(estado[0],/contexto más breve/);
 assert.equal(items[1].anterior,'breve');
 assert.ok(items[1].contexto.length<items[0].contexto.length/2);
 let llamadas=0;
 await assert.rejects(ejecutar({enviar:async()=>{llamadas++;throw Object.assign(Error('Límite del plan'),{limit:true})}}),/Límite/);
 assert.equal(llamadas,1);
});

test('no admite comparaciones sustentadas por un solo PDF ni ciclos de reintentos infinitos',async()=>{
 let n=0;
 const actual={...inicial,temas:['Tema A','Tema B'],pasajes:[a,b]};
 await assert.rejects(ejecutar({actual,enviar:async()=>{n++;return ok(a)},buscar:async()=>({pasajes:[a]})}),/respaldar/);
 assert.ok(n<=3);
 const r=await ejecutar({actual,enviar:async()=> 'CITA='+JSON.stringify([a.snippet,b.snippet])+'\nComparación'});
 assert.deepEqual(r.refs.map(x=>x.id),['a','b']);
});

test('cancelar al buscar descarta el segundo envío aunque termine la lectura',async()=>{
 const c=new AbortController();
 let n=0;
 await assert.rejects(ejecutar({signal:c.signal,buscar:async()=>{c.abort();return {pasajes:[b]}},
  enviar:async()=>{n++;return 'BUSCAR=indicador'}}),{name:'AbortError'});
 assert.equal(n,1);
});

test('respaldo de sesión por mapa, canal y rama tras 100 consultas sin almacenamiento persistente. Olvidar elimina el resumen',t=>{
 const memoria=new Map();
 const local=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:undefined});
 t.after(()=>local?Object.defineProperty(globalThis,'localStorage',local):delete globalThis.localStorage);
 const original=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{getItem:k=>memoria.get(k),setItem:(k,v)=>memoria.set(k,v),removeItem:k=>memoria.delete(k)}});
 t.after(()=>original?Object.defineProperty(globalThis,'sessionStorage',original):delete globalThis.sessionStorage);
 const p={id:'p',nodes:[{id:'n'},{id:'h',parent:'n'}],erroresTutor:[{topic:'h',falta:'Giro pendiente'},{topic:'x',falta:'Rama ajena'},{topic:'n',repasado:true,falta:'Resuelto'}]};
 const hilo=hiloGuia(p,'pc','branch','n');
 hilo.recordar(inicial,{objetivo:'Preparar el parcial',duda:'Distinguir dos columnas'});
 for(let i=0;i<100;i++)hilo.recordar({...inicial,temas:['Tema '+i]},{punto:'Resumen '+i,pendiente:'Retomar el criterio'});
 assert.ok([...memoria.values()][0].length<4000);
 const vuelta=hiloGuia(structuredClone(p),'pc','branch','n');
 assert.equal(vuelta.leer().recorrido.length,8);
 const texto=memoriaGuia(vuelta.leer(),Array(40).fill({prompt:'d'.repeat(2000),text:'a'.repeat(9000)}),p,'branch','n',1500);
 assert.match(texto,/Distinguir dos columnas/);assert.match(texto,/Preparar el parcial/);assert.match(texto,/Giro pendiente/);
 assert.doesNotMatch(texto,/Rama ajena|Resuelto|figura azul/);
 assert.ok(texto.length<=1500);
 for(const args of [[p,'pc','branch','otro'],[p,'plan','branch','n'],[{id:'otra'},'pc','branch','n']])
  assert.equal(resumenGuia(hiloGuia(...args).leer()),'');
 assert.equal(memoriaGuia(hilo.leer(),[],p,'none'),'');
 vuelta.recordar(inicial,{resuelta:'Distinguir dos columnas'});
 assert.equal(vuelta.leer().dudas.length,0);
 vuelta.olvidar();
 assert.equal(memoria.size,0);
});

test('instrucciones del cliente del plan y de la Guía concuerdan en la fuente y el formato',async()=>{
 const r=await ejecutar({enviar:d=>responder({...d,model:'ejemplo',token:'prueba',fetchImpl:async(_,request)=>{
  const body=JSON.parse(request.body);
  assert.equal(body.store,false);
  assert.match(body.instructions,/Atlas agrega el título/);
  assert.match(d.pregunta,/HILO=/);
  assert.match(d.pregunta,/una pregunta por vez/);
  assert.match(d.pregunta,/pregunta pendiente y las dificultades del resumen/);
  assert.match(d.pregunta,/BUSCAR=/);
  const response={type:'response.completed',response:{status:'completed',output:[{type:'message',content:[{type:'output_text',text:ok(a)}]}]}};
  return new Response('data: '+JSON.stringify(response)+'\n\n');
 }})});
 assert.equal(r.refs[0].pagina,4);
});
