import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,rootOf,find,makeNode,readBook,uid,copyPage,copyBranch} from '../dist/mapa-modelo.js';
import {propuesta,autorizacion} from '../dist/mapa-chat-control.js';
import {estructuraGuardada,tituloDeRespuesta} from '../dist/mapa-estructura.js';
import {fichaNueva} from '../dist/mapa-estudio.js';
import {snapshot,mergeBooks} from '../dist/mapa-sync.js';
import {ramaCiclo} from '../dist/mapa-ciclo-plantillas.js';
const libro=p=>readBook(JSON.parse(JSON.stringify({v:1,pages:[p],current:p.id})));
const get=(p,t)=>p.nodes.find(n=>n.title===t);
const ramas=p=>p.nodes.filter(n=>n.parent===rootOf(p).id).map(n=>n.title);
const padre=(p,t)=>find(p,get(p,t).parent);
const lista=(p,respuesta,pregunta='',paginas=[],id=null)=>propuesta(p,id,'',respuesta,'lista',{idioma:'pt',pregunta,paginas,auto:true});
function aplicar(p,plan){
 assert.ok(plan&&!plan.error,plan?.error||'Falta propuesta');
 let nuevo;
 assert.ok(autorizacion(p,plan).confirmar(p,copia=>{nuevo=copia}));
 return libro(nuevo).pages[0];
}

test('El chat organiza una página libre desde el núcleo, sin mutar hasta confirmar y sin duplicar tras reabrir',()=>{
 let p=mapaLibre('Tripa');
 const respuesta='- Tripomastigota — nota propia\n- Fiebre\n- Tropismo cardíaco\n- Morfo > Amastigota > Cinetoplasto — detalle\n- PCR';
 const plan=lista(p,respuesta);
 assert.equal(p.nodes.length,1);
 assert.ok(plan.items.some(s=>s.includes('Morfologia › Amastigota › Cinetoplasto')));
 assert.throws(()=>{plan.estructura.altas[0].title='cambio'});
 p=aplicar(p,plan);
 assert.ok(p.libre&&!p.personaje);
 assert.deepEqual(ramas(p),['Morfologia','Patogênese','Aspectos clínicos','Ciclo biológico','Diagnóstico']);
 assert.equal(padre(p,'Tripomastigota').title,'Morfologia');
 assert.equal(get(p,'Tripomastigota').note,'nota propia');
 assert.equal(padre(p,'Fiebre').title,'Aspectos clínicos');
 assert.equal(padre(p,'Tropismo cardíaco').title,'Patogênese');
 assert.equal(padre(p,'Cinetoplasto').title,'Amastigota');
 assert.equal(get(p,'Cinetoplasto').note,'detalle');
 assert.equal(padre(p,'PCR').title,'Diagnóstico');
 assert.ok(lista(p,respuesta).error);
 assert.ok(lista(p,'- Cinetoplasto — detalle duplicado').error);
 const morfo=get(p,'Morfologia');
 morfo.title='Como eu reconheço';morfo.collapsed=true;
 p=libro(p).pages[0];
 p=aplicar(p,lista(p,'- Morfología > Flagelo\n- Tripomastigota — não substituir'));
 assert.equal(padre(p,'Flagelo').id,morfo.id);
 assert.equal(padre(p,'Flagelo').collapsed,false);
 assert.equal(get(p,'Tripomastigota').note,'nota propia');
 assert.equal(ramas(p).length,5);
});

test('La estructura existente manda y completar solo crea lo que falta, incluso bajo un contenedor propio',()=>{
 let p=mapaLibre('T. cruzi');
 const organizacion=makeNode(p,rootOf(p),'Apuntes del práctico');
 const morfo=makeNode(p,organizacion,'Formas evolutivas','intacta',{completo:true});
 const otra=makeNode(p,rootOf(p),'Cuadro clínico');
 p=aplicar(p,lista(p,'- Amastigota\n- Fiebre'));
 assert.equal(padre(p,'Amastigota').id,morfo.id);
 assert.equal(padre(p,'Fiebre').id,otra.id);
 assert.equal(find(p,morfo.id).note,'intacta');
 assert.equal(find(p,morfo.id).completo,true);
 assert.deepEqual(ramas(p),['Apuntes del práctico','Cuadro clínico']);
 p=aplicar(p,propuesta(p,null,'Crie a estrutura base',''));
 assert.deepEqual(ramas(p),['Apuntes del práctico','Cuadro clínico','Patogenia','Ciclo biológico']);
 assert.ok(propuesta(p,null,'','','base').error);
 const elegido=get(p,'Amastigota');
 p=aplicar(p,lista(p,'- Morfología > Amastigota > Detalle','','',elegido.id));
 assert.equal(padre(p,'Detalle').id,elegido.id);
});

test('Se heredan categorías del tema antes del grupo, sin copiar textos, IDs o datos de otro mapa',()=>{
 const p=mapaLibre('T. cruzi'),mismo=mapaLibre('Chagas'),grupo=mapaLibre('Toxoplasma gondii');
 for(const t of ['Clínica','Morfo','Epidemiología','Mi contenido'])makeNode(mismo,rootOf(mismo),t,'privado');
 for(const t of ['Morfología','Ciclo','Diagnóstico','Transmisión'])makeNode(grupo,rootOf(grupo),t);
 const nueva=aplicar(p,lista(p,'- Chagoma','',[grupo,mismo]));
 assert.deepEqual(ramas(nueva),['Aspectos clínicos','Morfologia','Epidemiologia','Patogênese','Ciclo biológico']);
 assert.doesNotMatch(JSON.stringify(nueva),/privado|Mi contenido/);
 assert.ok(!nueva.nodes.some(n=>find(mismo,n.id)));
 assert.equal(estructuraGuardada(p,[grupo]).base[2],'diagnostico');
 assert.ok(!estructuraGuardada(mapaLibre('VIH'),[mismo,grupo]).base.includes('epidemiologia'));
});

test('El dictado crea un destino que falta, respeta uno explícito y conserva una ficha y un tema libre',()=>{
 let p=fichaNueva('trypanosoma-cruzi-tripomastigota');
 const ids=p.nodes.map(n=>n.id);
 p=aplicar(p,propuesta(p,null,'Crie os ramos Amastigota e Febre',''));
 assert.equal(padre(p,'Febre').title,'Clínica');
 assert.equal(padre(p,'Amastigota').title,'Morfología');
 assert.deepEqual(p.nodes.slice(0,ids.length).map(n=>n.id),ids);
 p=aplicar(p,propuesta(p,null,'Creá la rama Incidencia bajo Epidemiología',''));
 assert.equal(padre(p,'Incidencia').title,'Epidemiología');
 p=aplicar(p,propuesta(p,null,'Crie o ramo Teste em Morfo',''));
 assert.equal(padre(p,'Teste').title,'Morfología');
 p=aplicar(p,propuesta(p,null,'Creá la rama B debajo de Amastigota',''));
 assert.equal(padre(p,'B').title,'Amastigota');
 const libre=mapaLibre('Mis lecturas');
 assert.equal(propuesta(p,null,'estrutura',''),null);
 assert.deepEqual(ramas(aplicar(libre,lista(libre,'- A\n- B'))),['A','B']);
});

test('Las pistas de la consulta y las notas se conservan y el contenido incierto no se reparte al azar',()=>{
 let p=mapaLibre('Ascaris');
 p=aplicar(p,lista(p,'- Detalle A\n- Detalle B','la morfo de ascaris'));
 assert.equal(padre(p,'Detalle A').title,'Morfologia');
 p=aplicar(p,lista(p,'- Duda X\n- Duda Y'));
 assert.equal(padre(p,'Duda X').id,padre(p,'Duda Y').id);
 assert.equal(padre(p,'Duda X').title,'A organizar');
 for(const s of ['Fiebre: una nota','Dolor: otra nota'])p=aplicar(p,propuesta(p,null,s,'','nota',{pregunta:'clínica',auto:true}));
 assert.equal(padre(p,'Dolor').title,'Aspectos clínicos');
 assert.equal(get(p,'Dolor').note,'Dolor: otra nota');
});

test('El ciclo se graba solo por pedido expreso, con su rama, recorrido, notas y sin tocar los otros temas',()=>{
 let p=mapaLibre('VIH');
 const texto='1. A — dato uno\n2. B — dato dos\n3. C';
 const plan=propuesta(p,null,'',texto,'ciclo');
 assert.equal(p.nodes.length,1);
 p=aplicar(p,plan);
 const ancla=ramaCiclo(p);
 assert.equal(ancla.title,'Replicación');
 assert.equal(ancla.ciclo.etapas.length,3);
 assert.equal(ancla.ciclo.enlaces.length,2);
 assert.equal(padre(p,'A').id,ancla.id);
 assert.equal(get(p,'A').note,'dato uno');
 assert.ok(propuesta(p,null,'Crie o ciclo: A → B → C','').error);
 p=aplicar(p,propuesta(p,null,'Crie o ciclo: A → B → C → D',''));
 assert.equal(padre(p,'D').id,ancla.id);
 assert.equal(get(p,'A').note,'dato uno');
 assert.ok(propuesta(p,null,'Crie o ciclo: D → C → B','').error);
 assert.ok(!rootOf(p).ciclo);
});

test('Ambigüedades, propuestas antiguas y planes cancelados no cambian el mapa',()=>{
 const p=mapaLibre('Giardia');
 const plan=lista(p,'- Trofozoíto');
 const cancelar=autorizacion(p,plan);
 cancelar.cancelar();
 assert.equal(cancelar.confirmar(p,()=>assert.fail()),false);
 makeNode(p,rootOf(p),'Morfo');
 makeNode(p,rootOf(p),'Morfología');
 assert.match(lista(p,'- Trofozoíto').error,/varios/);
 assert.throws(()=>autorizacion(p,plan).confirmar(p,()=>assert.fail()),/cambió/);
 assert.equal(p.nodes.length,3);
});

test('Dos clientes que completan una base común sincronizan un único juego de ramas',()=>{
 const p=libro(mapaLibre('Chagas')).pages[0];
 const {base,parts}=snapshot(libro(p));
 const local=aplicar(p,lista(p,'- Tripomastigota'));
 const remoto=aplicar(p,lista(p,'- Epimastigota'));
 const merged=mergeBooks(base,libro(local),libro(remoto),uid,parts);
 assert.equal(merged.conflicts,0);
 const guardada=merged.book.pages[0];
 assert.equal(ramas(guardada).length,4);
 assert.equal(padre(guardada,'Tripomastigota').id,padre(guardada,'Epimastigota').id);
});

test('Reutilizar o copiar una plantilla conserva los ejes renombrados, con IDs propios',()=>{
 const origen=mapaLibre('Tripa');
 const p=aplicar(origen,propuesta(origen,null,'','','base'));
 const morfo=get(p,'Morfología');
 morfo.title='Cómo reconocerlo';
 const plantilla=copyPage(p,'Giardia','template');
 const destino=mapaLibre('Toxoplasma gondii');
 copyBranch(p,morfo.id,destino,rootOf(destino));
 for(const pagina of [plantilla,destino]){
  const guardada=aplicar(pagina,lista(pagina,'- Morfo > Ejemplo'));
  assert.equal(padre(guardada,'Ejemplo').title,'Cómo reconocerlo');
  assert.notEqual(padre(guardada,'Ejemplo').id,morfo.id);
 }
});

test('Un dictado general deja los términos desconocidos juntos y permite un nombre literal en la raíz',()=>{
 let p=mapaLibre('Tripa');
 p=aplicar(p,propuesta(p,null,'Crie ramos A e B','','',{auto:true,idioma:'pt'}));
 assert.equal(padre(p,'A').title,'A organizar');
 assert.equal(padre(p,'A').id,padre(p,'B').id);
 p=aplicar(p,propuesta(p,null,'Crie o ramo chamado Notas próprias','','',{auto:true}));
 assert.equal(padre(p,'Notas próprias').id,rootOf(p).id);
});


test('Guardar respuesta separa el agente de la categoría aunque se elija Diagnóstico en el esquema anterior',()=>{
 const nota='VCA IgM, VCA IgG y EBNA';
 for(const anterior of [false,true]){
  let p=mapaLibre('herpes');
  const dx=anterior?makeNode(p,rootOf(p),'Diagnóstico'):null;
  const antes=structuredClone(p);
  const guardar=()=>propuesta(p,dx?.id,nota,'','nota',{pregunta:'¿Cómo interpreto los marcadores?',auto:true});
  const plan=guardar();
  assert.deepEqual(p,antes);
  assert.deepEqual(plan.estructura.altas.map(n=>n.title),['Epstein-Barr','Diagnóstico','Serología']);
  assert.equal(plan.note,nota);
  p=aplicar(p,plan);
  const serologia=get(p,'Serología');
  assert.equal(serologia.note,nota);
  assert.equal(find(p,find(p,serologia.parent).parent).title,'Epstein-Barr');
  assert.ok(guardar().error);
  assert.ok(!p.nodes.some(n=>/Respuesta de la IA|Por organizar/.test(n.title)));
 }
});

test('un nombre breve conserva el detalle completo y sigue las ramas de una página libre',()=>{
 let p=mapaLibre('Mis lecturas');
 for(const titulo of ['Obra A','Obra B'])makeNode(p,makeNode(p,rootOf(p),titulo),'Autor');
 makeNode(p,rootOf(p),'Obra C');
 const nota='**Ada** — explicación que quiero conservar.';
 p=aplicar(p,propuesta(p,null,nota,'','nota',{pregunta:'Autor de Obra C',auto:true}));
 assert.equal(get(p,'Ada').note,nota);
 assert.equal(padre(p,'Ada').title,'Autor');
 assert.equal(find(p,padre(p,'Ada').parent).title,'Obra C');
 assert.equal(tituloDeRespuesta('La Luna es un satélite.'),'Luna');
 assert.equal(tituloDeRespuesta('Es una palabra del capítulo.','¿Qué significa órbita?'),'Órbita');
 assert.equal(tituloDeRespuesta('No me acuerdo.','¿Qué significa órbita?'),'');
 assert.equal(tituloDeRespuesta('EBV · VCA y EBNA','','Diagnóstico'),'Serología');
 assert.equal(tituloDeRespuesta('VCA IgM, VCA IgG y EBNA','¿Qué indica VCA IgM?'),'VCA IgM');
});

test('una nota no mezcla agentes ni duplica la rama seleccionada',()=>{
 let p=mapaLibre('Herpes');
 const v=makeNode(p,rootOf(p),'VEB');
 const dx=makeNode(p,v,'Diagnóstico');
 const pedido=texto=>propuesta(p,dx.id,texto,'','nota',{auto:true});
 assert.ok(pedido('CMV y EBNA').error);
 assert.ok(pedido('No puedo verificar esa información.').error);
 p=aplicar(p,pedido('EBNA: detalle del PDF.'));
 assert.equal(padre(p,'EBNA').id,dx.id);
 assert.deepEqual(ramas(p),['VEB']);
});


test('la ficha de un integrante y la página colectiva no se prestan plantillas ni ante un destino manual',()=>{
 const familia=mapaLibre('Herpes'),ficha=fichaNueva('influenza-a'),paginas=[familia,ficha];
 assert.deepEqual(estructuraGuardada(familia,paginas).base,estructuraGuardada(familia).base);
 const dirigido=propuesta(familia,null,'crear una rama lesiones en clínica','',undefined,{paginas});
 assert.deepEqual(dirigido.estructura.altas.map(n=>n.title),['Herpes general','Clínica','lesiones']);
 const explicitado=aplicar(familia,propuesta(familia,null,'Crear una rama Personal en la raíz','',undefined,{paginas}));
 assert.deepEqual(ramas(explicitado),['Personal']);
 const virus=makeNode(explicitado,rootOf(explicitado),'CMV');
 const dirigida=aplicar(explicitado,propuesta(explicitado,virus.id,'Crear una rama lesiones en clínica','',undefined,{paginas}));
 assert.equal(padre(dirigida,'Clínica').id,virus.id);
 assert.equal(padre(dirigida,'lesiones').title,'Clínica');
 const manual=aplicar(dirigida,propuesta(dirigida,null,'Crear una rama Propia en clínica','',undefined,{paginas}));
 assert.equal(padre(manual,'Propia').id,get(dirigida,'Clínica').id);
 const guardada=propuesta(familia,null,'VCA IgG y EBNA','','nota',{paginas,auto:true});
 assert.deepEqual(guardada.estructura.altas.map(n=>n.title),['Epstein-Barr','Diagnóstico','Serología']);
 for(const titulo of ['Clínica','Morfología','Prevención','Genoma y proteínas'])makeNode(familia,rootOf(familia),titulo);
 assert.deepEqual(estructuraGuardada(ficha,paginas).base,estructuraGuardada(ficha).base);
});
