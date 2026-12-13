import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {pistasDoNo} from '../dist/mapa-guia-pdf.js';

const guia={id:'guia',title:'Herpesvirus',pages:[
 'Latencia de HSV-1. Latencia y evolución.',
 'Herpesvirus. Características comunes y latencia.',
 'VHS-2. Latencia y clínica.',
 'VVZ. Descripción de la latencia.',
 'VEB. Descripción de la latencia.'
]};
const paginas=itens=>itens.map(r=>r.page);
test('la guía separa ramas con igual título y busca por la sigla del PDF',()=>{
 const p=mapaLibre('Herpes');
 const buscar=n=>pistasDoNo([guia],p,n,'Herpesvirus');
 for(const [titulo,pagina] of [['VHH-3',4],['VHS-1',1],['HSV-2',3],['Epstein-Barr',5]]){
  const rama=makeNode(p,p.nodes[0],titulo);
  const descripcion=makeNode(p,rama,'Descripción general');
  const detalle=makeNode(p,descripcion,'Latencia');
  assert.deepEqual(paginas(buscar(rama)),[pagina],titulo);
  assert.deepEqual(paginas(buscar(descripcion)),[pagina],titulo);
  assert.deepEqual(paginas(buscar(detalle)),[pagina],titulo);
  assert.equal(buscar(detalle)[0].snippet,guia.pages[pagina-1]);
 }
});
test('la misma jerarquía distingue los tipos de hepatitis y respeta la traducción del término',()=>{
 const p=mapaLibre('Hepatitis');
 const detalle=makeNode(p,makeNode(p,p.nodes[0],'Hepatitis B'),'Transmissão');
 const doc={id:'curso',title:'Hepatitis',pages:['Transmisión de VHA.','HBV y transmisión.']};
 assert.deepEqual(paginas(pistasDoNo([doc],p,detalle,'Hepatitis')),[2]);
});
test('Herpes general usa el tema central y omite apartados de un solo virus',()=>{
 const p=mapaLibre('Herpesvirus'),general=makeNode(p,p.nodes[0],'Herpes general');
 for(const n of [general,makeNode(p,general,'Latencia')]){
  assert.deepEqual(paginas(pistasDoNo([guia],p,n,'Herpesvirus')),[2]);
 }
});
test('conserva el recorte físico y no sustituye una fuente sin coincidencias por otro virus',()=>{
 const p=mapaLibre('Herpes'),rama=makeNode(p,p.nodes[0],'VHH-3');
 const detalle=makeNode(p,rama,'Latencia');
 const recorte={...guia,pages:guia.pages.map((txt,i)=>i===3?undefined:txt)};
 assert.deepEqual(pistasDoNo([recorte],p,detalle,'Herpesvirus'),[]);
 const doc={id:'apunte',title:'VVZ',pages:[undefined,'CMV y latencia.','Latencia y clínica.']};
 assert.deepEqual(paginas(pistasDoNo([doc],p,detalle,'Herpesvirus')),[3]);
 assert.deepEqual(pistasDoNo([guia],p,makeNode(p,rama,'Término ausente'),'Herpesvirus'),[]);
});
test('las páginas de un solo tema conservan la búsqueda literal',()=>{
 const p=mapaLibre('Hepatitis B'),detalle=makeNode(p,p.nodes[0],'Transmissão');
 const doc={id:'manual',title:'Ficha',pages:['Transmisión vertical.']};
 assert.deepEqual(paginas(pistasDoNo([doc],p,detalle,'Hepatitis B')),[1]);
});
test('un mapa libre distingue ramas homónimas varios niveles por encima del subtítulo',()=>{
 const p=mapaLibre('Astronomía'),planetas=makeNode(p,p.nodes[0],'Planetas');
 const rama=titulo=>makeNode(p,makeNode(p,makeNode(p,planetas,titulo),'Lunas'),'Período orbital');
 const jupiter=rama('Júpiter'),marte=rama('Marte');
 const doc={id:'a',title:'Astronomía',pages:[
  'Marte. Lunas. Período orbital de sus satélites.',
  'Período orbital sin identificación.',
  'Júpiter. Lunas. Período orbital de sus satélites.'
 ]};
 assert.deepEqual(paginas(pistasDoNo([doc],p,jupiter,'Astronomía')),[3]);
 assert.deepEqual(paginas(pistasDoNo([doc],p,marte,'Astronomía')),[1]);
 assert.deepEqual(paginas(pistasDoNo([doc],p,p.nodes.find(n=>n.id===marte.parent),'Astronomía')),[1]);
});
test('los términos libres también priorizan sus ancestros antes de que se repita un nombre',()=>{
 const p=mapaLibre('Botánica');
 const detalle=makeNode(p,makeNode(p,makeNode(p,p.nodes[0],'Roble'),'Frutos'),'Tamaño');
 const doc={id:'a',title:'Botánica',pages:['Frutos. Tamaño del peral.','Frutos. Tamaño del roble.']};
 assert.equal(pistasDoNo([doc],p,detalle,'Botánica')[0].page,2);
});
test('una cabecera alejada del término solo sirve si la página identifica un único virus',()=>{
 const p=mapaLibre('Herpes'),detalle=makeNode(p,makeNode(p,p.nodes[0],'VHH-3'),'Latencia');
 const texto='Virus varicela zóster. VVZ. '+'Texto del apunte. '.repeat(50)+'Latencia y clínica.';
 const doc={id:'a',title:'Apunte',pages:[texto]};
 assert.match(pistasDoNo([doc],p,detalle,'Herpesvirus')[0].snippet,/Latencia/);
 const mixta={...doc,pages:['VHS-2. '+texto]};
 assert.deepEqual(pistasDoNo([mixta],p,detalle,'Herpesvirus'),[]);
});
