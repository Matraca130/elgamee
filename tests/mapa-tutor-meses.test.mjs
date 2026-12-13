import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {calendario} from '../dist/mapa-calendario-ar.js';
import {mesesEn,mesDeNodo} from '../dist/mapa-vacunas-meses.js';
import {practicaVacunas,pedidoVacunas} from '../dist/mapa-tutor-vacunas.js';
import {caminhoTutor,consultaTutor} from '../dist/mapa-tutor-estudo.js';
import {sugerirEstudio} from '../dist/mapa-tutor-sugerir.js';
import {aplicarEdicaoTutor,proporEdicaoTutor} from '../dist/mapa-tutor-edicao.js';

const pregunta='¿Qué vacunas corresponden a los 3 y 6 meses?';
const nombre=id=>calendario.find(v=>v.id===id).nombre;
function turno(p,pedidoVacunal=pregunta,no=p.nodes[0]){
 const practica=practicaVacunas([...caminhoTutor(p,no),{title:pedidoVacunal,pedido:true}]);
 return {...practica,no,pedidoVacunal,respondido:true,acao:'explicar',falas:[{de:'Vos',texto:pedidoVacunal}]};
}
function aceptar(p,t){
 const antes=structuredClone(p);
 const {acoes}=sugerirEstudio(p,t);
 const plan=proporEdicaoTutor(p,acoes);
 assert.ok(!plan.error,plan.error);
 assert.deepEqual(p,antes);
 aplicarEdicaoTutor(p,plan);
 assert.equal(sugerirEstudio(p,t),null,'la propuesta no se repite');
 return acoes;
}

test('una sola consulta conserva las dos edades, las dosis y las condiciones de la ficha oficial',()=>{
 const p=mapaLibre('Vacunas');
 for(const texto of [pregunta,'¿Y a los seis meses y a los tres meses?', 'Quais as vacinas dos três e seis meses?', '¿Y los meses 3 y 6?', '¿Y 3m, 6m y 3m?']){
  assert.equal(pedidoVacunas(texto,true),'explicar',texto);
  const t=turno(p,texto);
  assert.match(t.pergunta,/3 y 6 meses/);
  const enviado=JSON.parse(consultaTutor(p,t.no,t,'explicar').contexto).calendario;
  assert.equal(enviado.esquemas,undefined);
  assert.match(enviado.foco,/3 y 6 meses/);
  const datos={esquemas:t.vacunas.calendario};
  assert.deepEqual(datos.esquemas.map(f=>f.nombre),['meningococo','quintuple','ipv','antigripal'].map(nombre));
  assert.match(datos.esquemas[0].esquema,/3 meses.*Primera/);
  assert.match(datos.esquemas[1].esquema,/6 meses.*Tercera/);
  assert.match(datos.esquemas[2].esquema,/6 meses.*Tercera/);
  assert.match(datos.esquemas[3].esquema,/6 meses.*previas.*4 semanas/);
  assert.doesNotMatch(JSON.stringify(datos.esquemas),/embarazo|65 años|11 años/);
 }
});

test('al completar un mes intermedio conserva las ramas, sus alias y las notas del alumno',()=>{
 const p=mapaLibre('Vacunas'),cal=makeNode(p,p.nodes[0],'Calendario');
 const grupo=makeNode(p,cal,'Meses'),m2=makeNode(p,grupo,'2 meses'),m6=makeNode(p,grupo,'Mes 6','Mi nota');
 const dosis=makeNode(p,m6,'Esquema'),ipv=makeNode(p,dosis,'Salk','Mi abreviatura');
 makeNode(p,m6,'Pentavalente');
 makeNode(p,m2,'Antigripal');
 const a=aceptar(p,turno(p,pregunta,m6));
 assert.deepEqual(a.map(n=>[n.pai,n.titulo]),[[grupo.id,'3 meses'],[a[0].ref,nombre('meningococo')],[m6.id,nombre('antigripal')]]);
 assert.deepEqual(p.nodes.filter(n=>n.parent===grupo.id).map(n=>n.title),['2 meses','3 meses','Mes 6']);
 for(const n of [m6,ipv])assert.equal(p.nodes.find(h=>h.id===n.id).note,n.note);
});

test('si el título ya agrupa los meses, la práctica conserva ese grupo y deja la solución para después',()=>{
 const p=mapaLibre('Vacunas'),raiz=p.nodes[0],grupo=makeNode(p,raiz,'3 y 6 meses');
 assert.equal(pedidoVacunas('Vacunas de 3 y 6 meses'),'inicio');
 assert.equal(pedidoVacunas('Vacinas dos três e seis meses'),'inicio');
 assert.equal(pedidoVacunas('3 y 6 meses',true),undefined);
 assert.equal(pedidoVacunas('IPV a los 3 y 6 meses',true),undefined);
 const t=turno(p,'Quero praticar vacinas aos 3 e 6 meses',grupo);
 const a=aceptar(p,{...t,acao:'inicio',respondido:false});
 assert.deepEqual(a.map(n=>[n.pai,n.titulo]),[[grupo.id,'3 meses'],[grupo.id,'6 meses']]);
 assert.ok(a.every(n=>n.nota==='¿Qué vacunas corresponden a los '+n.titulo+'?'));
 assert.equal(sugerirEstudio(p,{...t,acao:'pista'}),null);
 assert.equal(pedidoVacunas('A los 3 y 6 meses, ¿está bien?',t.vacunas),undefined);
 const respuesta=aceptar(p,{...t,acao:'resposta',rotulo:'ChatGPT',exibido:'No. La BCG no corresponde.',sugestoes:['BCG']});
 assert.deepEqual(respuesta.map(n=>n.titulo),['meningococo','quintuple','ipv','antigripal'].map(nombre));
 assert.equal(p.nodes.filter(n=>n.parent===raiz.id).length,1);
});

test('la misma vacuna se puede repetir en otro mes sin duplicar la que ya está',()=>{
 const p=mapaLibre('Vacinas por mês'),dos=makeNode(p,p.nodes[0],'2'),cuatro=makeNode(p,p.nodes[0],'Quatro meses');
 makeNode(p,dos,'IPV');
 makeNode(p,cuatro,'Quíntuple · 2ª dosis');
 const a=aceptar(p,turno(p,'¿Qué vacunas se dan a los 2, 4 y 6 meses?'));
 assert.equal(a.filter(n=>n.titulo===nombre('quintuple')).length,2);
 assert.equal(a.filter(n=>n.titulo===nombre('ipv')).length,2);
 const rota=a.filter(n=>n.titulo===nombre('rotavirus'));
 assert.deepEqual(rota.map(n=>n.pai),[dos.id,cuatro.id]);
 assert.match(rota[0].nota,/Primera/);
 assert.match(rota[1].nota,/Segunda/);
});

test('una ventana no se transforma en dos controles ni se duplica un encabezado equivalente',()=>{
 const p=mapaLibre('Vacunas'),ventana=makeNode(p,p.nodes[0],'15–18 meses');
 for(const s of ['15 a 18 meses','entre los 15 y los 18 meses','15–18 meses','15 y 18 meses']){
  assert.deepEqual(mesesEn(s),[]);
  assert.equal(turno(p,'¿Qué vacunas corresponden '+s+'?').vacunas.asunto,'entre los 15 y los 18 meses');
 }
 const a=aceptar(p,turno(p,'¿Qué vacunas corresponden entre los 15 y los 18 meses?'));
 assert.deepEqual(a.map(n=>n.pai),[ventana.id,ventana.id]);
 assert.match(a[1].nota,/01\/07\/2024/);
 assert.equal(sugerirEstudio(p,turno(p,'¿Qué vacunas corresponden entre los 3 y 6 meses?')),null);
 assert.equal(sugerirEstudio(p,turno(p,'¿Qué vacunas corresponden a los 9 meses?')),null);
});

test('el mes elegido prevalece sobre el grupo y las edades mencionadas en las notas',()=>{
 const p=mapaLibre('Vacunas'),grupo=makeNode(p,p.nodes[0],'3 y 6 meses');
 const tres=makeNode(p,grupo,'3','Vacunas. Comparar con la IPV de los 6 meses.');
 assert.equal(mesDeNodo('3','3 y 6 meses'),3);
 assert.equal(mesDeNodo('3','Dosis'),undefined);
 const t=practicaVacunas(caminhoTutor(p,tres));
 assert.deepEqual(t.vacunas.calendario.map(f=>f.nombre),[nombre('meningococo')]);
 const foco=turno(p,'¿Cuál es el esquema de la IPV?',tres);
 assert.equal(foco.vacunas.asunto,nombre('ipv'));
 assert.equal(foco.vacunas.visitas,undefined);
});

test('con dos calendarios no se adivina el destino y se respeta la selección explícita',()=>{
 const p=mapaLibre('Vacunas'),a=makeNode(p,p.nodes[0],'Apunte A'),b=makeNode(p,p.nodes[0],'Apunte B');
 for(const grupo of [a,b])for(const mes of ['3 meses','6 meses'])makeNode(p,grupo,mes);
 assert.equal(sugerirEstudio(p,turno(p)),null);
 const acciones=aceptar(p,turno(p,pregunta,b));
 assert.ok(acciones.every(op=>p.nodes.find(n=>n.id===op.pai).parent===b.id));
});
