import {entradas,temaPersonaje,temaTitulo} from './mapa-curso-indice.js';
// Los nombres de las formas coinciden con los retratos del mapa. Las preguntas
// son de práctica. El recuento histórico corresponde a temas, no a preguntas.
const tripomastigota='trypanosoma-cruzi-tripomastigota';
const adulto='echinococcus-granulosus-adulto';
export const repasos={
 chagas:{
  tema:'chagas',titulo:'Chagas', especie:'Trypanosoma cruzi', portada:tripomastigota,
  imagenes:[tripomastigota,'trypanosoma-cruzi-amastigota','trypanosoma-cruzi-epimastigota','triatoma-infestans'],
  paginas:'15–16',
  fuentes:[
   ['Ciclo · CDC','https://www.cdc.gov/dpdx/trypanosomiasisamerican/index.html'],
   ['Diagnóstico · Argentina','https://www.argentina.gob.ar/node/430435'],
   ['Transmisión vertical · Argentina, 2025','https://www.argentina.gob.ar/sites/default/files/2025_algoritmo_chagas_1ernivelatencion_50x70-91225.pdf']
  ],
  escenas:[
   {nombre:'Vinchuca',titulo:'Las heces transmiten el parásito',texto:'El epimastigota se multiplica en el intestino de la vinchuca. En sus heces sale el tripomastigota metacíclico, que entra por piel lesionada o mucosas.',
    pregunta:'¿Qué forma infecta al humano y cómo llega a la piel?',respuesta:'La vinchuca deposita tripomastigotas metacíclicos en las heces cerca de la picadura. Entran por la lesión o por mucosas.'},
   {nombre:'Formas',titulo:'Una forma se divide y otra circula',texto:'En la célula del mamífero, el amastigota se multiplica. Luego se diferencia en tripomastigota, que pasa a la sangre e invade otras células.',
    pregunta:'¿Cuál de las dos formas humanas se multiplica y dónde?',respuesta:'El amastigota se divide dentro de las células. El tripomastigota circula en sangre sin dividirse y puede infectar a otra vinchuca.'},
   {nombre:'Fases',titulo:'La parasitemia cambia el diagnóstico',texto:'En la fase aguda hay más parásitos en sangre y se usan métodos directos. En la crónica, la parasitemia es baja e intermitente. Dos serologías diferentes reactivas confirman la infección.',
    pregunta:'¿Cómo confirmás cada fase? ¿Qué hacés si las serologías discrepan?',respuesta:'Aguda, búsqueda directa en sangre, por ejemplo con Strout. Crónica, dos serologías distintas, como ELISA y HAI. Si discrepan, se usa una tercera técnica.'},
   {nombre:'Congénito',titulo:'Un negativo inicial no alcanza',texto:'En el recién nacido expuesto se busca el parásito por micrométodo o su ADN por PCR validada. Si el resultado es negativo, se hacen dos pruebas serológicas desde los 10 meses.',
    pregunta:'¿Por qué no alcanza una IgG positiva al nacer? ¿Cómo seguís un directo negativo?',respuesta:'La IgG materna cruza la placenta. Si el estudio inicial es negativo, el algoritmo argentino indica serología por dos técnicas a partir de los 10 meses.'}
  ]
 },
 hidatidosis:{
  tema:'hidatidosis',titulo:'Hidatidosis', especie:'Echinococcus granulosus', portada:adulto,
  imagenes:[adulto,'echinococcus-granulosus-quiste-hidatidico'],
  paginas:'17',
  fuentes:[
   ['Ciclo · CDC','https://www.cdc.gov/dpdx/echinococcosis/index.html'],
   ['Diagnóstico · OMS','https://www.who.int/es/news-room/fact-sheets/detail/echinococcosis']
  ],
  escenas:[
   {nombre:'Perro',titulo:'El perro alberga al adulto',texto:'El perro es el hospedador definitivo. En su intestino delgado vive el adulto de pocos segmentos. Los huevos salen con las heces y contaminan el ambiente.',
    pregunta:'¿Qué estadio vive en el perro y qué forma elimina?',respuesta:'El adulto vive en el intestino delgado del perro. Los huevos que elimina con las heces ya son infectantes para los hospedadores intermediarios.'},
   {nombre:'Ingreso',titulo:'El humano ingiere huevos',texto:'La oveja es intermediaria y el humano es intermediario accidental. Tras ingerir el huevo, se libera la oncosfera de seis ganchos. Atraviesa el intestino y llega sobre todo al hígado o al pulmón.',
    pregunta:'¿Qué ingiere el humano y qué estructura atraviesa el intestino?',respuesta:'Ingiere huevos en agua, alimentos o manos contaminadas. La oncosfera atraviesa la pared intestinal y en los órganos se desarrolla el quiste hidatídico.'},
   {nombre:'Quiste',titulo:'El quiste fértil cierra el ciclo',texto:'La capa germinal forma cápsulas prolígeras con protoescólices. Cuando el perro come vísceras ovinas con quistes fértiles, los protoescólices dan origen a adultos.',
    pregunta:'¿Qué diferencia hay entre la forma que infecta al perro y la que infecta al humano?',respuesta:'El perro ingiere protoescólices dentro de quistes fértiles en las vísceras. El humano ingiere huevos y desarrolla la fase larvaria en los tejidos.'},
   {nombre:'Diagnóstico',titulo:'Buscá el quiste en el órgano',texto:'La ecografía es el estudio de elección para el quiste hepático. La serología puede apoyar el diagnóstico. Un resultado negativo por sí solo no lo descarta.',
    pregunta:'¿Por qué un examen de materia fecal humana no sirve para buscar los huevos?',respuesta:'El humano aloja la fase larvaria en tejidos y no elimina huevos. Ante sospecha de hidatidosis hepática se prioriza la ecografía, con serología de apoyo.'}
  ]
 }
};
export const esRepaso=tema=>entradas.has(tema);
export function temaDeFicha(p){
 if(p.libre===true)return;
 if(p.personaje)return temaPersonaje(p.personaje);
 const nombre=p.nodes?.[0]?.title||'';
 const coincidencia=temaTitulo(nombre);
 if(coincidencia)return coincidencia;
 if(/\b(chagas|(?:tr[yi]panosoma|t\.?)\s+cruzi)\b/i.test(nombre))return 'chagas';
 if(/\b(hidatidosis|(?:echinococcus|e\.?)\s+granulosus)\b/i.test(nombre))return 'hidatidosis';
}
