// Esquemas de estudio sin escala. Solo el paso y el progreso deciden la pose.
const menta='#79edd0',oro='#ffca72',azul='#8cbeff',coral='#ff8993',blanco='#f3f8ff',fondo='#101e34';
const avanzar=(t,a=0,b=1)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
const linea=(d,c,w=3,extra='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const figura=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const oval=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
const punto=(x,y,r,c)=>oval(x,y,r,r,c);
const txt=(x,y,s,c=blanco,tam=17)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${tam}" fill="${c}" font-weight="600">${s}</text>`;
const en=(x,y,dibujo,r=0,k=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${dibujo}</g>`;
const zona=(n,x,y,w,h,activa,dibujo)=>`<g data-passo="${n}"><rect x="${x}" y="${y}" rx="14" width="${w}" height="${h}" fill="${activa?'#193848':'#162b45'}" stroke="${activa?menta:'#33516b'}" stroke-width="${activa?2:1}"/>${dibujo}</g>`;
const veces=(n,f)=>Array.from({length:n},(_,k)=>f(k)).join('');
const trazo=(d,c,w,u)=>linea(d,c,w,`pathLength="100" stroke-dasharray="100 110" stroke-dashoffset="${100*(1-u)}"`);

// Una misma curva permite distinguir el descenso de la fiebre de una eventual fuga.
function capilar(i,t){
 const u=avanzar(t),fuga=i===2?u:i===3?1-u:0;
 const tramos=['M26 64Q54 24 82 25L133 25','M133 25C176 25 188 62 236 62','M236 62H340','M340 62H454'];
 const curva=tramos.map((d,n)=>zona(n,10+n*116,8,112,84,i===n,
  txt(66+n*116,84,['Fiebre','Descenso','Posible fuga','Retorno'][n],n===i?menta:blanco,16))).join('')+
  '<g pointer-events="none">'+tramos.map((d,n)=>linea(d,'#49596a',4)+trazo(d,n<2?coral:azul,4,n<i?1:n===i?u:0)).join('')+'</g>';
 const vaso=figura('M12 112H468V185H12Z','#613244')+
  veces(7,k=>{const x=13+k*65;return linea(`M${x+4} 113h${57-fuga*8}M${x+4} 184h57`,coral,7)})+
  veces(8,k=>en(36+52*k+28*u,146+12*Math.sin(k*2+u),oval(0,0,19,11,'#f56171')+oval(0,0,10,5,'#af394e')+linea('M-12 -5Q-6 -9 3 -8','#ffb8ad',2),k%2?16:-19))+
  '<g data-plasma="movil">'+veces(6,k=>punto(74+65*k,127-26*avanzar(fuga,k*.065,.67+k*.06),3.8,azul))+'</g>'+
  veces(6,k=>punto(24+74*k+28*u,171,3,azul));
 return curva+vaso+punto(75,211,5,azul)+txt(119,217,'Plasma',azul)+oval(280,211,10,6,coral)+txt(353,217,'Eritrocitos',coral);
}

const dengue={
 id:'dengue',titulo:'Dengue y fuga de plasma',tipos:['sangue'],
 termos:['dengue','DENV','DENV-1','DENV-2','DENV-3','DENV-4','hemoconcentración','extravasación plasmática','fuga de plasma','extravasamento plasmático','defervescencia'],
 fichas:['dengue-1'],prova:['flavivirus'],fonte:'GP Cursada, pp. 212–225 · CDC, fases del dengue',
 urls:['https://www.cdc.gov/dengue/es/hcp/clinical-signs/caracteristicas-clinicas-del-dengue.html','https://www.who.int/es/news-room/questions-and-answers/item/dengue-and-severe-dengue'],
 desenho:capilar,passos:[
  {nome:'Fase febril',texto:'La fiebre suele durar entre dos y siete días. El dolor detrás de los ojos y las mialgias pueden acompañarla.',pergunta:'¿Qué dato suele acompañar a las mialgias en la fase febril?',opcoes:['Reabsorción de plasma','Dolor retroocular','Descenso sostenido de la temperatura'],correta:1,porque:'La fiebre puede acompañarse de cefalea, dolor retroocular y dolores musculares.'},
  {nome:'Baja la fiebre',texto:'Al bajar la fiebre puede comenzar la fase crítica, que suele durar de 24 a 48 horas. La mayoría de las personas mejora.',pergunta:'¿Qué significa que haya bajado la fiebre?',opcoes:['Puede empezar la fase crítica','Descarta una complicación','Confirma dengue grave'],correta:0,porque:'El descenso de la fiebre puede coincidir con un aumento de la permeabilidad vascular en algunos pacientes.'},
  {nome:'Fuga posible',texto:'En algunos casos aumenta la permeabilidad vascular. El plasma sale del vaso y el hematocrito puede subir.',pergunta:'Si sale plasma y quedan los eritrocitos, ¿qué cambio se espera?',opcoes:['Menor hematocrito','Más eritrocitos por producción inmediata','Hemoconcentración'],correta:2,porque:'Los glóbulos rojos ocupan una fracción mayor del volumen sanguíneo cuando disminuye el plasma.'},
  {nome:'Recuperación',texto:'Al normalizarse la permeabilidad, se reabsorbe el líquido extravasado. El hematocrito tiende a estabilizarse o bajar.',pergunta:'¿Qué explica la caída del hematocrito al reabsorberse el líquido?',opcoes:['Nueva pérdida de plasma','Dilución de la sangre','Desaparición de los eritrocitos'],correta:1,porque:'El retorno de líquido aumenta el volumen de plasma y reduce la proporción que ocupan los eritrocitos.'}
 ]
};

function aedes(i,t){
 const u=avanzar(t,0,.72),ala=Math.sin(34*t)*(1-u)*15;
 const patas=veces(3,k=>{
  const d=`M${-11+9*k} 5l${-25+24*k} ${13+k*7}l${-13+15*k} ${27-6*k}`;
  return en(2,0,linea(d,'#7890b0',2.6),-15,.87)+linea(d,'#7785a2',3.5)+linea(d,blanco,3.5,'stroke-dasharray="5 8"');
 });
 const alaD=figura('M0 0Q18 -47 63 -40Q78 -20 0 0','#a9def6')+linea('M3 -3L53 -33M23 -15L30 -32','#5a9ec2',2);
 const mosquito=patas+en(-9,-1,alaD,-13+ala)+en(-9,-1,alaD,12+ala)+
  linea('M-24 1L-70 24M-28 -2L-48 -13','#d6dff4',3)+
  figura('M-7 -6Q35 -4 60 24Q29 34 -8 11Z','#8796b5')+linea('M9 -1L4 17M22 4L17 21M36 11L31 24M50 17L46 25',blanco,4)+
  oval(-6,1,16,13,'#485476')+linea('M-15 -6Q-6 3 2 -6',blanco,3)+punto(-24,-1,10,'#8e9dbb')+punto(-27,-3,5,fondo)+punto(-28,-5,2,blanco);
 const ys=[42,118,194],cols=[coral,azul,oro];
 const ramas=ys.map((y,n)=>{
  const d=`M171 118C199 118 192 ${y} 224 ${y}`;
  const icono=n===0?veces(4,k=>punto(249+19*(k%2),y-10+20*Math.floor(k/2),8,cols[n])):
   n===1?linea(`M234 ${y+10}q10 -40 22 -13t20 -7`,azul,6):
    en(259,y,figura('M-22 13Q-24 -21 3 -12L23 -9Q26 0 8 4L-14 16Q-22 20 -22 13',oro));
  return linea(d,'#46607e',3)+(i===n?trazo(d,cols[n],4,avanzar(t,.5,.92)):'')+
   zona(n,225,y-32,245,64,i===n,icono+txt(367,y-3,['Dengue','Zika','Fiebre amarilla'][n],cols[n],19)+
    txt(367,y+19,['4 serotipos','Riesgo congénito','Ciclo urbano'][n],blanco,16));
 }).join('');
 return ramas+en(93+9*u,105-21*(1-u),mosquito,6*(1-u),1.1)+txt(101,188,'Aedes aegypti',menta);
}
const flavivirus={
 id:'flavivirus',titulo:'Tres flavivirus y su vector',tipos:['mosquito'],
 termos:['flavivirus','ortoflavivirus','arbovirus','arbovirosis','aedes','aedes aegypti','zika','fiebre amarilla','febre amarela','ZIKV','YFV'],
 fichas:['aedes-aegypti','zika','fiebre-amarilla','dengue-1'],prova:['flavivirus'],fonte:'GP Cursada, p. 212 · 2.º parcial 2025, p. 9, n.º 79',
 urls:['https://www.paho.org/es/temas/fiebre-amarilla/fiebre-amarilla-preguntas-frecuentes','https://www.who.int/es/news-room/fact-sheets/detail/zika-virus','https://www.who.int/es/news-room/questions-and-answers/item/what-is-dengue-and-how-is-it-treated'],
 desenho:aedes,passos:[
  {nome:'Dengue',texto:'Aedes aegypti puede transmitir dengue, Zika y fiebre amarilla urbana. En esta consigna los cuatro serotipos del dengue cuentan como un ejemplo.',pergunta:'¿Qué terna sirve para nombrar tres flavivirus distintos en el parcial?',opcoes:['DENV-1, DENV-2 y DENV-3','Dengue, Zika y chikunguña','Dengue, Zika y fiebre amarilla'],correta:2,porque:'Los serotipos del dengue se cuentan juntos. Chikunguña comparte vector, pero pertenece al grupo de los alfavirus.'},
  {nome:'Zika',texto:'El virus del Zika también puede transmitirse por vía sexual y durante la gestación. La infección congénita puede afectar el desarrollo cerebral.',pergunta:'¿Qué virus se vincula con microcefalia congénita y también puede transmitirse por vía sexual?',opcoes:['ZIKV','YFV','DENV-4'],correta:0,porque:'ZIKV identifica al virus del Zika. La microcefalia es una posible manifestación de la infección congénita.'},
  {nome:'Fiebre amarilla',texto:'En el ciclo urbano interviene Aedes aegypti. En el ciclo selvático americano participan mosquitos Haemagogus y Sabethes.',pergunta:'¿Qué par corresponde al ciclo selvático americano de la fiebre amarilla?',opcoes:['Triatoma y Rhodnius','Haemagogus y Sabethes','Ixodidae y Argasidae'],correta:1,porque:'En la selva americana, mosquitos de estos dos géneros transmiten el virus entre primates y pueden infectar al humano.'}
 ]
};

function andes(i,t){
 const u=avanzar(t),a=i===0?u:1,b=i===1?u:1;
 const roedor=linea(`M0 7Q-32 37 -65 ${7-13*a}Q-90 ${-21-13*a} -82 ${-3+10*a}`,'#efa895',4)+
  oval(6,9,33,21,'#a66c57')+figura('M13 18Q18 -23 44 -5L59 13Q42 26 13 18','#d69372')+
  oval(18,-6,10,12,'#ebba99')+punto(18,-6,6,'#c07a6f')+punto(41,5,4,fondo)+punto(59,13,3,coral)+
  linea('M4 26H14M29 23H39','#f6cfa6',5);
 const pulmon=figura('M-6 -19C-22 -40 -47 -2 -44 24Q-45 40 -13 24Q-1 20 -6 -19',coral)+
  linea('M0 -17L-18 -3L-31 12M-18 -3L-23 -13M-18 -3L-15 11','#ffe0d6',3);
 return zona(0,9,10,195,140,i===0,en(104+11*a,64,roedor)+txt(106,132,'Roedor silvestre',oro))+
  zona(1,277,10,194,140,i===1,en(375,72,pulmon+'<g transform="scale(-1 1)">'+pulmon+'</g>'+linea('M0 -38V-15',blanco,7),0,.92+.08*b)+
   txt(374,132,'Pulmón',coral))+
  linea('M182 69Q230 15 319 58','#526f8c',2,'stroke-dasharray="3 7"')+
  veces(6,k=>{const v=avanzar(b,0,.75+.05*k);return punto(184+v*(94+7*k),69-(12+k*5)*v-22*Math.sin(Math.PI*v),3.6,azul)})+
  txt(240,102,'Aire',azul)+
  zona(2,9,160,462,68,i===2,txt(240,182,'Nombres de la guía',menta,16)+['Andes Sur','Orán','Central Plata'].map((s,n)=>txt(86+n*151,213+(i===2?8*(1-avanzar(t,n*.23,n*.23+.5)):0),s)).join(''));
}

const hanta={
 id:'hanta',titulo:'Hantavirus en Argentina',tipos:[],
 termos:['hanta','hantavirus','orthohantavirus','ortohantavirus','virus Andes','Oligoryzomys','colilargo','Andes Sur','Orán','Central Plata'],
 fichas:['virus-andes'],prova:['hanta'],fonte:'GP Cursada, p. 221 · 2.º parcial 2025, p. 4, n.º 32',
 urls:['https://www.who.int/es/news-room/fact-sheets/detail/hantavirus','https://www.argentina.gob.ar/sites/default/files/2024/05/circular_vigilancia-hantavirus-16052025.pdf'],
 desenho:andes,passos:[
  {nome:'Reservorio',texto:'En el sur de Argentina, el ratón colilargo Oligoryzomys longicaudatus es el principal reservorio del virus Andes.',pergunta:'¿Qué animal se asocia al virus Andes en la Patagonia?',opcoes:['Aedes aegypti','Oligoryzomys longicaudatus','Triatoma infestans'],correta:1,porque:'El colilargo es un roedor silvestre. Los insectos de las otras opciones representan otros ciclos.'},
  {nome:'Vía de entrada',texto:'La vía típica es la inhalación de partículas de excretas de roedores. El virus Andes también puede pasar entre contactos estrechos.',pergunta:'¿Qué particularidad epidemiológica tiene el virus Andes?',opcoes:['Requiere un mosquito','Solo se transmite por picaduras','Puede pasar entre contactos estrechos'],correta:2,porque:'La transmisión interpersonal es poco frecuente y se ha documentado para el virus Andes.'},
  {nome:'Tres nombres',texto:'Para la consigna de la p. 221, recordá Andes Sur, Orán y Central Plata. Son los nombres de la guía y la clasificación puede variar entre fuentes.',pergunta:'Además de Orán y Andes Sur, ¿qué nombre completa la terna de la guía?',opcoes:['Central Plata','Aedes aegypti','Oligoryzomys'],correta:0,porque:'La GP Cursada incluye Central Plata. Aedes y Oligoryzomys son géneros de animales.'}
 ]
};

function acaro(x,y,c,garrapata,duro,k){
 const patas=veces(4,n=>linea(`M8 ${n*9-13}l${8+4*k} ${n*7-12}l8 ${n*3-4}`,c,4));
 return en(x,y,patas+'<g transform="scale(-1 1)">'+patas+'</g>'+
  (duro?linea('M0 -18V-29',oro,8):'')+
  oval(0,0,garrapata?18:20,garrapata?24:19,c)+
  (duro?figura('M-14 -14Q0 -27 14 -14Q13 1 0 3Q-13 1 -14 -14','#485877'):
   veces(6,n=>punto(n%2?6:-6,Math.floor(n/2)*9-9,2.5,'#81574e'))),0,.85);
}
function piojo(x,y,ancho,k){
 const patas=veces(3,n=>linea(`M7 ${n*9-12}l${8+3*k} -6l6 10l-4 1`,ancho?menta:oro,ancho&&n>0?5:3));
 return en(x,y,patas+'<g transform="scale(-1 1)">'+patas+'</g>'+
  oval(0,5,ancho?16:10,ancho?13:20,ancho?menta:oro)+punto(0,-14,8,ancho?menta:oro)+
  linea('M-6 2H6M-6 9H6M-4 -18L-11 -24M4 -18L11 -24','#98714d',2),0,.92);
}
function ectosArte(i,t){
 const u=avanzar(t),marcha=.7*Math.sin(u*Math.PI*5)+u,salto=Math.sin(u*Math.PI);
 const pulga=oval(0,0,22,13,'#d29b67')+punto(-19,4,10,oro)+punto(-23,3,2.6,fondo)+linea('M-12 8L-17 18H-26M0 11L-4 18L-9 22M7 6L29 3L13 21L32 24',oro,4)+linea('M-5 -10L0 7M4 -10L10 6M12 -9L18 2','#81574e',2);
 return zona(0,8,7,228,106,i===0,linea('M25 44Q65 15 105 43T187 38','#845b4e',16)+
  acaro(i===0?40+141*u:181,38,oro,false,false,i===0?marcha:0)+txt(122,94,'Sarcoptes scabiei'))+
  zona(1,244,7,228,106,i===1,piojo(303,42,false,i===1?marcha:0)+piojo(414,42,true,i===1?-marcha:0)+
  txt(303,84,'Pediculus',oro,16)+txt(303,102,'humanus',oro,16)+txt(414,84,'Pthirus',menta,16)+txt(414,102,'pubis',menta,16))+
  zona(2,8,122,228,106,i===2,linea('M32 174Q118 96 192 174','#68879a',2,'stroke-dasharray="4 7"')+
   en(i===2?188-133*u:55,172-(i===2?27*salto:0),pulga,i===2?12*salto:0,.9)+txt(122,212,'Pulex irritans'))+
  zona(3,244,122,228,106,i===3,acaro(303,163,azul,true,true,i===3?marcha:0)+acaro(414,163,coral,true,false,i===3?-marcha:0)+
   txt(303,212,'Ixodidae',azul,16)+txt(414,212,'Argasidae',coral,16));
}
const ectos={
 id:'ectos',titulo:'Ectoparásitos de la cursada',tipos:[],
 termos:['ectoparásitos','ectoparasitas','Sarcoptes','escabiosis','escabiose','sarna','pediculosis','pediculose','piojos','piolhos','Pediculus','Pthirus','Pulex','pulgas','garrapatas','carrapatos','ixodidae','argasidae'],
 fichas:['sarcoptes-scabiei','pediculus-humanus','pthirus-pubis','pulex-irritans','ixodidae','argasidae'],prova:['ectos'],
 fonte:'GP Cursada, pp. 289–299 · 2.º parcial 2025, p. 9, n.º 76',
 urls:['scabies','pediculosis','pthiriasis','fleas','ticks'].map(k=>'https://www.cdc.gov/dpdx/'+k+'/index.html'),
 desenho:ectosArte,passos:[
  {nome:'Ácaro',texto:'Sarcoptes scabiei es un ácaro. La hembra excava surcos en la capa córnea de la piel.',pergunta:'¿Qué ectoparásito forma un surco en la capa córnea?',opcoes:['Pulex irritans','Pthirus pubis','Sarcoptes scabiei'],correta:2,porque:'La hembra de Sarcoptes abre un trayecto superficial en la epidermis.'},
  {nome:'Piojos',texto:'Compará el cuerpo alargado de Pediculus humanus con el de Pthirus pubis, más ancho y con grandes pinzas.',pergunta:'¿Qué especie se reconoce por su aspecto de cangrejo?',opcoes:['Pthirus pubis','Pediculus humanus','Pulex irritans'],correta:0,porque:'El cuerpo ancho y las pinzas de los dos pares posteriores de patas son característicos de Pthirus pubis.'},
  {nome:'Pulga',texto:'Pulex irritans es una pulga. Las patas posteriores largas favorecen el salto. Los piojos se agarran al pelo o la ropa.',pergunta:'¿Cuál de estas especies de la cursada es una pulga?',opcoes:['Pediculus humanus','Pulex irritans','Sarcoptes scabiei'],correta:1,porque:'Pulex irritans tiene el cuerpo comprimido de lado y patas posteriores adaptadas al salto.'},
  {nome:'Garrapatas',texto:'Ixodidae y Argasidae son familias de garrapatas duras y blandas. Si te piden cuatro especies, nombrá el ácaro, ambos piojos y la pulga.',pergunta:'¿Qué familia de garrapatas tiene escudo dorsal?',opcoes:['Argasidae','Ixodidae','Pediculidae'],correta:1,porque:'Las garrapatas duras tienen escudo dorsal. Las blandas carecen de él.'}
 ]
};

// Vista dorsal. El punto de inserción se compara con el ojo y el ápice de la cabeza.
function antenas(i,t){
 const u=avanzar(t),colas=i===3?Math.sin(t*3*Math.PI)*(1-u):0;
 const cabezas=['Triatoma','Rhodnius','Panstrongylus'].map((genero,n)=>{
  const largo=[66,86,47][n],ancho=[17,12,23][n],y=-largo*[.5,.88,.22][n],c=[oro,azul,coral][n];
  const lado=
   punto(ancho+1,0,8,fondo)+punto(ancho+3,-2,2.5,blanco)+
   linea(`M${ancho-3} ${y}l20 -8l${20-(n===i?10*u:0)} -16`,c,3)+
   punto(ancho-3,y,n===i?5+2*u:4,menta);
  const cabeza=figura(`M${-ancho} 10V-4L${4-ancho} ${-largo+5}Q0 ${-largo-5} ${ancho-4} ${-largo+5}L${ancho} -4V10Z`,c)+
    linea(`M0 6V${-largo+6}`,'#865449',4)+lado+'<g transform="scale(-1 1)">'+lado+'</g>';
  return zona(n,9+n*156,7,150,153,n===i,en(84+n*156,111,cabeza)+txt(84+n*156,148,genero,c,16));
 }).join('');
 const parasito=figura('M21 -15C-25 -25 -37 19 17 14C-16 10 -31 -7 21 -15',menta)+
   linea(`M19 -15Q31 ${-22-8*colas} 33 -5T53 ${9*colas}`,menta,2)+
   punto(-11,-6,4,'#216c6a')+punto(8,13,2,'#216c6a');
 return cabezas+zona(3,9,169,462,59,i===3,en(61+(i===3?13*u:13),200,parasito)+txt(287,205,'T. cruzi y la vía vectorial',menta,18));
}
const vinchuca={
 id:'vinchuca',titulo:'Vinchucas y Chagas',tipos:[],
 termos:['triatominos','Triatoma','vinchuca','barbeiro','Trypanosoma cruzi','Chagas','Rhodnius','Panstrongylus','tripomastigota','tripomastigote'],
 fichas:['trypanosoma-cruzi-tripomastigota','triatoma-infestans'],prova:['triatominos'],fonte:'GP Cursada, pp. 267–288 · Géneros opcionales, OPS, § 2.2',
 urls:['https://www.cdc.gov/dpdx/trypanosomiasisamerican/index.html','https://www.paho.org/sites/default/files/2025-07/2011-cde-hsd-manual-capacitacao-malaria-chagas-laboratoristas-final-low.pdf#page=182'],
 desenho:antenas,passos:[
  {nome:'Triatoma',texto:'En Triatoma, el origen de las antenas se ubica a mitad de camino entre los ojos y el extremo de la cabeza. La guía incluye T. infestans.',pergunta:'¿Qué género tiene la inserción de las antenas en una posición intermedia?',opcoes:['Panstrongylus','Triatoma','Rhodnius'],correta:1,porque:'En Triatoma, la distancia de la inserción al ojo y a la punta de la cabeza es parecida.'},
  {nome:'Rhodnius',texto:'Rhodnius tiene cabeza alargada. Fijate dónde nacen las antenas, cerca de la punta de la cabeza.',pergunta:'¿Qué combinación orienta a Rhodnius?',opcoes:['Cabeza larga e inserción apical','Cabeza corta e inserción junto al ojo','Inserción en el punto medio'],correta:0,porque:'Las antenas nacen cerca del extremo anterior de la cabeza, lejos de los ojos.'},
  {nome:'Panstrongylus',texto:'En Panstrongylus la cabeza es corta y ancha. Las antenas nacen justo delante de los ojos.',pergunta:'¿Qué género tiene las antenas insertadas más cerca de los ojos?',opcoes:['Triatoma','Rhodnius','Panstrongylus'],correta:2,porque:'La inserción próxima a los ojos y una cabeza robusta distinguen a Panstrongylus en esta comparación.'},
  {nome:'T. cruzi',texto:'En la transmisión vectorial, el tripomastigote metacíclico de las heces de la vinchuca entra por una mucosa o por piel lesionada.',pergunta:'¿Qué elemento participa en la entrada de T. cruzi por vía vectorial?',opcoes:['Saliva de la vinchuca','Heces de la vinchuca','Saliva de Aedes'],correta:1,porque:'El parásito se elimina en las deyecciones del vector. La picadura por sí sola no lo inocula.'}
 ]
};
export default [dengue,flavivirus,hanta,ectos,vinchuca];
