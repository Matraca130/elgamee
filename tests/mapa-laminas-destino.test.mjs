import test from 'node:test';
import assert from 'node:assert/strict';
import {laminasDeNodo,camposLaminas} from '../dist/mapa-laminas-nodo.js';
import {fichaLamina,opcionesDePalabra} from '../dist/mapa-laminas-datos.js';
import {mapaLibre,makeNode,rootOf,find} from '../dist/mapa-modelo.js';
import {iniciarRascunho} from '../dist/mapa-rascunho.js';

function entorno(temporal=false,tema='Microbiología'){
 const mapa=mapaLibre(tema),padre=rootOf(mapa);
 const n=temporal?iniciarRascunho(mapa,padre).node:makeNode(mapa,padre,'VHB','Nota reservada');
 let panel;
 const api=laminasDeNodo({
  page:()=>mapa,obtener:id=>id===n.id?n:find(mapa,id),editor:()=>n.id,
  esBorrador:q=>q===n&&temporal,fichaLamina,opcionesDePalabra,
  guardar:(_,cambiar)=>cambiar(),abrirLamina:datos=>{panel=datos}
 });
 return {api,mapa,n,panel:()=>panel};
}

test('catálogo y miniatura usan el mismo título en borrador sin confirmar ni modificar el mapa',()=>{
 const {api,n,mapa,panel}=entorno(true);
 const inicial=structuredClone(n),campo={id:'map-title-editor',value:'  mis colics  '};
 api.catalogo(n,campo);
 assert.equal(panel().palabra,'mis colics');
 assert.equal(panel().temporal,true);
 assert.match(panel().consulta,/Escólex/);
 assert.deepEqual(panel().sugerencias,['eg-adulto','taenia-anatomia']);
 const s=api.alEscribir(null,campo,'mis colics').lamina;
 api.resolver(s,campo);
 assert.equal(panel().palabra,'mis colics');
 assert.deepEqual(panel().sugerencias,['eg-adulto','taenia-anatomia']);
 assert.deepEqual(n,inicial);
 assert.equal(mapa.nodes.length,1);
});

test('al renombrar un nodo se usa la consulta actual y se conserva su clave de práctica',()=>{
 const {api,n,mapa,panel}=entorno(false,'VIH');
 api.catalogo(n,{},undefined,{palabra:'VH'});
 assert.equal(panel().palabra,'VH');
 assert.match(panel().consulta,/historia natural/i);
 assert.deepEqual(panel().enfoques.map(l=>l.enfoque),[0,2]);
 assert.equal(panel().claveNodo,mapa.id+'|'+n.id);
 assert.equal(n.title,'VHB');
 api.catalogo(n,{id:'map-title-editor',value:''});
 assert.equal(panel().palabra,'');
 assert.deepEqual(panel().sugerencias,[]);
 const campo={id:'map-title-editor',value:'Etapas → pre-VIH'};
 const s=api.alEscribir(null,campo,'pre-VIH').lamina;
 api.resolver(s,campo);
 assert.equal(panel().palabra,'Etapas → pre-VIH');
 assert.deepEqual(panel().sugerencias,['vih1-entrada','vih-historia']);
});

test('una sugerencia de la nota toma el título del formulario y no guarda el texto temporal',()=>{
 const {api,mapa,n,panel}=entorno();
 const titulo={id:'title',value:'Vínculos',isConnected:true};
 const nota={id:'note',value:'anotación privada · mis colics',isConnected:true};
 const temporal={id:n.id,parent:n.parent};
 for(const campo of [titulo,nota])api.formulario(campo,temporal,titulo);
 const s=api.alEscribir(null,nota,nota.value).lamina;
 titulo.value='  Mi palabra  ';
 api.resolver(s,nota);
 assert.equal(panel().palabra,'Mi palabra');
 assert.equal(panel().temporal,true);
 assert.equal(panel().alCompletar('eg-adulto'),true);
 assert.deepEqual(Object.keys(camposLaminas(temporal).laminas[0]).sort(),['id','version','visible']);
 assert.equal(n.laminas,undefined);
 assert.doesNotMatch(JSON.stringify([s,temporal,mapa]),/anotación privada|Mi palabra/);
 titulo.value='';
 api.resolver(s,nota);
 assert.equal(panel().palabra,'');
});

test('una nota del ciclo y el acceso guardado muestran el título, sin leer la nota como nombre',()=>{
 const {api,n,panel}=entorno();
 const campo={dataset:{campo:'note'},value:'escólex',closest:()=>({querySelector:()=>({dataset:{etapa:n.id}})})};
 api.resolver(api.alEscribir(null,campo,campo.value).lamina,campo);
 assert.equal(panel().palabra,'VHB');
 assert.equal(panel().alCompletar('eg-adulto'),true);
 api.guardadas(n,{});
 assert.equal(panel().palabra,'VHB');
 assert.equal(panel().id,'eg-adulto');
 assert.doesNotMatch(api.boton(n),/Nota reservada|VHB|escólex/);
});
