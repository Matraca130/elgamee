import {clavesVIH} from './mapa-laminas-vih.js';
// Las escenas representan perfiles didácticos. No reciben datos clínicos del alumno.
const menta='#79edd0',oro='#ffca72',azul='#8cbeff',coral='#ff8993',claro='#eef6ff',gris='#afc7de';
const fondo='#152c45',noche='#101e34';
const fase=(t,inicio,fin)=>{const p=Math.max(0,Math.min(1,(t-inicio)/(fin-inicio)));return p*p*(3-2*p)};
const etiqueta=(x,y,s,color=claro,tam=18,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${tam}" font-weight="600" fill="${color}">${s}</text>`;
const panel=(x,y,w,h,c,marco='none',r=12)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${marco}" stroke-width="2"/>`;
const disco=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const linea=(d,c,w=3,p=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="${p} 2"/>`;
const mover=(x,y,s,arte)=>`<g transform="translate(${x} ${y}) scale(${s})">${arte}</g>`;
const zona=(i,arte)=>`<g data-passo="${i}">${arte}</g>`;
const lista=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const anticuerpo=(x,y,s,c)=>mover(x,y,s,linea('M-10-12L0 0 10-12M0 0V14',c,5)+disco(0,0,3.2,claro));
const rotulo=(j,i,y,s,c)=>zona(j,panel(10,y,142,50,j===i?'#22465a':fondo,j===i?c:'#365169')+etiqueta(81,y+31,s,j===i?c:claro,17));
const cdc=letra=>'https://www.cdc.gov/hepatitis-'+letra+'/hcp/diagnosis-testing/';
const guiaHepatica='GP Cursada, pp. 145–164';

// Columnas independientes, nunca una cronología. El signo codifica el resultado aun sin color.
const perfiles=[
 [0,1,0,0],
 [1,0,1,1],
 [1,0,0,1],
 [0,1,0,1]
];
const nombres=['HBsAg','anti-HBs','IgM anti-HBc','anti-HBc total'];
function serologia(i,t){
 const tonos=[menta,coral,oro,azul],color=tonos[i];
 const inicio=etiqueta(12,29,'Marcador',gris,17,'start')+
  nombres.map((nombre,j)=>etiqueta(12,75+j*38,nombre,claro,18,'start')).join('');
 const tabla=perfiles.map((perfil,k)=>{
  const x=193+k*77,c=tonos[k],activo=k===i;
  return zona(k,panel(x-34,6,68,196,activo?'#203e55':fondo,activo?c:'#2a425e')+
   etiqueta(x,31,String.fromCharCode(65+k),activo?c:gris,22)+
   linea('M'+(x-23)+' 42h46',activo?c:'#3b5571',1.5)+
   perfil.map((positivo,j)=>{
    const y=69+j*38,p=activo?fase(t,.02+j*.19,.34+j*.19):1;
    const tinta=positivo?(activo?c:'#a8cbe6'):gris;
    return disco(x,y,15,'#102337')+mover(x,y,p,
     (positivo?disco(0,0,15,tinta):'')+linea('M-7 0H7'+(positivo?'M0-7V7':''),positivo?noche:tinta,3.6));
   }).join(''));
 }).join('');
 return inicio+tabla+etiqueta(236,226,'+ Reactivo      − No reactivo',color,17);
}
const hepatitisB={
 id:'hepatitis-b',titulo:'Hepatitis B · cuatro perfiles',tipos:['figado'],
 termos:['hepatitis','hepatite','hepatitis b','hepatite b','vhb','hbv','hbsag','anti-hbs','anti-hbc','antihbs','antihbc','serología del vhb','sorologia da hepatite b'],
 fichas:['hepatitis-b'],prova:[],fonte:guiaHepatica,
 urls:[cdc('b'),'https://www.cdc.gov/mmwr/volumes/72/rr/rr7201a1.htm'],
 passos:[
  {nome:'Perfil A',texto:'Vacunación completa con respuesta. El anti-HBs aparece sin anti-HBc porque la vacuna contiene el antígeno de superficie.',
   pergunta:'Dos personas tienen HBsAg negativo y anti-HBs positivo. Solo la segunda tiene anti-HBc total. Sin inmunoglobulina reciente, ¿qué antecedentes encajan mejor?',opcoes:['La primera resolvió la infección y la segunda se vacunó','La primera se vacunó y la segunda resolvió la infección','Ambas resolvieron una infección natural'],correta:1,
   porque:'El anti-HBs puede aparecer en ambos casos. El anti-HBc de la segunda indica contacto con el virus. La vacuna solo aporta HBsAg.'},
  {nome:'Perfil B',texto:'Infección aguda típica. El HBsAg indica infección actual y la IgM anti-HBc orienta a un episodio reciente.',
   pergunta:'Tras una hepatitis con HBsAg positivo, este ya es negativo y aún no hay anti-HBs. ¿Qué resultado apoya que esté en la ventana serológica?',opcoes:['IgM anti-HBc positiva','Anti-HBc total negativo','IgG anti-HBc aislada sin IgM'],correta:0,
   porque:'En esta ventana, el HBsAg desapareció antes de aparecer el anti-HBs. La IgM anti-HBc puede seguir detectable y orienta a infección reciente.'},
  {nome:'Perfil C',texto:'Patrón crónico típico. El HBsAg persiste, con anti-HBc total positivo e IgM anti-HBc habitualmente negativa.',
   pergunta:'HBsAg y anti-HBc total positivos, anti-HBs e IgM anti-HBc negativos. ¿Qué dato permite sostener cronicidad y no solo sospecharla?',opcoes:['Transaminasas elevadas en dos controles','ADN del VHB detectable en la muestra actual','HBsAg positivo documentado también hace siete meses'],correta:2,
   porque:'La persistencia de HBsAg por al menos seis meses establece cronicidad. La carga viral y las transaminasas no fechan la infección.'},
  {nome:'Perfil D',texto:'Infección resuelta. El HBsAg desapareció y coexisten anti-HBs y anti-HBc total.',
   pergunta:'Un año después de una hepatitis B resuelta, sin vacuna, ¿qué perfil esperás en el orden HBsAg, anti-HBs y anti-HBc total?',opcoes:['Negativo, positivo, negativo','Negativo, positivo, positivo','Positivo, negativo, positivo'],correta:1,
   porque:'Se pierde el antígeno de superficie y aparece anti-HBs. El anti-HBc suele persistir y distingue este perfil del vacunal.'}
 ],desenho:serologia
};

// La trayectoria une el hígado con el marcador relevante de cada caso.
function hepatograma(i,t){
 const c=[oro,azul,menta][i],p=fase(t,.08,.57),q=fase(t,.42,.95);
 const higado=mover(224,107,1,
  '<path d="M-53 24Q-63-14-40-33Q-24-49 9-39Q26-34 54-34Q64-25 45-9Q25 9 1 11Q-20 21-40 32Q-50 39-53 24" fill="#ad4662"/>'+
  '<path d="M-53 20Q-55-26-30-35Q-12-42 10-35L53-31Q35-9 7-6Z" fill="#fa827c"/>'+
  linea('M-45 -13Q-34 -36 -13 -33','#ffc3a4',5)+linea('M5 -36Q2 -19 9 4','#9d3856',4)+
  linea('M-8 18L-13 -4L-32 -14M-13 -4L23 -17',c,3,p));
 const icono=i===2?linea('M346 85C358 32 370 135 386 79S408 106 424 66',c,5,q):
  mover(384,77,.35+.65*q,lista(i===0?5:1,k=>`<g transform="rotate(${72*k})">${anticuerpo(0,i?0:-16,i?1.55:.73,c)}</g>`));
 return ['Hepatitis A','Hepatitis B','Hepatitis C'].map((s,j)=>rotulo(j,i,27+j*65,s,[oro,azul,menta][j])).join('')+
  higado+etiqueta(224,169,'Hígado',gris)+linea('M269 104Q292 104 302 82H330',c,3,p)+disco(269+61*p,104-22*p,4,c)+
  panel(311,28,157,151,fondo,'#3c5673')+icono+etiqueta(389,138,['IgM anti-VHA','Anti-HBs','ARN del VHC'][i],c,19)+
  etiqueta(389,162,i===2?'Genoma':'Anticuerpo',gris,16)+
  etiqueta(312,212,['Cuadro agudo','Respuesta vacunal','Infección actual'][i],c,18);
}
const hepatitisAC={
 id:'hepatitis-ac',titulo:'Hepatitis A, B y C',tipos:[],
 termos:['hepatitis a','hepatite a','hepatitis c','hepatite c','vha','hav','vhc','hcv','anti-vha','anti-hav','anti-vhc','anti-hcv','arn del vhc','rna do hcv'],
 fichas:['hepatitis-a','hepatitis-c'],prova:[],fonte:guiaHepatica,
 urls:[cdc('a'),cdc('b'),cdc('c')],
 passos:[
  {nome:'Hepatitis A',texto:'Ante un cuadro compatible, la IgM anti-VHA orienta a infección reciente. La IgG puede persistir tras infección o vacunación.',
   pergunta:'Una persona con ictericia, sin vacunación reciente, tiene anti-VHA total positivo. ¿Qué dato serológico apoya que el VHA explique el episodio actual?',opcoes:['IgG anti-VHA positiva con IgM negativa','Anti-VHA total positivo también hace dos años','IgM anti-VHA positiva en el cuadro actual'],correta:2,
   porque:'El anti-VHA total incluye IgG e IgM. Puede reflejar inmunidad previa. En un cuadro compatible, la IgM apoya una infección reciente.'},
  {nome:'Hepatitis B',texto:'Tras la vacuna contra el VHB se espera anti-HBs en quien responde. El anti-HBc total sugiere contacto con el virus.',
   pergunta:'Tras completar la vacunación contra el VHB, aparece anti-HBs sin anti-HBc. ¿Qué componente y qué mecanismo explican el resultado?',opcoes:['HBsAg que induce anticuerpos propios','HBcAg que induce anticuerpos de superficie','Anti-HBs que induce memoria de larga duración'],correta:0,
   porque:'El antígeno de superficie vacunal genera una respuesta activa contra HBsAg. La vacuna no contiene el antígeno del núcleo.'},
  {nome:'Hepatitis C',texto:'El anti-VHC puede persistir tras la recuperación. El ARN del VHC detectable indica infección actual.',
   pergunta:'Tras tratarse por VHC, una persona conserva anti-VHC reactivo y tiene ARN indetectable. ¿Qué conclusión admite este control?',opcoes:['La persistencia del anticuerpo demuestra recaída','No hay evidencia de viremia en esta muestra','La presencia de anticuerpos descarta reinfección futura'],correta:1,
   porque:'El anti-VHC puede persistir tras resolverse la infección y no garantiza protección. El ARN detectable indica infección actual.'}
 ],desenho:hepatograma
};

function lentivirus(i,t){
 const tipos=['VIH-1','VIH-2'],p=fase(t,0,.58),q=fase(t,.36,.95);
 const rama=j=>{
  const x=122+235*j,c=j?oro:menta;
  return zona(j,panel(x-101,85,202,83,fondo,j===i?c:'#314c6a')+
   mover(x-60,126,.83+.17*(i===j?q:1),
    lista(10,k=>`<g transform="rotate(${k*36})">${linea('M0 -21V-29M-3 -29H3',c,3)}</g>`)+
    disco(0,0,23,c)+disco(0,0,18,noche)+linea('M-12 1Q-8 -15 0 0T12 -1',c,3))+
   etiqueta(x+24,118,tipos[j],c,21)+etiqueta(x+24,145,j?'África occ.':'Mundial',gris,17));
 };
 const brazo=j=>'M240 48V61Q240 68 '+(j?253:227)+' 68H'+(j?345:134)+'Q'+(j?357:122)+' 68 '+(j?357:122)+' 82';
 return panel(136,5,208,44,fondo,'#456684')+etiqueta(240,34,'Lentivirus',claro,20)+
  [0,1].map(j=>linea(brazo(j),j?oro:menta,3,i===j?p:1)+rama(j)).join('')+
  zona(2,panel(21,179,437,50,fondo,i===2?azul:'#314c6a')+
   etiqueta(69,211,'ARN',azul,19)+linea('M100 205H135L127 198M135 205L127 212',azul,3,i===2?p:1)+
   etiqueta(241,211,'Transcriptasa inversa',claro,17)+linea('M344 205H379L371 198M379 205L371 212',azul,3,i===2?q:1)+
   etiqueta(411,211,'ADN',azul,19));
}
const vih={
 id:'vih',titulo:'VIH · dos lentivirus',tipos:['rna'],
 termos:['vih','vih-1','vih-2','hiv','hiv-1','hiv-2','lentivirus','lentivírus','retrovirus','retrovírus','transcriptasa inversa','transcriptase reversa','retrotranscripción','retrotranscrição','retroviridae'],
 fichas:['vih-1','vih-2'],prova:['lenti'],fonte:'GP Cursada, pp. 165–192 · 2.º parcial 2025, p. 10, n.º 82',
 urls:['https://clinicalinfo.hiv.gov/es/glossary/lentivirus','https://clinicalinfo.hiv.gov/es/glossary/vih-1','https://clinicalinfo.hiv.gov/es/glossary/vih-2','https://clinicalinfo.hiv.gov/es/glossary/retrovirus','https://www.ncbi.nlm.nih.gov/mesh/68017977'],
 passos:[
  {nome:'VIH-1',texto:'El VIH-1 es el tipo más frecuente a nivel mundial. Tanto el VIH-1 como el VIH-2 pertenecen al género Lentivirus.',
   pergunta:'Un compañero agrupa VIH-1, VIH-2, HTLV-1 y HTLV-2 como retrovirus. Si le piden solo lentivirus humanos, ¿qué par debe conservar y por qué?',opcoes:['VIH-1 y VIH-2, porque HTLV pertenece a Deltaretrovirus','VIH-1 y HTLV-1, porque ambos afectan linfocitos T','HTLV-1 y HTLV-2, porque tienen evolución prolongada'],correta:0,
   porque:'El tipo de célula afectada o la duración del cuadro no definen el género. VIH-1 y VIH-2 son lentivirus y los HTLV son deltaretrovirus.'},
  {nome:'VIH-2',texto:'El VIH-2 es endémico en África occidental. En general, su progresión clínica es más lenta que la del VIH-1.',
   pergunta:'Dos pacientes tienen VIH-1 y VIH-2, respectivamente. ¿Qué comparación epidemiológica y clínica es válida?',opcoes:['El VIH-2 predomina en el mundo y progresa más rápido','El VIH-2 es una fase tardía del VIH-1, frecuente en África occidental','El VIH-2 es otro tipo, endémico en África occidental y de progresión usualmente más lenta'],correta:2,
   porque:'VIH-1 predomina a escala mundial. VIH-2 es un tipo distinto que también puede causar sida, aunque en promedio progresa más lentamente.'},
  {nome:'ARN y ADN',texto:'Los dos tipos de VIH tienen genoma de ARN. La transcriptasa inversa permite obtener una copia de ADN a partir del ARN.',
   pergunta:'El VIH contiene ARN, pero el provirus de la célula infectada es ADN. ¿Qué secuencia explica esa diferencia?',opcoes:['Integración del ARN y posterior transcripción','Retrotranscripción a ADN e integración de ese ADN','Traducción del ARN e integración de la proteína'],correta:1,
   porque:'La transcriptasa inversa genera ADN a partir del ARN. La integrasa incorpora ese ADN al genoma celular.'}
 ],desenho:lentivirus
};


// Corte esquemático del VIH-1. Las líneas identifican regiones, sin representar una secuencia temporal.
function proteinasVIH(i,t,rotulos=true){
 const tintas=[menta,oro,azul],c=tintas[i],tenue='#547694';
 const menu=clavesVIH.map(({gen},j)=>{
  const y=25+66*j;
  return zona(j,panel(8,y,77,53,i===j?'#22465a':fondo,i===j?c:'#365169')+
   etiqueta(46,y+33,rotulos?gen:j+1,i===j?c:claro,20));
 }).join('');
 const estructura=i===0?menta:tenue,envoltura=i===2?azul:tenue;
 const cono='M-15 -34Q-1 -41 10 -34L27 25Q7 44 -24 30Z';
 const particula=mover(181,118,1,
  disco(0,0,64,'#58789a')+disco(0,0,60,fondo)+
  linea('M0 -53A53 53 0 1 1 -1 -53Z',estructura,4,i===0?fase(t,0,.55):1)+
  lista(12,k=>{
   const p=i===2?fase(t,k*.028,.35+k*.028):1;
   return '<g transform="rotate('+30*k+')">'+linea('M0 -57V-72',envoltura,5,p)+
    mover(0,-72,p,disco(-3,-2,5,envoltura)+disco(3,-2,5,envoltura))+'</g>';
  })+
  '<path d="'+cono+'" fill="#102137"/>'+linea(cono,estructura,4,i===0?fase(t,.18,.74):1)+
  linea('M-7 -24Q-13 -14 -6 -7T-8 9T-8 25M1 -23Q-5 -13 1 -7T1 8T1 25',gris,2)+
  lista(3,k=>mover(8+k*4,-8+14*k,i===1?fase(t,.03+.12*k,.42+.12*k):1,
   '<path d="M-5 3Q-7-6 1-5L0 0L5-2Q7 6-5 3" fill="'+(i===1?oro:tenue)+'"/>')));
 const puntos=[[[217,79],[202,122]],[[189,110],[193,124],[197,138]],[[246,81],[233,148]]][i];
 const claves=puntos.map(([x,y],j)=>{
  const producto=clavesVIH[i].productos[j];
  const [nombre,funcion]=!rotulos?[j+1]:i===1?producto[0].split(' '):producto;
  const h=i===1?[68,136,195][j]:78+j*82;
  const p=fase(t,.24+.13*j,.7+.13*j);
  return linea('M'+x+' '+y+'L265 '+h+'H291',c,2.5,p)+disco(x,y,4*p,c)+
   '<g opacity="'+p+'">'+panel(291,h-(funcion?31:23),180,funcion?62:46,fondo,'#365169')+
   etiqueta(381,h+(funcion?-6:6),nombre,c,18)+
   (funcion?etiqueta(381,h+19,funcion,i===1?c:claro,i===1?18:17):'')+'</g>';
 }).join('');
 const encabezado=rotulos?etiqueta(181,24,'VIH-1',gris,17)+etiqueta(381,24,clavesVIH[i].grupo,gris,17):'';
 return menu+encabezado+particula+claves;
}
const genesVIH={
 id:'genes-vih',titulo:'VIH-1 · del gen a la proteína',tipos:[],
 termos:['genes del vih','genes do hiv','gag','pol','env','p17','p24','antígeno p24','antígeno do hiv','gp160','gp120','gp41','gp 120','gp 41','transcriptasa inversa','transcriptase reversa','integrasa','integrase','proteasa','protease','matriz del vih','cápside del vih','envoltura del vih'],
 fichas:['vih-1','vih-2'],prova:[],fonte:'GP Cursada, pp. 165–192 · NIH, Glosario del VIH/SIDA',
 urls:[...['gag','pol','env','gp120','gp41'].map(k=>'https://clinicalinfo.hiv.gov/es/glossary/'+k),
  'https://ntp.niehs.nih.gov/sites/default/files/ntp/roc/monographs/hiv_final201608_508.pdf#page=21',
  'https://clinicalinfo.hiv.gov/es/glossary/prueba-combinada-de-deteccion-de-antigenos-y-anticuerpos'],
 passos:[
  {nome:clavesVIH[0].gen,texto:'En el VIH-1, el gen gag codifica un precursor de proteínas estructurales. Entre ellas están la p17 de la matriz y la p24 de la cápside.',
   pergunta:'El tamizaje combinado para VIH-1 detecta un antígeno derivado de Gag antes de que haya anticuerpos detectables. ¿A qué estructura pertenece ese antígeno?',opcoes:['Matriz','Envoltura','Cápside'],correta:2,
   porque:'El antígeno buscado es p24, de la cápside. También deriva de Gag la p17, que forma la matriz y no es el blanco de ese tamizaje.'},
  {nome:clavesVIH[1].gen,texto:'El gen pol codifica enzimas, entre ellas la transcriptasa inversa, la integrasa y la proteasa. Distinguí cada una por su función.',
   pergunta:'De las tres enzimas principales codificadas por pol, ¿cuál explica que el genoma de ARN dé lugar a una copia de ADN antes de la integración?',opcoes:['Integrasa','Transcriptasa inversa','Proteasa'],correta:1,
   porque:'La transcriptasa inversa origina el ADN. La integrasa lo incorpora al genoma celular y la proteasa procesa poliproteínas.'},
  {nome:clavesVIH[2].gen,texto:'En el VIH-1, el gen env codifica la gp160. De ella derivan dos glucoproteínas de la envoltura, gp120 y gp41.',
   pergunta:'Un alumno atribuye a Gag la unión a CD4 y la fusión de membranas. ¿Qué productos de Env, derivados de gp160, cumplen esas funciones en ese orden?',opcoes:['gp120 y gp41','gp41 y gp120','p17 y p24'],correta:0,
   porque:'La gp120 reconoce CD4 y la gp41 interviene en la fusión. La p17 de la matriz y la p24 de la cápside derivan de Gag.'}
 ],desenho:proteinasVIH
};

// Ilustración cualitativa. La inmunización pasiva no agrega células de memoria al receptor.
function proteccion(i,t){
 const color=[menta,oro,azul][i],p=fase(t,.02,.55),q=fase(t,.36,1);
 const menu=['Vacuna','Aporte de Ig','Placenta'].map((s,j)=>rotulo(j,i,27+j*65,s,[menta,oro,azul][j])).join('');
 const celula=(x,y,r)=>disco(x,y,r,'#336b79')+disco(x,y,r*.84,menta)+disco(x-3,y-2,r*.47,'#1a485f')+disco(x-6,y-5,r*.15,claro);
 const marco=panel(168,13,299,210,fondo,'#324864');
 if(i===0){
  return menu+marco+etiqueta(318,43,'Respuesta propia',color,19)+
   linea('M213 111H262',gris,2,p)+mover(203+p*33,111,1,
    lista(6,k=>`<g transform="rotate(${60*k})">${linea('M0 -9V-15',oro,4)}</g>`)+disco(0,0,10,oro))+
   celula(279,112,25+5*p)+linea('M307 105L355 80M307 121L355 149',menta,3,q)+
   mover(362,77,q,anticuerpo(0,0,.87,oro)+anticuerpo(28,-3,.70,oro)+anticuerpo(51,4,.84,oro))+
   mover(384,149,.17+.83*q,celula(0,0,20))+
   etiqueta(221,163,'Antígeno',gris,16)+etiqueta(384,195,'Memoria',menta,17);
 }
 const fuente=i===1?'Anticuerpos listos':'IgG materna';
 return menu+marco+etiqueta(317,43,fuente,color,19)+
  panel(185,62,83,96,'#203f58')+panel(367,62,83,96,'#203f58')+
  linea('M272 111H360L350 102M360 111L350 120',gris,3,p)+
  (i===2?linea('M315 61Q297 86 315 112T315 159','#da8296',11):'')+
  lista(3,k=>{
   const u=fase(t,.03+k*.13,.58+k*.16);
   return anticuerpo(211+13*k+182*u,82+27*k-11*Math.sin(Math.PI*u),.76,color);
  })+etiqueta(226,181,i===2?'Madre':'Aporte',gris,16)+etiqueta(408,181,i===2?'Feto':'Receptor',gris,16)+
  etiqueta(317,209,'Protección transitoria',color,17);
}
const inmunidad={
 id:'inmunidad',titulo:'Inmunidad activa y pasiva',tipos:['anticorpo'],
 termos:['anticuerpo','anticorpos','anticuerpos','anticorpo','inmunidad activa','inmunidad pasiva','inmunización','imunização','imunidade ativa','imunidade passiva','inmunoprofilaxis','imunoprofilaxia','vacunación','vacinação','vacunas','vacuna','vacina','inmunoglobulinas','inmunoglobulina','imunoglobulina','igg materna'],
 fichas:[],prova:[],fonte:'CDC · Pink Book, cap. 1. Principios de vacunación.',
 urls:['https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-1-principles-of-vaccination.html','https://www.cdc.gov/vaccines/basics/explaining-how-vaccines-work.html','https://www.cdc.gov/hepatitis-b/hcp/perinatal-provider-overview/index.html'],
 passos:[
  {nome:'Vacuna',texto:'En la inmunización activa, el organismo reconoce el antígeno y desarrolla su propia respuesta. Puede formar células de memoria.',
   pergunta:'Dos personas tienen anticuerpos contra el mismo antígeno. Una fue vacunada y otra solo recibió inmunoglobulina. ¿Qué dato distingue una respuesta activa previa?',opcoes:['Anticuerpos detectables inmediatamente tras la primera dosis','Descenso gradual de anticuerpos en sangre','Respuesta propia acelerada ante una nueva exposición'],correta:2,
   porque:'Una vacuna puede generar células de memoria. Detectar anticuerpos en una sola muestra no permite saber quién los produjo.'},
  {nome:'Inmunoglobulina',texto:'La inmunización pasiva artificial aporta anticuerpos ya formados. La protección es inmediata y disminuye con el tiempo.',
   pergunta:'Un recién nacido expuesto al VHB recibe inmunoglobulina específica y vacuna. ¿Qué aporta cada una, respectivamente?',opcoes:['Protección inmediata transitoria y respuesta propia con memoria','Memoria propia y anticuerpos de acción inmediata','Dos fuentes de anticuerpos ya formados, sin memoria'],correta:0,
   porque:'La inmunoglobulina transfiere anti-HBs que se degradan con el tiempo. El HBsAg vacunal estimula la respuesta del recién nacido.'},
  {nome:'Placenta',texto:'La IgG materna atraviesa la placenta. El feto recibe protección pasiva natural por anticuerpos producidos por la madre.',
   pergunta:'Una madre vacunada tiene IgG específica. Su bebé también tiene esa IgG al nacer, antes de vacunarse. ¿Qué interpretás?',opcoes:['Demuestra inmunización activa del bebé durante la gestación','Puede reflejar transferencia placentaria sin memoria propia del bebé','Indica que la IgA de la leche se convirtió en IgG fetal'],correta:1,
   porque:'La IgG materna atraviesa la placenta. Es inmunidad pasiva natural y su detección aislada no demuestra producción propia del bebé.'}
 ],desenho:proteccion
};
export default [hepatitisB,hepatitisAC,vih,inmunidad,genesVIH];
