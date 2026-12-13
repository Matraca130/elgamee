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
    pregunta:'Se atribuye el contagio a la saliva de la vinchuca. Corregí la afirmación e indicá qué forma se multiplica en el vector y cuál ingresa al humano.',respuesta:'El epimastigota se divide en el intestino de la vinchuca. El tripomastigota metacíclico sale en las heces y puede entrar por la herida de la picadura o por una mucosa, como la conjuntiva.'},
   {nombre:'Formas',titulo:'Una forma se divide y otra circula',texto:'En la célula del mamífero, el amastigota se multiplica. Luego se diferencia en tripomastigota, que pasa a la sangre e invade otras células.',
    pregunta:'En sangre se observan formas flageladas y en miocardio, nidos intracelulares. Identificá ambas y explicá cuál permite que continúe el ciclo en el vector.',respuesta:'El amastigota se multiplica en los miocitos. Se diferencia en tripomastigota, que circula sin dividirse. La vinchuca ingiere este último al alimentarse y en su intestino aparecen epimastigotas.'},
   {nombre:'Fases',titulo:'La parasitemia cambia el diagnóstico',texto:'En la fase aguda hay más parásitos en sangre y se usan métodos directos. En la crónica, la parasitemia es baja e intermitente. Dos serologías diferentes reactivas confirman la infección.',
    pregunta:'Un paciente consulta semanas después de una exposición y otro, veinte años después. Compará el diagnóstico y resolvé una discordancia serológica en el segundo.',respuesta:'En la fase aguda la parasitemia alta favorece el examen directo en sangre, como Strout. En la crónica es baja e intermitente. Se usan dos serologías distintas, por ejemplo ELISA y HAI. Si discrepan, se recurre a una tercera técnica.'},
   {nombre:'Congénito',titulo:'Un negativo inicial no alcanza',texto:'En el recién nacido expuesto se busca el parásito por micrométodo o su ADN por PCR validada. Si el resultado es negativo, se hacen dos pruebas serológicas desde los 10 meses.',
    pregunta:'Una madre tiene Chagas confirmado. Su bebé está asintomático, con IgG positiva y micrométodo negativo al nacer. ¿Qué podés concluir y cómo completás el estudio en Argentina?',respuesta:'La IgG puede ser materna y un directo negativo inicial no excluye transmisión. El diagnóstico temprano busca el parásito o su ADN por PCR validada. Si es negativo, se indican dos técnicas serológicas a partir de los 10 meses.'}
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
    pregunta:'En un campo con ovejas y perros se detecta un caso humano. Asigná a cada hospedador su papel y explicá cuál contamina el ambiente y con qué estadio.',respuesta:'El perro es definitivo. El adulto intestinal libera huevos que salen con las heces. La oveja es intermediaria habitual y el humano, intermediario accidental. Ambos albergan hidátides en tejidos.'},
   {nombre:'Ingreso',titulo:'El humano ingiere huevos',texto:'La oveja es intermediaria y el humano es intermediario accidental. Tras ingerir el huevo, se libera la oncosfera de seis ganchos. Atraviesa el intestino y llega sobre todo al hígado o al pulmón.',
    pregunta:'Una persona con un quiste hepático nunca comió achuras. Explicá la exposición que importa y el recorrido de la forma que llega al hígado.',respuesta:'La persona ingiere huevos procedentes de heces de cánidos, por ejemplo en agua o verduras contaminadas. En el intestino se libera la oncosfera de seis ganchos. Atraviesa la pared, llega por vía portal al hígado y forma la hidátide.'},
   {nombre:'Quiste',titulo:'El quiste fértil cierra el ciclo',texto:'La capa germinal forma cápsulas prolígeras con protoescólices. Cuando el perro come vísceras ovinas con quistes fértiles, los protoescólices dan origen a adultos.',
    pregunta:'Dos ovejas tienen hidátides, pero solo una contiene protoescólices viables. ¿Qué estructura los origina y por qué importa para el retorno al perro?',respuesta:'La capa germinal da origen a cápsulas prolígeras donde se forman los protoescólices. Solo el quiste fértil con protoescólices viables puede originar adultos intestinales en el perro que ingiere esa víscera.'},
   {nombre:'Diagnóstico',titulo:'Buscá el quiste en el órgano',texto:'La ecografía es el estudio de elección para el quiste hepático. La serología puede apoyar el diagnóstico. Un resultado negativo por sí solo no lo descarta.',
    pregunta:'La ecografía hepática muestra un quiste con vesículas hijas. La serología y el coproparasitológico son negativos. Explicá el valor de cada dato.',respuesta:'La imagen orienta a hidatidosis y permite caracterizar el quiste. La sensibilidad serológica varía y un negativo no la excluye. El humano alberga la fase larvaria, de modo que no se esperan huevos en sus heces.'}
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
