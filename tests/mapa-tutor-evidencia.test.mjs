import test from 'node:test';
import assert from 'node:assert/strict';
import {validarCitas,leerRespaldo,citasDelTurno,marcasPDF} from '../dist/mapa-tutor-evidencia.js';
import {instrucoesTutor} from '../dist/mapa-tutor-estudo.js';
import {instruccionesRepaso} from '../dist/mapa-tutor-correccion.js';

const a='El primer párrafo presenta los tres grupos de estrellas.';
const b='La tabla describe los grupos por su brillo.';
const datos={fuente:{titulo:'Apunte',pagina:14},extracto:a,fragmentos:[{titulo:'Anexo',pagina:7,extracto:b}]};
const fuente={id:'a',titulo:'Apunte',pagina:14,snippet:a,complementos:[{id:'b',titulo:'Anexo',pagina:7,snippet:b}]};
const respuesta=citas=>'CITA='+JSON.stringify(citas)+'\nLos grupos se ordenan por brillo.';
test('la cita respeta páginas de distintos PDF y no se guarda el pasaje en la sesión',()=>{
 const {texto,refs}=leerRespaldo(respuesta([b,a.replace('párrafo','párrafo\n')]),datos);
 assert.equal(texto,'Los grupos se ordenan por brillo.');
 assert.deepEqual(refs.map(r=>[r.titulo,r.pagina]),[['Anexo',7],['Apunte',14]]);
 const marcas=marcasPDF(refs,fuente);
 assert.doesNotMatch(JSON.stringify(marcas),/estrellas|Anexo|tabla/);
 const leer=fonte=>citasDelTurno({fonte,marcasPDF:marcas}).map(x=>x.cita);
 assert.deepEqual(leer(fuente),[b,a]);
 for(const cambio of [{id:'otro'},{pagina:15},{snippet:b},{complementos:[]}])assert.deepEqual(leer({...fuente,...cambio}),[]);
});
test('no se admiten citas incompletas, páginas inventadas, texto del diálogo ni una mezcla de fuentes válidas e inválidas',()=>{
 const contexto={...datos,dialogo:[['Vos','La pregunta contiene esta respuesta.']]};
 for(const lista of [[],[a,a,a,a],['estrellas.'],[a,'La pregunta contiene esta respuesta.'],[b.slice(1)],['La tabla describe los grupo'],[true],['La tabla ... por su brillo.']]){
  assert.equal(validarCitas(lista,contexto),null);
 }
 for(const s of [respuesta([a])+' (pág. 88)',respuesta([b])+' Según fuentes externas',respuesta([a])+'\nCITA=[]',respuesta([b])+' https://ejemplo.com','Explicación sin cita.', 'CITA=["truncada"'])assert.equal(leerRespaldo(s,datos),null);
 assert.equal(leerRespaldo(respuesta([a])+' Me baso en conocimientos generales.',datos),null);
 assert.equal(leerRespaldo(respuesta([a]),{...datos,fuente:{titulo:'Apunte'}}),null);
 assert.deepEqual(leerRespaldo('CITA=[]\nInútil.\nEVALUACION={"estado":"correcta","falta":""}',datos),{insuficiente:true});
});
test('un recorte de otra cifra o la unión de dos páginas no son citas literales',()=>{
 assert.equal(validarCitas(['2 grupos de la tabla.'],{...datos,extracto:'Son 12 grupos de la tabla.'}),null);
 assert.equal(validarCitas([a+' '+b],datos),null);
 const largo='palabra '.repeat(36);
 assert.equal(validarCitas([largo],{...datos,extracto:largo}),null);
});
test('la regla del PDF acompaña preguntas, reformulaciones, pista, explicación, corrección y repaso dentro del límite del PC',()=>{
 const acciones=['inicio','pista','resposta','explicar'];
 const prompts=acciones.flatMap(accion=>[true,false].flatMap(v=>[instrucoesTutor(accion,v),instrucoesTutor(accion,v,true)]));
 for(const modo of ['evaluar','idea','ayuda'])for(const a of ['resposta','explicar'])prompts.push(instruccionesRepaso(a,modo));
 for(const prompt of prompts){
  assert.ok(prompt.length<=2000);
  assert.match(prompt,/solo extracto y fragmentos del PDF.*CITA=.*CITA=\[\]/);
  assert.doesNotMatch(prompt,/Aclará si usás conocimiento general|usá el calendario|Priorizá pregunta visible, PDF y solución/i);
 }
});
