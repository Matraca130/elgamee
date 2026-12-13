// Las escenas usan proporciones esquemáticas. El tiempo t controla el gesto
// seleccionado. Las demás formas quedan visibles para poder compararlas.
const menta='#79edd0',oro='#ffca72',azul='#8cbeff',coral='#ff8993',blanco='#edf7ff',tinta='#101e34';
const dpdx=(...ids)=>ids.map(id=>'https://www.cdc.gov/dpdx/'+id+'/index.html');
const guia='GP Cursada, pp. 247–266';
const serie=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('');
const suave=(t,a=0,b=1)=>{const p=Math.min(1,Math.max(0,(t-a)/(b-a)));return p*p*(3-2*p)};
const mover=(x,y,arte,s=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${arte}</g>`;
const trazo=(d,c,w=3,f='none')=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const disco=(x,y,r,f,c='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
const letra=(x,y,v,c=blanco,z=18)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="600" font-size="${z}">${v}</text>`;
const caja=(x,y,w,h,f,c='none',r=16)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="2"/>`;
const zona=(i,k,x,y,w,h,contenido,color)=>`<g data-passo="${k}">`+
 caja(x,y,w,h,i===k?'#1c364d':'#152a43',i===k?color:'#29435d')+contenido+'</g>';
const flecha=(x,y,w,t,c)=>mover(x,y,trazo('M0 0h'+w+'m-7 -6l7 6-7 6',c,2.5)+disco(w*t,0,4.5,blanco));

function oncosfera(){
 return disco(0,0,21,'#f29b53',oro,2)+disco(0,0,17,'#ffe3ac')+
  serie(3,j=>mover(0,0,trazo('M-2 -4Q-9 -14 -3 -13M2 -4Q9 -14 3 -13','#793a32',2.1),1,j*120));
}
function huevo(vacio=false){
 return disco(0,0,32,'#ae6247',oro,2)+
  serie(28,j=>mover(0,0,trazo('M0 -29V-24',oro,3),1,j*360/28))+(vacio?'':oncosfera());
}
function cisticerco(){
 return disco(0,0,31,'#246d79',menta,3)+disco(0,0,25,'#3f97a1')+
  trazo('M-22 -19Q-15 -25 -5 -26',blanco,3)+
  trazo('M30 -4C3 -5 14 16 -6 7',menta,11)+disco(-7,5,10,oro)+
  disco(-10,3,2.6,'#915234')+disco(-4,7,2.6,'#915234');
}
function adulto(t){
 const n=9;
 return serie(n,j=>{
  const v=suave(t,0.065*j,.42+.06*j);
  const x=-40+j*10.9, y=12*Math.sin(j*.76)-3;
  return mover(x,y,caja(-6,-7-j*.5,12,14+j,'#ffe2a8','#b46e47',3),v,33*Math.cos(j*.76));
 })+disco(-49,-12,14,oro,'#ae663c')+
 serie(4,j=>disco(-49+(j%2?5:-5),-12+(j<2?-5:5),3,'#ab643b'));
}
function taenia(i,t){
 // Las dos vías se pueden contrastar, incluso cuando sólo una está en movimiento.
 const fila=(k,y,origen,lugar,resultado,forma,final,c)=>{
  const p=(i===k||i===2)?suave(t,k*.12,.8+k*.12):1;
  return zona(i,k,10,y,460,84,
   mover(60,y+39,forma,.84)+letra(148,y+36,origen,c,17)+letra(148,y+59,lugar,blanco,16)+
   flecha(213,y+42,63,p,c)+mover(321,y+39,final(p),.43+.14*p)+
   letra(407,y+48,resultado,blanco,16),c);
 };
 const a=suave(t);
 return fila(0,7,'Cisticerco','en cerdo','Intestino',cisticerco(),adulto,menta)+
 fila(1,100,'Huevo','vía fecal-oral','Tejidos',huevo(),p=>mover(0,0,cisticerco(),.1+1.1*p),oro)+
 zona(i,2,10,193,460,37,
  letra(240,218,'Adulto intestinal   /   larva en tejidos',i===2?menta:blanco,17)+
  (i===2?trazo('M79 223h'+(322*a),menta,2):''),menta);
}

function hidatide(p){
 const hija=(x,y,r)=>disco(x,y,r,'#2c6090',azul,2)+disco(x-3,y-4,2.7,blanco);
 return disco(0,0,50,'#44728d',blanco,3)+disco(0,0,44,'#1a344d',menta,4)+
  hija(14,-18,15*suave(p,0,.6)+2)+hija(11,17,12*suave(p,.35,1)+3)+
  trazo('M-43 -6Q-34 -6 -29 -1',menta,4)+disco(-21,2,14,'#246c7e',menta,2)+
  serie(4,j=>mover(-21,2,disco(0,-8,3.6,oro),suave(p,.1+j*.11,.52+j*.12),90*j));
}
function pared(){
 return serie(5,j=>mover(0,j*20-40,
  caja(-10,-10,20,20,'#a74e69',coral,7)+disco(0,0,4,'#562d56')));
}
function filaTres(i,items){
 return items.map(([nombre,arte,pie,c],k)=>{
  const x=7+157*k;
  return zona(i,k,x,8,151,220,letra(x+75.5,39,nombre,c,17)+
   mover(x+75.5,114,arte)+letra(x+75.5,204,pie,blanco,16),c);
 }).join('');
}
function equinococo(i,t){
 const p=k=>i===k?suave(t):1;
 const a=p(0),b=p(1);
 return filaTres(i,[
  ['Huevo',mover(-22,0,huevo(true),1.12)+mover(-22+66*a,-25*Math.sin(a*Math.PI),oncosfera(),1.07-.22*a),'Seis ganchos',oro],
  ['Oncosfera',pared()+mover(-44+88*b,13*Math.cos(b*Math.PI),oncosfera(),.85,-55+110*b),'Pared intestinal',coral],
  ['Hidátide',hidatide(p(2)),'Quiste fértil',menta]
 ]);
}

function fibra(){
 return serie(3,j=>mover(0,(j-1)*33,caja(-57,-15,114,30,'#853c58','#e77b88',12)+
  serie(10,k=>trazo('M'+(-45+10*k)+' -9v18','#c45f79',3))));
}
function espiral(p){
 const d=serie(60,k=>{
  const v=k/59,ang=13.4*v*p,r=3+v*26;
  return (k?'L':'M')+((r*Math.cos(ang))*p+(v-.5)*59*(1-p)).toFixed(1)+' '+(r*Math.sin(ang)*p+8*Math.sin(v*6.3)*(1-p)).toFixed(1);
 });
 return trazo(d,tinta,9)+trazo(d,oro,6)+trazo(d,'#fff3c7',1.4);
}
function triquina(i,t){
 const p=k=>i===k?suave(t):1;
 const a=p(0),b=p(1),c=p(2);
 const adultos=trazo('M-36 -27C-14 -48 0 4 35 -19S34 4 33 7',oro,6)+
 trazo('M-41 22Q-16 1 9 26T41 30',menta,5);
 return filaTres(i,[
  ['Carne',fibra()+disco(0,0,36,'#612f49',coral,3)+mover(0,0,espiral(1),.93,-54+54*a),'Enquistada',oro],
  ['Intestino',trazo('M-55 39V-38Q-55 -54 -38 -54H38Q55 -54 55 -38V39',coral,13)+
   mover(0,0,adultos,.64+b*.36)+serie(3,j=>mover(34-14*j,6+(42-j*5)*suave(b,.4+j*.1,1),
   trazo('M-6 0q4 -6 8 0t8 0',oro,3),suave(b,.3,.65))),'Adultos',menta],
  ['Músculo',fibra()+disco(0,0,38,'#632a46',coral,3)+mover(-18*(1-c),0,espiral(c),.76+.24*c),'Larva en espiral',coral]
 ]);
}

function grupos(i,t){
 const a=i===0?suave(t):1,b=i===1?suave(t):1,c=i===2?suave(t):1;
 const hoja=trazo('M0 -48L8 -34C61 -17 18 39 0 49C-25 23 -49 -15 -8 -34Z',menta,3,'#287876')+
  trazo('M0 -27V30M0 -16L-17 -11M0 -7L17 -2M0 3L-11 11M0 14L10 22',menta,3)+
  disco(0,-35,4,oro)+disco(0,-17,6,oro);
 const pareja=trazo('M-12 -47C-51 -5 40 12 8 46',coral,17)+
  trazo('M-10 -47C-38 -6 37 15 8 46','#913b5d',7)+
  trazo('M-6 -52C-35 -7 36 13 13 54',oro,5);
 return filaTres(i,[
  ['Cestodos',mover(0,0,adulto(a),.99,64),'Proglótides',oro],
  ['Fasciola',mover(0,0,hoja,.8+.2*b,-35*(1-b)),'Forma de hoja',menta],
  ['Schistosoma',mover(-9,0,pareja)+mover(38+6*Math.sin(c*Math.PI*2),-36+72*c,trazo('M-5 4Q0 -2 0 -12M-7 -19L0 -12L7 -19',azul,3)+disco(-5,4,5,azul),.9,-30),'Macho y hembra',coral]
 ]);
}

export default [
 {
  id:'taenia',titulo:'Taenia solium · dos vías',tipos:[],termos:['taenia','tenia','taenia solium','teniasis','teníase','cisticercosis','cisticercose','cisticerco','neurocisticercosis','proglótide','escólex'],
  fichas:['taenia-solium-adulto'],prova:['cestodos','heteroxenos'],fonte:guia,urls:dpdx('taeniasis','cysticercosis'),
  passos:[
   {nome:'Carne porcina',texto:'En la teniasis, el cisticerco del cerdo da origen a la tenia adulta. El escólex se fija al intestino delgado humano.',
    pergunta:'Un paciente elimina proglótides de T. solium y otro desarrolla quistes cerebrales. ¿Qué forma ingirió el primero para albergar al adulto intestinal?',opcoes:['Huevo','Cisticerco','Oncosfera libre'],correta:1,
    porque:'La carne porcina puede contener cisticercos. En el intestino humano se evagina el escólex y se desarrolla la tenia adulta.'},
   {nome:'Vía fecal-oral',texto:'Al ingerir huevos de T. solium, la oncosfera atraviesa la pared intestinal. Los cisticercos se forman en tejidos, incluso en el sistema nervioso.',
    pergunta:'Una persona con convulsiones y lesiones compatibles con neurocisticercosis nunca comió cerdo. ¿Qué material de un portador intestinal podría explicar el cuadro?',opcoes:['Cisticercos de T. solium','Huevos de T. saginata','Huevos de T. solium'],correta:2,
    porque:'El portador de la tenia adulta elimina huevos con las heces. Otra persona puede ingerirlos y desarrollar la forma larvaria.'},
   {nome:'Comparar',texto:'La forma que ingresa cambia el papel del humano en el ciclo. Compará las dos filas y seguí el destino de cada una.',
    pergunta:'Si una misma persona aloja una tenia adulta y cisticercos musculares de T. solium, ¿qué papeles cumple por cada hallazgo, en ese orden?',opcoes:['Definitivo e intermediario accidental','Intermediario y definitivo','Definitivo en ambos casos'],correta:0,
    porque:'En la teniasis aloja al adulto intestinal. En la cisticercosis aloja larvas en tejidos y ocupa el papel que suele cumplir el cerdo.'}
  ],desenho:taenia
 },
 {
  id:'hidatide',titulo:'Echinococcus · dentro del quiste',tipos:['oncosfera','huevoTaenido','hidatide'],
  termos:['echinococcus','echinococcus granulosus','hidatidosis','hidatidose','hidátide','quiste hidatídico','cisto hidático','oncosfera','hexacanto','protoescólex','protoescólices','capa germinal','cápsula prolígera'],
  fichas:['echinococcus-granulosus-adulto'],prova:['cestodos','heteroxenos'],fonte:guia,urls:dpdx('echinococcosis'),
  passos:[
   {nome:'Cubierta',texto:'El huevo de Echinococcus granulosus contiene un embrión con tres pares de ganchos, la oncosfera. El perro elimina huevos en las heces.',
    pergunta:'Un perro elimina huevos de Echinococcus. ¿Qué estructura está dentro del huevo y qué rasgo justifica llamarla hexacanta?',opcoes:['Oncosfera con tres pares de ganchos','Protoescólex con tres pares de ventosas','Oncosfera con tres pares de ventosas'],correta:0,
    porque:'La oncosfera lleva tres pares de ganchos. Se libera del huevo en el intestino del hospedador intermediario.'},
   {nome:'Migración',texto:'El humano puede ingerir huevos y actuar como intermediario accidental. La oncosfera cruza la pared y llega sobre todo al hígado o al pulmón.',
    pergunta:'En una persona con un quiste hidatídico hepático, ¿qué estadio explica el paso previo desde la luz intestinal hacia la circulación?',opcoes:['Protoescólex','Oncosfera','Quiste hijo'],correta:1,
    porque:'La oncosfera sale del huevo y migra por la circulación. El quiste se desarrolla más tarde en el órgano.'},
   {nome:'Fertilidad',texto:'La capa germinal de la hidátide origina cápsulas prolígeras. Dentro de ellas se forman los protoescólices, dibujados en dorado.',
    pergunta:'Dos perros ingieren vísceras con hidátides, una fértil y otra estéril. ¿Qué elemento explica la capacidad de la primera de originar adultos?',opcoes:['Huevo embrionado','Oncosfera','Protoescólex'],correta:2,
    porque:'El perro ingiere protoescólices dentro de las vísceras parasitadas. En su intestino se desarrollan los adultos.'}
  ],desenho:equinococo
 },
 {
  id:'trichinella',titulo:'Trichinella · dos hábitats',tipos:['larva'],
  termos:['triquinosis','triquinelosis','triquinose','trichinella','trichinella spiralis','triquina','autoxeno','célula nodriza','larva muscular'],
  fichas:['trichinella-spiralis'],prova:['eosinofilia'],fonte:guia,urls:dpdx('trichinellosis'),
  passos:[
   {nome:'Entrada',texto:'Trichinella spiralis es un nematodo. Al consumir carne cruda o poco cocida con larvas enquistadas, la digestión libera esas larvas.',
    pergunta:'Dos personas comieron cerdo. Una elimina proglótides y la otra desarrolla edema palpebral y mialgias. ¿Qué forma explica el segundo cuadro por triquinosis?',opcoes:['Cisticerco de T. solium','Huevo embrionado de un nematodo','Larva muscular de Trichinella spiralis'],correta:2,
    porque:'La larva muscular ingerida origina adultos intestinales de Trichinella. El cisticerco origina la tenia adulta que desprende proglótides.'},
   {nome:'Fase intestinal',texto:'Las larvas maduran en el intestino delgado. Las hembras adultas liberan larvas recién nacidas que migran hacia el músculo estriado.',
    pergunta:'Tras un brote de triquinosis, se buscan huevos en heces para explicar la fase muscular. ¿Qué producto de la hembra intestinal vuelve inadecuada esa búsqueda?',opcoes:['Larvas que migran a músculo estriado','Huevos que embrionan fuera del hospedador','Larvas que maduran en el ambiente'],correta:0,
    porque:'La hembra es larvípara. Las larvas recién nacidas se diseminan hacia los músculos del mismo hospedador.'},
   {nome:'Fase muscular',texto:'La larva se enrolla en la fibra muscular. La migración puede acompañarse de mialgias, edema periorbitario y eosinofilia.',
    pergunta:'¿Por qué en la triquinosis un mismo individuo cumple dos funciones y aun así hace falta otro para continuar el ciclo?',opcoes:['Los adultos migran del intestino al músculo y vuelven al intestino','Aloja adultos y larvas musculares que otro hospedador debe ingerir','Libera huevos y se reinfecta al ingerirlos'],correta:1,
    porque:'El hospedador alberga la fase adulta intestinal y la larvaria muscular. La transmisión continúa por carnivorismo.'}
  ],desenho:triquina
 },
 {
  id:'platelmintos',titulo:'Cestodos y trematodos',tipos:[],termos:['platelmintos','cestodos','cestódeos','trematodos','trematódeos','fasciola','schistosoma','hymenolepis','dipylidium','diphyllobothrium','taenia saginata'],
  fichas:[],prova:['cestodos','trematodos'],fonte:'Parciales, p. 1 n.º 3 y p. 2 n.º 52 · Banco de preguntas, pp. 6, 13 y 14',
  urls:dpdx('taeniasis','hymenolepiasis','dipylidium','fascioliasis','schistosomiasis'),
  passos:[
   {nome:'Cuatro géneros',texto:'Para nombrar cuatro géneros de cestodos, usá Taenia, Echinococcus, Hymenolepis y Dipylidium. Diphyllobothrium es otra opción de la guía.',
    pergunta:'Para citar cuatro géneros de cestodos anotaste T. solium, T. saginata, Echinococcus granulosus e Hymenolepis nana. ¿Qué cambio resuelve el error?',opcoes:['Sustituir Echinococcus por Dipylidium','Sustituir T. saginata por Dipylidium','Sustituir T. solium por Schistosoma'],correta:1,
    porque:'Las dos tenias cuentan como un género. Dipylidium sí agrega otro cestodo. Schistosoma pertenece a los trematodos.'},
   {nome:'Fasciola',texto:'Fasciola hepatica es un trematodo con forma de hoja. La persona puede ingerir metacercarias adheridas a plantas acuáticas.',
    pergunta:'Un parásito se adquiere por plantas acuáticas y el otro por penetración cutánea en agua dulce. ¿Qué dos géneros de trematodos corresponden en ese orden?',opcoes:['Fasciola y Dipylidium','Schistosoma y Fasciola','Fasciola y Schistosoma'],correta:2,
    porque:'Fasciola ingresa como metacercaria y Schistosoma como cercaria. Dipylidium es un cestodo.'},
   {nome:'Schistosoma',texto:'Schistosoma tiene machos y hembras separados. Las cercarias de cola bifurcada penetran la piel en contacto con agua dulce contaminada.',
    pergunta:'Un estudiante intercambió las formas infectantes de dos trematodos. ¿Qué asociación entre forma, entrada y género corrige su esquema?',opcoes:['Cercaria por piel en Schistosoma y metacercaria oral en Fasciola','Cercaria por piel en Fasciola y metacercaria oral en Schistosoma','Metacercaria por piel en Schistosoma y cercaria oral en Fasciola'],correta:0,
    porque:'La cercaria de Schistosoma penetra la piel. En Fasciola la infección humana suele ocurrir al ingerir metacercarias.'}
  ],desenho:grupos
 }
];
