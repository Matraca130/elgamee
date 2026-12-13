// Las ilustraciones son esquemas de memoria. El tiempo del dibujo no representa
// el tiempo biológico ni los plazos de una prueba.
const menta='#79edd0',oro='#ffca72',azul='#8cbeff',coral='#ff8993',blanco='#f1f8ff',noche='#101e34';
const tonos=[oro,coral,menta,azul];
const serie=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
function tramo(t,a=0,b=1){
 const p=Math.min(1,Math.max(0,(t-a)/(b-a)));
 return p*p*(3-2*p);
}
const tr=(x,y,dibujo,s=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${dibujo}</g>`;
const circulo=(x,y,r,c,b='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="${w}"/>`;
const forma=(d,c,b='none',w=2)=>`<path d="${d}" fill="${c}" stroke="${b}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const linea=(d,c,w=2)=>forma(d,'none',c,w);
const texto=(x,y,palabras,c=blanco,tam=17,ancho=0)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${tam}" font-weight="600" fill="${c}"${ancho?` textLength="${ancho}" lengthAdjust="spacingAndGlyphs"`:''}>${palabras}</text>`;
const foco=(i,j,t)=>i===j?tramo(t,0,.92):1;
function zona(i,j,x,y,w,h,arte){
 const c=tonos[j];
 return `<g data-passo="${j}" transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="17" fill="${c}" fill-opacity="${i===j?.11:.025}" stroke="${i===j?c:'#3a506b'}" stroke-width="${i===j?2.5:1.2}"/>${arte}</g>`;
}
const mediaLuna=(c=coral)=>forma('M-29 -16Q1 7 32 -19C26 16 -14 31 -29 -16Z',c)+circulo(-4,5,6,noche)+circulo(-6,4,2,blanco)+linea('M10 5Q18 1 23 -6',blanco,2.5);
function quiste(t){
 const pared=37+7*tramo(t,.46,1);
 return circulo(0,0,pared,'#193f49',menta,4)+circulo(0,0,pared-5,'none','#449b95',1.5)+
 serie(7,j=>{
  const a=j*Math.PI/3,v=tramo(t,j*.065,.53+j*.065);
  return tr(j===6?0:Math.cos(a)*(15+9*v),j===6?0:Math.sin(a)*(15+9*v),mediaLuna(menta),.18+.16*v,30+j*60+28*(1-v));
 });
}
function ooquiste(t){
 return circulo(0,0,44,'#583e3f',oro,4)+linea('M-36 -12Q-30 -34 -5 -38','#ffefc5',3)+serie(2,j=>{
  const v=tramo(t,j*.24,.7+j*.24);
  return tr((j?1:-1)*(10+8*v),0,forma('M0 -26C22 -26 22 26 0 26C-22 26 -22 -26 0 -26Z','#bd693e',oro)+
   serie(4,k=>tr(k%2?6:-6,k<2?-10:10,mediaLuna('#ffe3ac'),.24,68)),.42+.58*v,-12);
 });
}
function silueta(dibujo,etiqueta,c,t){
 return tr(0,0,dibujo,.88+.12*t)+texto(87,6,etiqueta,c);
}
function ciclo(i,t){
 const u=foco(i,1,t),h=foco(i,3,t),v=tramo(u,.04,.85);
 const gato=forma('M-23 -3L-22 -23L-6 -14Q0 -16 6 -14L22 -23L23 -3C27 27 -27 27 -23 -3Z',oro)+
  linea('M-15 -4Q-10 0 -7 -4M7 -4Q10 0 15 -4M-3 3H3L0 6Z',noche,2.8);
 const humano=circulo(0,-11,11,azul)+forma('M-22 21Q-20 1 0 2Q20 1 22 21Z',azul);
 return zona(i,0,7,7,146,151,tr(73,61,ooquiste(foco(i,0,t)))+texto(73,136,'Ooquiste',oro))+
  zona(i,1,167,7,146,151,tr(73,61,circulo(0,0,48,'#482d49','#bc7389',2)+
    tr(-16,14,circulo(0,0,16,'#8a5979')+circulo(2,3,6,'#be7c94'))+
    tr(-16+31*v,-19+7*v,mediaLuna(),.81,-16-36*v)+
    tr(-16+39*v,-19+33*v,mediaLuna(),.7*v,-15-20*v))+
    texto(73,136,'Taquizoíto',coral))+
  zona(i,2,327,7,146,151,tr(73,61,quiste(foco(i,2,t)))+texto(73,136,'Bradizoítos',menta))+
  zona(i,3,7,169,466,60,tr(45,31,silueta(gato,'Definitivo',oro,tramo(h,0,.5)))+
   linea('M233 10V50','#506a8b',2)+
   tr(283,30,silueta(humano,'Intermediario',azul,tramo(h,.45,.95))));
}

function serologia(i,t){
 // Esquemas cualitativos, sin escala de títulos ni puntos de corte.
 const simbolo=(x,y,c,k)=>tr(x,y,linea('M-13 -14L0 0L13 -14M0 0V16',c,6)+linea('M-17 -11L-9 -3M17 -11L9 -3',blanco,2),k);
 return ['IgG','IgM','Avidez'].map((nombre,j)=>{
  const p=foco(i,j,t),c=tonos[j];
  let cuadro;
  if(j===0){
   cuadro=circulo(112,34,22,noche,'#69839f')+linea('M103 34H121',blanco,3)+linea('M143 34H226M218 27L226 34L218 41',azul,2)+
    circulo(148+71*p,34,4,oro)+circulo(258,34,22,noche,c,2)+
    linea('M249 34H267M258 25V43',oro,3)+simbolo(314,34,oro,p)+texto(398,40,'Cambio',c);
  }else if(j===1){
   cuadro=linea('M93 45H343',azul)+serie(6,k=>{const v=tramo(p,k*.14,k*.14+.26);return simbolo(112+k*41,29,coral,v*(1-k*.09))})+texto(394,40,'¿Fecha?',coral);
  }else{
   cuadro=serie(2,k=>{
    const x=104+176*k,v=tramo(p,k*.32,k*.32+.66);
    return linea(`M${x-24} 14h48`,menta,6)+simbolo(x,29+(k?17*(1-v):11*v),menta,1)+
     texto(x+71,40,k?'Alta':'Baja',menta);
   });
  }
  return zona(i,j,8,6+79*j,464,66,texto(45,40,nombre,c,19)+cuadro);
 }).join('');
}

function familias(i,t){
 return ['Toxoplasma','Plasmodium','Cryptosporidium','Cyclospora'].map((nombre,j)=>{
  const p=foco(i,j,t),c=tonos[j];
  let interior;
  if(j===0)interior=tr(49,53,quiste(p),.79);
  if(j===1)interior=tr(49,53,
   circulo(0,0,36,'#bd3758',coral,3)+circulo(0,0,23,'#862947')+
   tr(5,0,circulo(0,0,12,'none',azul,4)+circulo(8,-9,4,blanco),.25+.75*p));
  if(j>=2){
   const pared=serie(4,k=>tr(19+k*20,57,forma('M-9 26V-5Q0 -11 9 -5V26Z','#286477',azul,1.5)+circulo(0,14,4,azul)));
   const y=j===2?42:58;
   interior=pared+tr(48,22+(y-22)*p,circulo(0,0,10,noche,c,3)+circulo(0,0,4,c))+
    linea('M13 48V44M21 48V44M29 48V44M66 48V44M74 48V44M82 48V44',menta,2);
  }
  return zona(i,j,6+239*(j%2),7+116*Math.floor(j/2),228,105,interior+
   texto(156,48,nombre,c,16,j===2?128:0)+texto(156,74,['Tejidos','Eritrocito','Intestino','Intestino'][j],blanco,16));
 }).join('');
}
function amebas(i,t){
 return ['Naegleria','Acanthamoeba','Balamuthia'].map((nombre,j)=>{
  const p=foco(i,j,t),c=tonos[j];
  const marca=forma('M-8 -5L-5 -13Q4 -7 9 -11L9 -3L15 4L6 7L1 14L-4 8L-14 9L-10 0L-14 -4Z',c)+circulo(0,0,5,noche)+circulo(1,-1,2,blanco);
  let figura;
  if(j===0)figura=forma('M39 106Q46 94 37 86L26 83L39 59C31 12 113 4 117 55Q120 80 102 93V112H53Z','#34557a',azul)+
   forma('M50 48Q50 29 67 36Q83 25 91 38Q110 40 105 55Q106 66 87 62L57 61Q42 61 50 48Z','#a85572',coral)+
   linea('M32 78L53 75L62 59',oro,3)+tr(23+39*p,91-32*p,marca,.66,67*p);
  if(j===1)figura=forma('M11 69Q71 2 135 69Q74 134 11 69Z',blanco,azul,3)+circulo(73,69,28,'#4087a7')+circulo(73,69,14,noche)+circulo(80,62,6,blanco)+
   linea('M12 64Q68 0 134 64',menta,4)+tr(46+46*p,28+13*p,marca,.88,-50*p);
  if(j===2)figura=forma('M74 30Q60 16 43 31Q23 32 25 54Q8 68 29 83Q32 106 57 100Q73 110 83 100Q108 107 114 88Q137 74 119 56Q120 31 97 32Q91 19 74 30Z','#8e4e72',coral,3)+
   linea('M73 31V101M47 40Q31 51 57 64Q66 79 50 91M100 40Q114 51 89 64Q80 79 96 91',coral,4)+
   tr(45,60,marca,p)+tr(97,78,marca,tramo(p,.35,1)*.7,35);
  return zona(i,j,6+j*158,8,152,220,figura+texto(76,142,nombre,c,17,j===1?132:0)+
   texto(76,174,['Entrada nasal','Queratitis','Encefalitis'][j],blanco)+
   texto(76,199,['Curso agudo','Córnea','Granulomatosa'][j],blanco,16,j===2?130:0));
 }).join('');
}

const tema='toxoplasma-gondii-taquizoito',guia='GP Cursada, pp. 267–288';
const cdc=nombre=>'https://www.cdc.gov/dpdx/'+nombre+'/index.html';
const paso=(nome,texto,pergunta,opcoes,correta,porque)=>({nome,texto,pergunta,opcoes,correta,porque});
export default [
 {
  id:'toxoplasma',titulo:'Toxoplasma · formas y huéspedes',
  tipos:['oocisto','taquizoito','bradizoito','cisto'],termos:['toxoplasma','toxoplasmosis','toxoplasmose','T. gondii','toxoplasma gondii','heteroxeno','heteróxeno','esporozoíto','ooquiste esporulado'],
  fichas:[tema],prova:['heteroxenos'],fonte:guia+' · 2.º parcial 2025, p. 1, n.º 1',urls:[cdc('toxoplasmosis'),cdc('chagas')],desenho:ciclo,
  passos:[
   paso('Ambiente','Los felinos eliminan ooquistes sin esporular. En el ambiente maduran y contienen dos esporoquistes.',
    'Dos personas adquieren toxoplasmosis, una por agua contaminada y otra por carne. ¿Qué forma ingirió la primera tras la maduración ambiental?',['Quiste tisular','Ooquiste esporulado','Taquizoíto'],1,
    'El ooquiste esporulado es la forma ambiental infectante. El quiste tisular se asocia a la carne.'),
   paso('Diseminación','El taquizoíto se multiplica rápidamente dentro de las células. Se disemina por el organismo y puede atravesar la placenta.',
    'En una primoinfección durante el embarazo, ¿qué estadio explica la diseminación materna y el pasaje placentario, aunque la exposición haya sido alimentaria?',['Taquizoíto','Bradizoíto','Ooquiste'],0,
    'El taquizoíto se asocia a la diseminación durante la infección activa. El bradizoíto persiste en tejidos.'),
   paso('Persistencia','El quiste tisular contiene bradizoítos de multiplicación lenta. Puede persistir en músculos y sistema nervioso.',
    'Una persona con inmunodepresión desarrolla encefalitis por reactivación. ¿Qué formas de T. gondii persistían en los quistes antes de la reactivación?',['Esporoquistes','Taquizoítos','Bradizoítos'],2,
    'La pared del quiste tisular rodea a los bradizoítos. El ooquiste esporulado es otra estructura.'),
   paso('Huéspedes','El ciclo sexual ocurre en los felinos. El ser humano puede actuar como huésped intermediario accidental.',
    '¿Qué par de parásitos heteroxenos tiene, respectivamente, fase sexual en felinos y transmisión por triatominos?',['Ascaris lumbricoides y Trichuris trichiura','Toxoplasma gondii y Trypanosoma cruzi','Enterobius vermicularis y Toxoplasma gondii'],1,
    'T. gondii tiene un ciclo con felinos y otros animales. T. cruzi alterna entre mamíferos y triatominos.')
  ]
 },
 {
  id:'toxo-serologia',titulo:'Toxoplasmosis · serología',
  tipos:[],termos:['avidez','avidez de IgG','avidez IgG','avidez de IgG anti-Toxoplasma','serología toxoplasmosis','sorologia toxoplasmose','toxoplasmosis congénita','toxoplasmose congênita'],
  fichas:[tema],prova:[],fonte:guia+' · ARUP Consult, Toxoplasmosis',urls:[cdc('toxoplasmosis'),'https://arupconsult.com/content/toxoplasma-gondii'],desenho:serologia,
  passos:[
   paso('Seroconversión','La IgG positiva aislada indica contacto previo con T. gondii. Para ubicar la infección en el tiempo, importa comparar los resultados.',
    'La IgG materna fue negativa en la semana 8 y se confirmó positiva en la 16. ¿Qué dato ubica la adquisición entre controles sin demostrar infección fetal?',['Reactivación demostrada por la segunda IgG','Maduración de la avidez','Seroconversión documentada'],2,
    'Pasar de IgG negativa a positiva documenta seroconversión. La avidez describe la fuerza de unión de los anticuerpos.'),
   paso('IgM persistente','La IgM puede persistir meses o más. Un resultado positivo aislado también puede ser falso positivo.',
    'En el primer control hay IgG e IgM positivas sin muestras previas. ¿Qué conclusión defendés ante quien diagnostica primoinfección gestacional?',['La doble positividad fecha el contagio después de la concepción','Hace falta más evidencia porque la IgM puede persistir','La IgG ya presente ubica el contagio antes de la concepción'],1,
    'Una IgM aislada carece de precisión temporal. Los anticuerpos de la madre tampoco confirman infección fetal.'),
   paso('Avidez de IgG','En el primer trimestre, una avidez alta de IgG orienta a una infección previa al embarazo. La interpretación depende del momento y del ensayo.',
    'A las 10 semanas hay IgG e IgM positivas y baja avidez de IgG. ¿Qué aporta la avidez respecto de una infección reciente?',['Es compatible con infección reciente, pero no la confirma','La confirma igual que una seroconversión documentada','La excluye con el mismo valor que una avidez alta'],0,
    'La baja avidez puede persistir. La alta avidez temprana aporta más información para descartar una adquisición reciente.')
  ]
 },
 {
  id:'apicomplejos',titulo:'Cuatro géneros de apicomplejos',
  tipos:[],termos:['apicomplejos','apicomplexos','apicomplexa','plasmodium','cryptosporidium','cyclospora','cyclospora cayetanensis','cystoisospora','babesia','sarcocystis'],
  fichas:[],prova:['apicomplejos'],fonte:'Parciales, p. 2, n.º 66 · Banco de preguntas, p. 20',
  urls:[cdc('toxoplasmosis'),cdc('malaria'),cdc('cryptosporidiosis'),cdc('cyclosporiasis')],desenho:familias,
  passos:[
   paso('Tejidos','Toxoplasma forma quistes tisulares con bradizoítos. En esta consigna alcanza con nombrar el género.',
    'Una lista pide un apicomplejo tisular con bradizoítos y otro con fase eritrocitaria tras una fase hepática. ¿Qué par respeta ese orden?',['Toxoplasma y Plasmodium','Plasmodium y Toxoplasma','Cryptosporidium y Plasmodium'],0,
    'Los bradizoítos persisten en quistes de Toxoplasma. Plasmodium pasa del hígado a los eritrocitos. Cryptosporidium es intestinal.'),
   paso('Eritrocito','Plasmodium pasa por una fase hepática y otra en glóbulos rojos. Sus especies cuentan como un único género.',
    'Anotaste Plasmodium vivax, P. falciparum, Toxoplasma gondii y Cryptosporidium parvum para citar cuatro géneros de apicomplejos. ¿Qué reemplazo completa la lista?',['T. gondii por Cyclospora','C. parvum por Cystoisospora','P. vivax por Cyclospora'],2,
    'Vivax y falciparum pertenecen a Plasmodium. Al reemplazar una de esas especies quedan Plasmodium, Cyclospora, Toxoplasma y Cryptosporidium.'),
   paso('Borde apical','Cryptosporidium se localiza en la superficie apical de las células del epitelio intestinal y puede causar diarrea.',
    '¿Qué par de apicomplejos intestinales permite explicar diarrea acuosa sin recurrir a la fase eritrocitaria de Plasmodium?',['Giardia y Cyclospora','Cryptosporidium y Cyclospora','Cryptosporidium y Entamoeba'],1,
    'Los dos son coccidios intestinales. Giardia es un flagelado y Entamoeba es una ameba.'),
   paso('Intestino','Cyclospora afecta al intestino delgado. Cystoisospora, Babesia y Sarcocystis también son géneros de apicomplejos.',
    'En un brote asociado a vegetales se identifica un coccidio cuyos ooquistes necesitan madurar en el ambiente. ¿Cuál encaja mejor?',['Cyclospora','Cryptosporidium','Giardia'],0,
    'Los ooquistes de Cyclospora requieren maduración ambiental. Los de Cryptosporidium ya son infectantes al eliminarse. Giardia produce quistes.')
  ]
 },
 {
  id:'amebas',titulo:'Amebas de vida libre',
  tipos:[],termos:['amebas de vida libre','amebas de vida livre','rizopodarios de vida libre','naegleria','naegleria fowleri','acanthamoeba','balamuthia','balamuthia mandrillaris'],
  fichas:[],prova:['libres'],fonte:'2.º parcial 2025, p. 7, n.º 65 · CDC DPDx',urls:[cdc('freelivingamebic')],desenho:amebas,
  passos:[
   paso('Entrada nasal','Naegleria fowleri se asocia a la entrada de agua por la nariz y a meningoencefalitis amebiana primaria, de evolución aguda.',
    'Tras nadar en agua dulce aparece una meningoencefalitis de evolución fulminante. ¿Qué ruta explica el acceso de Naegleria fowleri al encéfalo?',['Ingesta y diseminación portal','Entrada nasal y vía olfatoria','Lesión cutánea y diseminación hematógena'],1,
    'Naegleria fowleri puede llegar al encéfalo por la vía olfatoria tras la entrada de agua por la nariz.'),
   paso('Córnea','La queratitis por Acanthamoeba puede afectar a usuarios de lentes de contacto. También hay casos sin ese antecedente.',
    'Un usuario de lentes de contacto tiene dolor ocular y lesión corneal. ¿Qué ameba también puede producir encefalitis granulomatosa en otros pacientes?',['Naegleria fowleri','Entamoeba histolytica','Acanthamoeba'],2,
    'Acanthamoeba puede causar queratitis o enfermedad granulomatosa del sistema nervioso. Naegleria se asocia a la forma meningoencefálica aguda.'),
   paso('Encéfalo','Balamuthia y Acanthamoeba pueden causar encefalitis amebiana granulomatosa. Su curso suele ser más lento que el de la forma primaria.',
    'El examen pide dos amebas de vida libre que causen encefalitis granulomatosa de evolución subaguda. ¿Qué par cumple las dos condiciones?',['Acanthamoeba y Balamuthia','Naegleria y Acanthamoeba','Balamuthia y Naegleria'],0,
    'Las tres son de vida libre. La meningoencefalitis primaria por Naegleria tiene evolución aguda, a diferencia de la encefalitis granulomatosa.')
  ]
 }
];
