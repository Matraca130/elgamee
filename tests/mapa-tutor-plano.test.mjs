import {conPDF,conCita} from './tutor-pdf-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {makeNode,mapaLibre} from '../dist/mapa-modelo.js';

// Exercita o controlador e a leitura incremental do cliente com uma conta
// fictícia. A geometria do balão tem testes próprios e uma prévia no navegador.
class Elemento extends EventTarget{
 elementos=new Map();
 style={};
 classList={add(){},remove(){},toggle(){},contains(){return false}};
 value='';
 querySelector(s){
  if(s==='dialog[open]'||s==='.ma-menu:not([hidden])')return null;
  if(!this.elementos.has(s))this.elementos.set(s,new Elemento());
  return this.elementos.get(s);
 }
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 after(fio,caixa){this.caixa=caixa;this.anexo=fio}
 append(item){(this.children??=[]).push(item)}
 replaceChildren(...items){this.children=items}
 focus(){}
}

async function prepararTutor(t){
 const doc=new Elemento(),board=new Elemento();
 const globais={document:doc,window:Object.assign(new EventTarget(),{location:{origin:'http://127.0.0.1:47831'}}),
  requestAnimationFrame:()=>1,ResizeObserver:class {observe(){}},MutationObserver:class {observe(){} disconnect(){}}};
 for(const [k,v] of Object.entries(globais)){
  globalThis[k]=v;
  t.after(()=>{delete globalThis[k]});
 }
 doc.createElement=doc.createElementNS=()=>new Elemento();
 const obter=s=>doc.querySelector(s);
 obter('#map-title-editor').hidden=true;
 obter('#tu-proativo').checked=obter('#tu-auto').checked=true;
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 const {cargarPreguntas}=await import('../dist/mapa-preguntas-indice.js');
 await cargarPreguntas();
 return {board,obter,tutorMapa};
}
async function esperar(ok){
 for(let i=0;i<200&&!ok();i++)await pausa(10);
 assert.ok(ok());
}

test('o plano do PC recebe a tentativa e o pedido direto. Desligar corta um retorno em curso',{timeout:8000},async t=>{
 const {board,obter,tutorMapa}=await prepararTutor(t);
 const p=mapaLibre('Tripa'),n=makeNode(p,p.nodes[0],'Lisossomos');
 const antes=structuredClone(p);
 let confirmacoes=0,pendente;
 const pedidos=[];
 let aceitar=false;
 const autorizar=async({titulo,texto})=>{
  assert.match(titulo,/¿Activás el tutor con tu plan de ChatGPT/);
  assert.match(texto,/OpenAI/);
  confirmacoes++;
  return aceitar;
 };
 t.mock.method(globalThis,'fetch',async(url,opcoes)=>{
  if(url==='/plan/estado')return Response.json({active:'conta-teste',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo-do-plano'}]});
  assert.equal(url,'/plan/responder');
  pedidos.push(JSON.parse(opcoes.body));
  const numero=pedidos.length;
  const datos=JSON.parse(pedidos.at(-1).contexto);
  if(datos.calendario){
   const texto=conCita(numero>7?'Para el recién nacido, BCG y hepatitis B.':'¿Cómo se replica el virus?',datos);
   return new Response(JSON.stringify({delta:texto})+'\n'+JSON.stringify({texto})+'\n');
  }
  if(numero===4){
   pendente=opcoes.signal;
   return new Promise((_,reject)=>pendente.addEventListener('abort',()=>reject(pendente.reason),{once:true}));
  }
  const frase=numero===11?'Se detecta el antígeno NS1.':
   ['¿Qué función cumplen los lisosomas?','Respuesta parcial.','Explicación directa.'][numero-1]||'¿Qué función cumplen los lisosomas?';
  const texto=conCita(frase,datos);
  return new Response(JSON.stringify({delta: texto.slice(0,4)})+'\n'+JSON.stringify({texto})+'\n');
 });
 const {aplicarEdicaoTutor}=await import('../dist/mapa-tutor-edicao.js');
 let aplicados=0;
 const tutor=tutorMapa({board,autorizar,page:()=>p,editar(plano){
  aplicarEdicaoTutor(p,plano);aplicados++;tutor.atualizar();
 },selecionado:()=>n,vista:()=>({graph:{map:new Map()}}),
  ...conPDF('Chagas. Lisossomos. En Trypanosoma cruzi los lisosomas participan en la entrada. Su función se estudia en la patogenia.',
   'Calendario de vacunas. Recién nacido. BCG y hepatitis B al nacer. A los 12 meses se incluye la triple viral.',
   'Dengue. Diagnóstico por detección del antígeno NS1.'),permitido:()=>true,notify(){}});
 const caixa=board.caixa,el=k=>caixa.querySelector('.tu-'+k);
 const texto=()=>el('resumo').querySelector('span').textContent;
 const responder=s=>{
  el('responder').onclick();el('tentativa').querySelector('input').value=s;
  el('tentativa').onsubmit({preventDefault(){}});
 };
 tutor.ligar(true);
 assert.equal(obter('#tu-menu').hidden,false);
 assert.equal(obter('#tu-ajustes')['aria-expanded'],'true');
 obter('#tu-plegar').onclick();
 assert.equal(obter('#tu-abrir').hidden,false);
 obter('#tu-abrir').onclick();
 assert.equal(obter('#tu-menu').hidden,false);
 await esperar(()=>texto()?.includes('lisosomas'));
 assert.equal(pedidos.length,0,'abrir um link não ativa envios');
 tutor.ligar(false);
 obter('#tutor-toggle').onclick();
 await esperar(()=>confirmacoes===1&&texto()?.includes('lisosomas'));
 assert.equal(pedidos.length,0,'cancelar não envia dados');
 tutor.ligar(false);
 aceitar=true;
 confirmacoes=0;
 obter('#tutor-toggle').onclick();
 await esperar(()=>texto()==='¿Qué función cumplen los lisosomas?');
 assert.equal(caixa.lang,'es-AR');
 assert.match(caixa.innerHTML,/>No me acuerdo</);
 assert.match(caixa.innerHTML,/Fijar en el mapa/);
 assert.match(el('resumo').title,/Más opciones/);
 const chamar=obter('#tu-chamar');
 const alvo=new Elemento();
 alvo.isConnected=true;
 alvo.dataset={id:n.id};
 board.closest=s=>s.startsWith('.node')?alvo:null;
 chamar.dataset={};
 board.contains=no=>no===alvo;
 board.getBoundingClientRect=()=>({left:0,right:380,top:0,bottom:620,width:380,height:620});
 alvo.getBoundingClientRect=()=>({left:125,right:210,top:180,bottom:204});
 board.dispatchEvent(new Event('pointerover'));
 assert.equal(chamar.hidden,false);
 assert.match(chamar['aria-label'],/^Consultar al tutor sobre /);
 assert.ok(parseFloat(chamar.style.left)+28<=125,'a estrela não ocupa a esquina da corrente');
 alvo.getBoundingClientRect=()=>({left:5,right:90,top:180,bottom:204});
 alvo.querySelector('.wire-shortcut').getBoundingClientRect=()=>({bottom:188});
 board.dispatchEvent(new Event('pointerover'));
 assert.ok(parseFloat(chamar.style.top)>=188,'sem margem esquerda, a estrela fica abaixo da corrente');
 board.dispatchEvent(new Event('pointerdown'));
 assert.equal(chamar.hidden,true);
 const respostas=caixa.querySelector('#tu-acoes'),opcoes=caixa.querySelector('#tu-opcoes');
 const fechar=()=>caixa.onkeydown({key:'Escape',preventDefault(){},stopPropagation(){}});
 assert.equal(respostas.hidden,false);
 assert.equal(opcoes.hidden,true);
 assert.match(el('status').querySelector('span').textContent,/ChatGPT/);
 caixa.onpointerenter?.({pointerType:'mouse'});
 assert.equal(opcoes.hidden,true,'a passagem do ponteiro não abre as opções');
 el('mais').onclick();
 assert.equal(opcoes.hidden,false);
 assert.equal(el('mais')['aria-expanded'],'true');
 fechar();
 assert.equal(opcoes.hidden,true);
 assert.equal(caixa.hidden,false);
 el('mais').onclick();
 el('apontar').onclick();
 assert.equal(respostas.hidden,true);
 assert.equal(el('apontar').textContent,'Cancelar');
 assert.match(texto(),/^¿Qué nodo responde/);
 el('apontar').onclick();
 assert.equal(opcoes.hidden,true);
 assert.equal(respostas.hidden,false);
 el('responder').onclick();
 assert.equal(el('tentativa').hidden,false);
 assert.equal(respostas.hidden,true);
 fechar();
 assert.equal(el('tentativa').hidden,true);
 assert.equal(respostas.hidden,false);
 assert.equal(pedidos.length,1,'abrir e fechar controles não consulta o plano');
 responder('ayudar a la entrada');
 await esperar(()=>texto()==='Respuesta parcial.');
 responder('qual seria n lembro');
 await esperar(()=>texto()==='Explicación directa.');
 assert.equal(confirmacoes,1);
 assert.equal(pedidos.length,3);
 assert.ok(pedidos.every(x=>x.model==='modelo-do-plano'&&x.cuenta==='conta-teste'));
 assert.match(pedidos[1].pregunta,/último intento/);
 assert.match(pedidos[2].pregunta,/respuesta directa/);
 const enviado=JSON.parse(pedidos[2].contexto);
 assert.equal(enviado.origen,'Parcial 2025 · 40');
 assert.equal(enviado.preguntaEnElMapa,'¿Qué función cumplen los lisosomas?');
 assert.deepEqual(enviado.dialogo.slice(-3),[['Vos','ayudar a la entrada'],['ChatGPT','Respuesta parcial.'],['Vos','qual seria n lembro']]);
 await esperar(()=>!tutor.ocupacao());
 const volta=JSON.parse(JSON.stringify(tutor.capturar()));
 assert.equal(volta.no,n.id);
 assert.equal(volta.ligado,true);
 assert.doesNotMatch(JSON.stringify(volta),/conta-teste|modelo-do-plano/);
 tutor.ligar(false);tutor.ligar(true,false,volta);
 await esperar(()=>!tutor.ocupacao()&&texto()==='Explicación directa.');
 assert.equal(confirmacoes,1);
 assert.equal(pedidos.length,3,'voltar à edição não repete a pergunta');
 el('explicar').onclick();
 await esperar(()=>!!pendente);
 assert.ok(tutor.ocupacao());
 for(const pedido of pedidos){
  assert.equal(pedido.tutor,true);
  assert.match(pedido.pregunta,/siempre en español/i);
 }
 assert.deepEqual(JSON.parse(pedidos[3].contexto).dialogo.at(-1),['Vos','No me acuerdo.']);
 obter('#tutor-toggle').onclick();
 assert.ok(pendente.aborted);assert.ok(caixa.hidden);
 assert.equal(tutor.observa(),false);
 assert.equal(texto(),'');
 assert.deepEqual(p,antes);
 // Una pregunta ajena al calendario, incluso por streaming, no sustituye la
 // consigna del parcial. Otra conserva el foco incluso en un mapa distinto.
 obter('#tutor-toggle').onclick();
 await esperar(()=>pedidos.length===5);
 responder('Quero estudar vacinas');
 await esperar(()=>pedidos.length===6&&el('status').querySelector('span').textContent==='ChatGPT conectado');
 assert.match(texto(),/recién nacido/);
 assert.equal(el('calendario').hidden,false);
 const ideia=el('idea'),revisar=ideia.querySelector('.tu-incorporar'),proativo=obter('#tu-proativo');
 assert.equal(ideia.hidden,true,'una pregunta descartada no propone datos del calendario');
 proativo.checked=false;proativo.onchange();
 assert.equal(ideia.hidden,true);
 proativo.checked=true;proativo.onchange();
 assert.equal(ideia.hidden,true);
 assert.equal(pedidos.length,6);
 assert.deepEqual(p,antes);
 el('outra').onclick();
 await esperar(()=>pedidos.length===7&&el('status').querySelector('span').textContent==='ChatGPT conectado');
 assert.match(texto(),/12 meses/);
 const datosVacunas=JSON.parse(pedidos.at(-1).contexto);
 assert.equal(datosVacunas.calendario.pais,'Argentina');
 assert.equal(datosVacunas.calendario.esquemas,undefined);
 assert.match(datosVacunas.extracto,/12 meses/);
 assert.equal(ideia.hidden,true);
 assert.deepEqual(p,antes);
 // Pedir otro eje sale del calendario. El plan simulado insiste en
 // lisosomas, pero el globo, el PDF y «Seguir» conservan el nuevo punto.
 const esperarTurno=async numero=>esperar(()=>pedidos.length===numero&&!tutor.ocupacao());
 responder('Preguntame sobre el diagnóstico de dengue');
 await esperarTurno(8);
 assert.equal(el('calendario').hidden,true);
 assert.equal(JSON.parse(pedidos.at(-1).contexto).foco.rama,'Diagnóstico');
 assert.doesNotMatch(texto(),/lisosomas|vacuna/i);
 responder('Ahora solo NS1');
 await esperarTurno(9);
 assert.match(texto(),/NS1/);
 assert.match(el('resumo').title,/Dengue › Diagnóstico › NS1/i);
 assert.deepEqual(JSON.parse(pedidos.at(-1).contexto).camino.slice(-2),['Diagnóstico','NS1']);
 responder('seguí');
 await esperarTurno(10);
 assert.match(texto(),/NS1/);
 const captura=JSON.parse(JSON.stringify(tutor.capturar()));
 tutor.ligar(false);tutor.ligar(true,false,captura);
 await esperar(()=>!tutor.ocupacao()&&/NS1/.test(texto()));
 assert.equal(pedidos.length,10);
 responder('¿Qué detecta NS1?');
 await esperarTurno(11);
 assert.match(pedidos.at(-1).pregunta,/respuesta directa/);
 assert.equal(el('continuar').hidden,false);
 el('continuar').onclick();
 await esperarTurno(12);
 assert.match(texto(),/NS1/);
 assert.equal(el('continuar').hidden,true);
 obter('#tutor-toggle').onclick();
 assert.deepEqual(p,antes);

 const auto=obter('#tu-auto');
 auto.checked=false;auto.onchange();
 obter('#tutor-toggle').onclick();
 await esperar(()=>!tutor.ocupacao()&&el('responder').textContent==='Consultar');
 assert.equal(pedidos.length,12,'no hay pregunta automática al entrar');
 proativo.checked=false;proativo.onchange();
 responder('Quais as vacinas do recém-nascido?');
 await esperar(()=>texto()==='Para el recién nacido, BCG y hepatitis B.');
 assert.equal(ideia.hidden,true);
 proativo.checked=true;proativo.onchange();
 assert.equal(ideia.hidden,false);
 assert.match(revisar.textContent,/Agregar/);
 const anterior=revisar.onclick;
 proativo.checked=false;proativo.onchange();
 anterior();
 assert.equal(aplicados,0,'el botón de la propuesta descartada ya no puede agregar nodos');
 proativo.checked=true;proativo.onchange();
 assert.equal(ideia.hidden,false);
 assert.deepEqual(p,antes);
 const elegir=caixa.anexo.children.at(-1).onclick;
 elegir();elegir();
 assert.equal(aplicados,0,'tocar un borrador solo cambia la selección');
 assert.deepEqual(p,antes);
 const adicionar=revisar.onclick;
 adicionar();adicionar();
 assert.equal(aplicados,1);
 assert.deepEqual(p.nodes.slice(-3).map(n=>n.title),['Recién nacido','BCG','Hepatitis B']);
 assert.doesNotMatch(JSON.stringify(p.nodes.slice(-3)),/argentina\.gob\.ar|Argentina 2026|12 meses/i);
 assert.equal(texto(),'Para el recién nacido, BCG y hepatitis B.');
 assert.equal(ideia.hidden,true);
 assert.equal(pedidos.length,13);
 obter('#tu-desligar').onclick();
 assert.equal(obter('#tu-menu').hidden,true);
});

async function tutorConIndicePendiente(t,texto){
 const {board,obter,tutorMapa}=await prepararTutor(t);
 const p=mapaLibre('Vacunas'),n=makeNode(p,p.nodes[0],'Componentes');
 const relleno='Texto de prueba para simular un párrafo largo. '.repeat(4);
 const cita='4. Adyuvantes. Fin de la enumeración.';
 const seccion='Componentes de las vacunas. 1. Antígeno. '+relleno+'2. Diluyente. '+relleno+
  '3. Estabilizantes. '+relleno+cita;
 assert.ok(seccion.indexOf('4. Adyuvantes')>480);
 const doc={id:'modulo-8-inmunoprofilaxis',title:'Módulo ficticio de vacunas',
  pages:['Índice. Componentes de las vacunas.', '', 'Actividad. Mencione los componentes de las vacunas.',seccion]};
 let liberar;
 const fontesProntas=new Promise(resolve=>{liberar=resolve});
 const pedidos=[],aperturas=[];
 t.mock.method(globalThis,'fetch',async(url,opciones)=>{
  if(url==='/plan/estado')return Response.json({active:'conta-teste',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo-do-plano'}]});
  assert.equal(url,'/plan/responder');
  pedidos.push(JSON.parse(opciones.body));
  return new Response(JSON.stringify({texto:'CITA='+JSON.stringify([cita])+'\n'+texto})+'\n');
 });
 const tutor=tutorMapa({board,autorizar:async()=>true,page:()=>p,selecionado:()=>n,
  vista:()=>({graph:{map:new Map()}}),fontesProntas,docs:()=>[doc],conectado:()=>true,
  abrirPagina:(...args)=>aperturas.push(args),permitido:()=>true,notify(){}});
 const el=k=>board.caixa.querySelector('.tu-'+k);
 obter('#tutor-toggle').onclick();
 await esperar(()=>el('resumo').querySelector('span').textContent?.includes('componentes')&&
  obter('#tu-conexao').textContent==='Desconectar ChatGPT');
 return {tutor,el,liberar,pedidos,aperturas,doc,seccion,cita};
}

test('La primera consulta espera los PDF y conserva la lista completa y la página al enviarla y abrirla',{timeout:6000},async t=>{
 const {tutor,el,liberar,pedidos,aperturas,doc,seccion}=await tutorConIndicePendiente(t,'¿Qué componentes de las vacunas describe el apunte?');
 try{
  assert.equal(pedidos.length,0,'el plan ya está conectado pero el índice todavía no se cargó');
  assert.ok(tutor.ocupacao());
  liberar();
  await esperar(()=>pedidos.length&&!tutor.ocupacao());
  assert.equal(pedidos.length,1);
  const {fuente,extracto}=JSON.parse(pedidos[0].contexto);
  assert.equal(fuente.titulo,doc.title);
  assert.equal(fuente.pagina,4);
  assert.equal(extracto,seccion);
  el('pdf').onclick();
  const panel=el('fonte');
  assert.equal(panel.hidden,false);
  assert.equal(panel.querySelector('strong').textContent,doc.title+' · p. 4');
  assert.equal(panel.querySelector('p').textContent,extracto);
  assert.equal(panel.querySelector('.ler-pdf').hidden,false);
  panel.querySelector('.ler-pdf').onclick();
  assert.deepEqual(aperturas,[[doc.id,4,'es',extracto]]);
 }finally{tutor.ligar(false);liberar()}
});

test('Un intento escrito mientras carga el índice genera una sola corrección con el PDF',{timeout:6000},async t=>{
 const respuesta='Revisá el cuarto elemento del ejemplo.';
 const {tutor,el,liberar,pedidos,seccion,cita,aperturas,doc}=await tutorConIndicePendiente(t,respuesta);
 try{
  el('responder').onclick();
  el('tentativa').querySelector('input').value='El agente';
  el('tentativa').onsubmit({preventDefault(){}});
  await pausa(0);
  assert.equal(pedidos.length,0);
  liberar();
  await esperar(()=>!tutor.ocupacao()&&el('resumo').querySelector('span').textContent===respuesta);
  assert.equal(pedidos.length,1);
  const {fuente,extracto,dialogo}=JSON.parse(pedidos[0].contexto);
  assert.deepEqual(dialogo.at(-1),['Vos','El agente']);
  assert.equal(fuente.pagina,4);
  assert.equal(extracto,seccion);
  assert.match(el('pdf').querySelector('span').textContent,/Ver cita.*p\. 4/);
  el('pdf').onclick();
  const panel=el('fonte');
  assert.equal(panel.querySelector('strong').textContent,doc.title+' · p. 4');
  assert.equal(panel.querySelector('p').textContent,'«'+cita+'»');
  panel.querySelector('.ler-pdf').onclick();
  assert.deepEqual(aperturas,[[doc.id,4,'es',extracto]]);
 }finally{tutor.ligar(false);liberar()}
});
