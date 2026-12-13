import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode,find,readBook} from '../dist/mapa-modelo.js';
import {lecturaTutor,consultaTutor} from '../dist/mapa-tutor-estudo.js';
import {sugerirEstudio,contextoRama} from '../dist/mapa-tutor-sugerir.js';
import {seleccionNodos} from '../dist/mapa-tutor-previa.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {ramoDaPergunta} from '../dist/mapa-tutor-nos.js';
import {comandoTutor,ubicarAltas} from '../dist/mapa-tutor-comandos.js';
import {practicaVacunas} from '../dist/mapa-tutor-vacunas.js';
import {aplicarRamas,proponerTutor,proponerTitulos} from '../dist/mapa-chat-ramas.js';

function ejemplo(){
 const p=mapaLibre('Ascaris'),raiz=p.nodes[0],grupo=makeNode(p,raiz,'Mis apuntes');
 const morfo=makeNode(p,grupo,'Cómo lo reconozco','Mi nota',{ejeEstudio:'morfologia'});
 const huevo=makeNode(p,morfo,'Huevo'),fertil=makeNode(p,huevo,'Fértil');
 const t={no:raiz,titulo:raiz.title,pagina:p.id,acao:'resposta',rotulo:'ChatGPT',respondido:true,
  eixo:['morfología'],perguntaVisivel:'¿Qué anotaste sobre el huevo fértil?',exibido:'¡Correcto!',
  ultimaTentativa:'Corticado',proximaPregunta:''};
 return {p,raiz,grupo,morfo,huevo,fertil,t};
}
const aplicar=(p,acciones)=>aplicarEdicaoTutor(p,seleccionNodos(()=>p,acciones).confirmar());

test('el acierto breve, una explicación y Fijar usan el mismo subnodo aun desde el centro',()=>{
 const {p,grupo,morfo,fertil,t,raiz}=ejemplo();
 grupo.collapsed=true;
 const antes=structuredClone(p);
 const {acoes}=sugerirEstudio(p,t);
 assert.deepEqual(acoes.map(a=>[a.titulo,a.pai]),[['Corticado',fertil.id]]);
 const conNota=sugerirEstudio(p,{...t,acao:'explicar',exibido:'Corticado es el término del ejemplo.',sugestoes:['Corticado']});
 assert.equal(conNota.acoes[0].pai,fertil.id);
 const fijar=proponerTutor(p,raiz,'Detalle','apunte','morfología',[],contextoRama(t));
 assert.equal(fijar.destino,'Mis apuntes › Cómo lo reconozco › Huevo › Fértil');
 assert.deepEqual(fijar.cabeceras,[]);
 assert.deepEqual(p,antes);
 aplicar(p,acoes);
 const abierto=readBook({v:1,pages:[structuredClone(p)],current:p.id}).pages[0];
 assert.equal(abierto.nodes.at(-1).parent,fertil.id);
 assert.equal(find(abierto,grupo.id).collapsed,false);
 assert.equal(find(abierto,morfo.id).note,'Mi nota');
 assert.equal(sugerirEstudio(abierto,t),null);
 assert.throws(()=>aplicarRamas(p,fijar),/cambió/);
});

test('un foco pedido recupera la ruta real aunque haya grupos antes y después del eje',()=>{
 const p=mapaLibre('Dengue'),raiz=p.nodes[0],grupo=makeNode(p,raiz,'Parcial');
 const dx=makeNode(p,grupo,'Dx'),sub=makeNode(p,dx,'Mis pruebas'),detalle=makeNode(p,sub,'NS1');
 const pedidoFoco={tema:'dengue-1',eje:'diagnostico',detalle:'NS1'};
 assert.equal(lecturaTutor(p,raiz,pedidoFoco).no,detalle);
 assert.equal(ramoDaPergunta(p,{eixo:['diagnóstico'],q:{}},()=>true),dx);
 const datos=JSON.parse(consultaTutor(p,raiz,{pedidoFoco,falas:[]},'inicio').contexto);
 assert.deepEqual(datos.camino,['Dengue','Parcial','Dx','Mis pruebas','NS1']);
 const t={no:raiz,pedidoFoco:{...pedidoFoco,detalle:'PCR'},respondido:true,acao:'explicar',rotulo:'ChatGPT',exibido:'Explicación de prueba.'};
 const {acoes}=sugerirEstudio(p,t);
 assert.deepEqual(acoes.map(a=>[a.pai,a.titulo]),[[dx.id,'PCR']]);
});

test('se respeta un tema libre, su ruta abreviada y la selección dentro de una rama repetida',()=>{
 const p=mapaLibre('Astronomía'),raiz=p.nodes[0],s=makeNode(p,raiz,'Planetas'),tierra=makeNode(p,s,'Tierra');
 const luna=makeNode(p,tierra,'Luna');
 const t={no:raiz,respondido:true,acao:'resposta',rotulo:'ChatGPT',exibido:'Sí.',ultimaTentativa:'Fases',
  perguntaVisivel:'¿Qué estudiarías de la Luna?',proximaPregunta:''};
 assert.equal(sugerirEstudio(p,t).acoes[0].pai,luna.id);
 const plan=proponerTitulos(p,null,['Planetas > Luna > Órbita'],['dato']);
 assert.equal(plan.estructura.altas.length,1);
 assert.equal(find(p,aplicarRamas(p,plan)).parent,luna.id);
 const otra=makeNode(p,raiz,'Relatos'),segunda=makeNode(p,otra,'Luna');
 assert.equal(sugerirEstudio(p,t),null);
 assert.match(proponerTutor(p,raiz,'Fases','','',[],contextoRama(t)).error,/varios/);
 assert.equal(sugerirEstudio(p,{...t,no:otra}).acoes[0].pai,segunda.id);
});

test('en una página vacía se puede elegir solo el camino necesario y reutilizarlo tras renombrar',()=>{
 const {t}=ejemplo(),p=mapaLibre('Ascaris'),no=p.nodes[0];
 const turno={...t,pagina:p.id,no};
 const {acoes}=sugerirEstudio(p,turno);
 const i=acoes.findIndex(a=>a.titulo==='Morfología'),j=acoes.findIndex(a=>a.titulo==='Corticado');
 assert.ok(i>=0&&i<j);
 assert.equal(acoes[j].pai,acoes[i].ref);
 const ui=seleccionNodos(()=>p,acoes);
 assert.equal(p.nodes.length,1);
 acoes.forEach((a,k)=>{if(ui.marcada(k))ui.alternar(k)});
 ui.alternar(j);
 assert.equal(ui.cantidad(),2);
 aplicarEdicaoTutor(p,ui.confirmar());
 assert.equal(p.nodes[2].parent,p.nodes[1].id);
 p.nodes[1].title='Mis rasgos';
 const siguiente=sugerirEstudio(p,{...turno,ultimaTentativa:'Otro detalle'});
 assert.deepEqual(siguiente.acoes.map(a=>a.pai),[p.nodes[1].id]);
});

test('los pedidos de creación reutilizan padres con ID, incluidos los repetidos por la IA',()=>{
 const {p,raiz,morfo,fertil}=ejemplo();
 const comando=comandoTutor(p,morfo.id,'Creá el nodo “Otro dato” debajo de “Fértil”');
 assert.equal(comando[0].pai,fertil.id);
 const creado=comandoTutor(p,raiz.id,'Creá el nodo “Descorticado”');
 assert.equal(creado[0].pai,fertil.id);
 const operacoes=[{op:'criar',pai:raiz.id,ref:'$1',titulo:'Fértil'},{op:'criar',pai:'$1',titulo:'Detalle'}];
 assert.deepEqual(ubicarAltas(p,operacoes),[{op:'criar',pai:fertil.id,titulo:'Detalle'}]);
 assert.equal(ubicarAltas(p,operacoes,'Creá una rama en el centro'),operacoes);
 const lista=proponerTitulos(p,null,['Morfología > Fértil > Corticado'],['']);
 assert.equal(lista.estructura.altas[0].parent,fertil.id);
});

test('la nota orienta la propuesta sin mezclar secciones ni títulos parecidos',()=>{
 const p=mapaLibre('Toxoplasma gondii'),raiz=p.nodes[0];
 const dx=makeNode(p,raiz,'Diagnóstico'),ser=makeNode(p,dx,'Serología');
 const otra=makeNode(p,raiz,'Clínica');
 makeNode(p,otra,'Serología');
 const plan=proponerTitulos(p,null,['IgG','IgM'],['','']);
 assert.deepEqual(plan.estructura.altas.map(n=>n.parent),[ser.id,ser.id]);
 const retro=makeNode(p,raiz,'ARN−'),positivo=makeNode(p,raiz,'ARN+');
 const n=proponerTutor(p,raiz,'Detalle','Propiedad del ARN+','',[]);
 assert.equal(n.estructura.altas[0].parent,positivo.id);
 assert.notEqual(positivo.id,retro.id);
});

test('vacunas encuentra una edad ya organizada dentro de otros grupos',()=>{
 const p=mapaLibre('Vacunas'),no=p.nodes[0];
 const cal=makeNode(p,no,'Calendario argentino · 2026');
 const grupo=makeNode(p,cal,'Edades y grupos'),rn=makeNode(p,grupo,'Recién nacido');
 makeNode(p,rn,'BCG','Anotación original');
 const pedidoVacunal='¿Qué vacunas corresponden al recién nacido?';
 const t={no,pedidoVacunal,respondido:true,...practicaVacunas([no,{title:pedidoVacunal,pedido:true}])};
 const {acoes}=sugerirEstudio(p,t);
 assert.deepEqual(acoes.map(a=>[a.pai,a.titulo]),[[rn.id,'Hepatitis B']]);
});

test('se reusa un eje con otro nombre aun cuando el modelo proponga recrearlo desde el centro',()=>{
 const {p,raiz,morfo}=ejemplo();
 const a=ubicarAltas(p,[{op:'criar',pai:raiz.id,titulo:'Morfo',ref:'$1'},{op:'criar',pai:'$1',titulo:'Otro rasgo'}]);
 assert.deepEqual(a,[{op:'criar',pai:morfo.id,titulo:'Otro rasgo'}]);
 const vacia=mapaLibre('Dengue');
 const acciones=ubicarAltas(vacia,[{op:'criar',pai:vacia.nodes[0].id,titulo:'PCR'}]);
 assert.equal(acciones.at(-1).pai,acciones.find(a=>a.titulo==='Diagnóstico').ref);
 assert.equal(vacia.nodes.length,1);
});
