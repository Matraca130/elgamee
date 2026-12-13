import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode,find,conectarFlecha,readBook,setOlvido} from '../dist/mapa-modelo.js';
import {guardarSecuencia} from '../dist/mapa-secuencias-libres.js';
import {agregarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {accionOrganizar,esPedidoOrganizar,organizarFamilia} from '../dist/mapa-tutor-organizar.js';
import {comandoTutor,ubicarAltas} from '../dist/mapa-tutor-comandos.js';
import {querEditarMapa} from '../dist/mapa-tutor-pedido.js';
import {proporEdicaoTutor,cancelarEdicaoTutor,aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {esCabeceraFamilia,miembrosFamilia} from '../dist/mapa-familias.js';
import {fichaNueva} from '../dist/mapa-estudio.js';
import {esquemaAutomatico} from '../dist/mapa-tutor-esquema.js';

const propuesta=(p,acciones=organizarFamilia(p))=>{
 assert.ifError(acciones.error);
 const plan=proporEdicaoTutor(p,acciones);
 assert.ifError(plan.error);
 assert.equal(plan.destrutivo,false);
 return plan;
};
const cabeceras=(p,tema)=>p.nodes.filter(n=>n.parent===p.nodes[0].id).map(n=>esCabeceraFamilia(tema,n.title)).filter(Boolean);

test('herpes en una ficha renombrada recupera la serología sin perder su eje, sus vínculos ni su nota',()=>{
 for(const texto of ['VCA IgM, VCA IgG y EBNA','EBV · VCA y EBNA']){
  const p=fichaNueva('herpes-simple-1'),r=p.nodes[0];
  assert.equal(accionOrganizar(p),'');
  r.title='herpes';
  const ejes=p.nodes.slice(1),dx=ejes.find(n=>n.title==='Diagnóstico');
  assert.equal(ejes.length,8);
  const n=makeNode(p,dx,'Respuesta de la IA',texto);
  const hijo=makeNode(p,n,'Recordatorio','Mi nota original');
  dx.completo=true;n.forgot=true;setOlvido(p,n,true);
  p.memory.push({id:'privada',topic:n.id,text:'Repasar'});
  conectarFlecha(p,n.id,ejes[0].id);guardarSecuencia(p,null,[dx.id,n.id,hijo.id]);
  const antes=structuredClone(p),automatico=esquemaAutomatico(p);
  assert.equal(automatico.pedido,'Organizar por virus');
  const plan=propuesta(p,comandoTutor(p,r.id,automatico.pedido));
  assert.match(plan.items.join('\n'),/Epstein-Barr › Diagnóstico › Respuesta de la IA.+Serología/);
  assert.deepEqual(p,antes);
  aplicarEdicaoTutor(p,plan);
  assert.equal(p.personaje,antes.personaje);
  const general=p.nodes.find(n=>n.title==='Herpes general'),ebv=p.nodes.find(n=>n.title==='Epstein-Barr');
  assert.equal(p.nodes.filter(n=>n.parent===r.id).length,9);
  for(const eje of ejes)assert.equal(find(p,eje.id).parent,eje===dx?ebv.id:general.id);
  assert.ok(find(p,dx.id).completo&&find(p,n.id).forgot);
  assert.equal(find(p,n.id).title,'Serología');assert.equal(find(p,n.id).parent,dx.id);
  assert.equal(find(p,n.id).note,texto);assert.equal(find(p,hijo.id).parent,n.id);
  for(const campo of ['links','secuencias','olvidos','memory'])assert.deepEqual(p[campo],antes[campo]);
  const releido=readBook({v:1,pages:[JSON.parse(JSON.stringify(p))]}).pages[0];
  assert.ok(organizarFamilia(releido).error);
  assert.equal(esquemaAutomatico(releido),undefined);
 }
});

test('una sección compartida conserva lo común y reutiliza el diagnóstico de EBV cuando existe',()=>{
 for(const reutilizar of [true,false]){
  const p=mapaLibre('herpes'),r=p.nodes[0],ebv=makeNode(p,r,'VEB');
  const diagnostico=reutilizar&&makeNode(p,ebv,'Diagnóstico de laboratorio','Apunte propio');
  const dx=makeNode(p,r,'Diagnóstico'),comun=makeNode(p,dx,'Mi apunte común');
  const respuesta=makeNode(p,dx,'Respuesta de la IA 2','VCA IgM y EBNA');
  aplicarEdicaoTutor(p,propuesta(p));
  const n=find(p,respuesta.id),destino=find(p,n.parent);
  assert.equal(n.title,'Serología');assert.equal(destino.parent,ebv.id);
  if(reutilizar){assert.equal(destino.id,diagnostico.id);assert.equal(destino.note,'Apunte propio')}
  else assert.equal(destino.title,'Diagnóstico');
  assert.equal(find(p,comun.id).parent,dx.id);
  assert.equal(find(p,find(p,dx.id).parent).title,'Herpes general');
  assert.ok(organizarFamilia(p).error);
 }
});

test('no confunde comparaciones ni vuelve a titular apuntes personales o correcciones',()=>{
 const p=mapaLibre('herpes'),r=p.nodes[0],dx=makeNode(p,r,'Diagnóstico');
 const mixta=makeNode(p,dx,'Respuesta de la IA','CMV, EBNA y VCA IgM');
 const personal=makeNode(p,dx,'Mi respuesta','EBV · VCA y EBNA');
 const enlace=makeNode(p,dx,'Respuesta de la IA 2','VCA IgG y EBNA',{correccionId:personal.id});
 const antes=structuredClone(p),plan=propuesta(p);
 cancelarEdicaoTutor(plan);
 assert.deepEqual(p,antes);
 aplicarEdicaoTutor(p,propuesta(p));
 for(const n of [mixta,personal,enlace])assert.equal(find(p,n.id).title,n.title);
 for(const n of [mixta,personal])assert.equal(find(p,n.id).parent,dx.id);
 assert.equal(find(p,enlace.id).correccionId,personal.id);
});

test('el mapa heredado propone elevar cada virus con sus apuntes y reunir lo compartido, sin escribir hasta confirmar',()=>{
 const p=mapaLibre('herpes'),r=p.nodes[0];
 const junta=makeNode(p,r,'Por organizar');
 const herpes=makeNode(p,junta,'VHH-1 (Herpes simple tipo 1)','Mi ficha'),detalle=makeNode(p,herpes,'Descripción general','Nota personal');
 const vvz=makeNode(p,junta,'VHH-3 (Varicela-zóster)');
 const genoma=makeNode(p,r,'Genoma y proteínas'),episoma=makeNode(p,genoma,'Episoma','Mi recordatorio');
 const replicacion=makeNode(p,r,'Replicación');
 const vhs=makeNode(p,replicacion,'VHS-1 · ejemplo A'),cmv=makeNode(p,replicacion,'CMV · ejemplo B');
 const propia=makeNode(p,r,'Preguntas pendientes');
 detalle.pulse=true;episoma.forgot=true;setOlvido(p,episoma,true);
 p.memory.push({id:'a',topic:herpes.id,text:'Mi apunte'});
 p.explicaciones=[{id:'nota',texto:'Explicación',nodo:genoma.id}];
 conectarFlecha(p,detalle.id,episoma.id);
 guardarSecuencia(p,null,[episoma.id,cmv.id]);
 const antes=structuredClone(p),acciones=comandoTutor(p,r.id,'Organizar por virus');
 assert.ok(acciones.every(a=>['criar','mover'].includes(a.op)));
 const plan=propuesta(p,acciones);
 assert.match(plan.items.join('\n'),/Mover .+Por organizar.+VHH-1/);
 assert.deepEqual(p,antes);
 aplicarEdicaoTutor(p,plan);
 const general=p.nodes.find(n=>n.title==='Herpes general');
 const agente=p.nodes.find(n=>n.title==='Citomegalovirus');
 for(const [h,padre] of [[herpes,r],[vvz,r],[genoma,general],[episoma,genoma],[detalle,herpes],[vhs,herpes],[cmv,agente],[propia,r]]){
  assert.equal(find(p,h.id).parent,padre.id,h.title);
 }
 assert.ok(find(p,detalle.id).pulse&&find(p,episoma.id).forgot);
 assert.deepEqual(cabeceras(p,'herpes').sort(),['herpes',...miembrosFamilia('herpes')].sort());
 for(const n of antes.nodes){
  const nuevo=find(p,n.id);
  assert.equal(nuevo.title,n.title);assert.equal(nuevo.note,n.note);
 }
 for(const k of ['memory','explicaciones','olvidos','secuencias','links'])assert.deepEqual(p[k],antes[k]);
 const releido=readBook({v:1,pages:[JSON.parse(JSON.stringify(p))]}).pages[0];
 assert.ok(organizarFamilia(releido).error);
});

test('cancelar, cambiar de mapa o editar el original invalida una propuesta pendiente',()=>{
 const p=mapaLibre('Herpesvirus'),r=p.nodes[0],n=makeNode(p,r,'Morfología');
 const antes=structuredClone(p),a=propuesta(p);
 cancelarEdicaoTutor(a);
 assert.throws(()=>aplicarEdicaoTutor(p,a),/cambió/);
 assert.deepEqual(p,antes);
 assert.throws(()=>aplicarEdicaoTutor({...p,id:'otro'},propuesta(p)),/cambió/);
 const b=propuesta(p);
 n.note='Cambio manual';
 assert.throws(()=>aplicarEdicaoTutor(p,b),/cambió/);
 assert.equal(n.note,'Cambio manual');assert.equal(p.nodes.length,2);
});

test('respeta comparaciones, cabeceras repetidas, grupos, etapas, destinos conectados y homónimos',()=>{
 const p=mapaLibre('Herpes'),r=p.nodes[0],v=makeNode(p,r,'VHS-2'),x=makeNode(p,r,'Por organizar');
 const a=makeNode(p,x,'EBV'),b=makeNode(p,x,'VEB');
 const combinado=makeNode(p,x,'VHS-1 y VHS-2'),ambigua=makeNode(p,x,'CMV · dato','También EBV');
 const vieja=makeNode(p,x,'VHS-2 · nota'),agrupada=makeNode(p,x,'VHS-1','',{agrupado:true});
 const previa=makeNode(p,v,'VHS-2 · registro'),otra=makeNode(p,x,previa.title);
 const ciclo=makeNode(p,r,'Replicación'),paso=makeNode(p,ciclo,'VHH-6');
 agregarEtapas(p,ciclo,[{id:paso.id}]);
 conectarFlecha(p,vieja.id,v.id);
 const antes=structuredClone(p);
 aplicarEdicaoTutor(p,propuesta(p));
 for(const n of [a,b,combinado,ambigua,vieja,agrupada,previa,otra,ciclo,paso])assert.equal(find(p,n.id).parent,n.parent,n.title);
 assert.deepEqual(p.links,antes.links);assert.deepEqual(find(p,ciclo.id).ciclo,ciclo.ciclo);
 assert.equal(find(p,agrupada.id).agrupado,true);
 assert.ok(!cabeceras(p,'herpes').includes('epstein-barr'));
});

test('las propuestas grandes avanzan por lotes seguros y el comando solo se ofrece en mapas de conjunto',()=>{
 const p=mapaLibre('Hepatitis'),r=p.nodes[0];
 for(let i=0;i<55;i++)makeNode(p,r,'VHB · ejemplo '+i);
 const orden='Organizá el mapa por virus';
 for(const texto of [orden,accionOrganizar(p),'Organizar por agente','Reorganize o mapa por vírus']){
  assert.ok(querEditarMapa(texto));assert.ok(esPedidoOrganizar(texto));
 }
 for(const texto of ['No organizar por virus','¿Cómo organizar por virus?','Organizar por virus y borrar todo'])assert.ok(!esPedidoOrganizar(texto));
 for(let i=0;i<3;i++){
  const acciones=comandoTutor(p,r.id,orden);
  assert.ok(acciones.length<=30);aplicarEdicaoTutor(p,propuesta(p,acciones));
 }
 assert.equal(p.nodes.filter(n=>n.parent===r.id).length,6);
 assert.equal(accionOrganizar(mapaLibre('Cestodos')),'Organizar por agente');
 for(const nombre of ['VHS-1','Hepatitis B','Agenda']){
  const pagina=mapaLibre(nombre);
  assert.equal(accionOrganizar(pagina),'');
  assert.ok(organizarFamilia(pagina).error);
 }
});

test('la edición con referencias conserva la rama explícita, las notas intermedias y los lotes no compatibles',()=>{
 const p=mapaLibre('Herpes'),r=p.nodes[0],n=makeNode(p,r,'Mi grupo');
 const a={op:'criar',pai:r.id,titulo:'VHS-1',ref:'$1'},b={op:'criar',pai:'$1',titulo:'Signo'};
 for(const lote of [
  [{...a,nota:'Apunte de cabecera'},b],[a,{...b,pai:n.id}],[a,{...b,pai:'$3'}],[a,{...b,ref:'$1'}],
  [a,{...b,algo:'no admitido'}],[a,{op:'mover',id:n.id,pai:'$1'}]
 ])assert.deepEqual(ubicarAltas(p,lote),lote);
 assert.deepEqual(ubicarAltas(p,[a,b],'Agregá debajo de Mi grupo'),[a,b]);
});

test('las propuestas multinivel del editor separan Clínica por virus y conservan notas y nombres existentes',()=>{
 const p=mapaLibre('Herpes'),r=p.nodes[0],v=makeNode(p,r,'HSV-1');
 const clinica=makeNode(p,v,'Manifestaciones clínicas','Apunte previo'),antes=structuredClone(p);
 const acciones=ubicarAltas(p,[
  {op:'criar',pai:r.id,titulo:'Clínica',ref:'$1'},
  {op:'criar',pai:'$1',titulo:'VHH-1',ref:'$2'},
  {op:'criar',pai:'$2',titulo:'Detalle',nota:'A'},
  {op:'criar',pai:'$1',titulo:'VHH-2',ref:'$3'},
  {op:'criar',pai:'$3',titulo:'Detalle',nota:'B'}
 ]);
 const plan=propuesta(p,acciones);
 assert.deepEqual(p,antes);
 aplicarEdicaoTutor(p,plan);
 assert.equal(find(p,clinica.id).note,'Apunte previo');
 assert.equal(p.nodes.find(n=>n.note==='A').parent,clinica.id);
 const otra=find(p,p.nodes.find(n=>n.note==='B').parent);
 assert.equal(otra.title,'Clínica');
 assert.equal(find(p,otra.parent).title,'VHS-2');
 assert.deepEqual(p.nodes.filter(n=>n.parent===r.id).map(n=>n.title),['HSV-1','VHS-2']);
});
