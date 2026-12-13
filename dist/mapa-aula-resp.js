// Esquemas de estudio. Cada dibujo se reconstruye desde la misma fase para
// poder recorrerlo en ambos sentidos, incluso con la reproducción pausada.
const menta='#79edd0',oro='#ffca72',azul='#8cbeff',coral='#ff8993',claro='#eff7ff',tinta='#101e34',guia='#415979';
const paleta=[menta,oro,coral,azul];
function fase(t,a=0,b=1){
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
const unir=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const punto=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const linea=(d,c,w=3,f='none')=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const trazo=(d,c,w,q)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" pathLength="100" stroke-dasharray="100 110" stroke-dashoffset="${100*(1-q)}" stroke-linecap="round"/>`;
const rotulo=(x,y,s,c=claro,size=17)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="650" fill="${c}">${s}</text>`;
const mover=(x,y,arte)=>`<g transform="translate(${x} ${y})">${arte}</g>`;
const zona=(paso,arte)=>`<g data-passo="${paso}">${arte}</g>`;
const cuadro=(x,y,w,h,c,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${f}" stroke="${c}" stroke-width="1.6"/>`;

function influenza(i,t){
  return unir(3,j=>{
    const activo=i===j, color=paleta[j], n=j===2?7:8;
    const centro=82+158*j, q=activo?fase(t,0,.7):1;
    const espigas=unir(12,k=>{
      const alto=-45-11*q;
      return `<g transform="rotate(${k*30})">`+linea('M0 -45V'+alto,color,3)+
       (j===2?punto(0,alto,4,color):k%3?linea('M-3 '+alto+'h6',color,5):punto(0,alto,4,claro))+'</g>';
    });
    const segmentos=unir(n,k=>{
      const x=(k%4-1.5)*13+(n===7&&k>=4?6.5:0),y=k<4?-25:5;
      const fr=activo?fase(t,.065*k,.46+.065*k):1;
      return trazo(`M${x} ${y}q-5 6 0 11t0 10`,k%2?claro:color,4,fr);
    });
    return zona(j,mover(centro,103,
      cuadro(-74,-91,148,208,activo?color:guia,activo?'#1d3650':'#132640')+
      rotulo(0,-62,'Influenza '+['A','B','C'][j],color,18)+
      mover(0,6,espigas+punto(0,0,47,color)+punto(0,0,42,'#18263e')+segmentos)+
      rotulo(0,90,n+' segmentos',activo?claro:'#b5c8de',16)
    ));
  });
}
function vias(i,t){
  const q=fase(t,0,.88);
  const ramas=['M135 49Q94 80 53 125','M135 49Q176 80 217 125'];
  const pares=['M92 84L55 83M75 101L77 139M55 123L35 139','M178 84L215 83M195 101L193 139M215 123L235 139'];
  const vias=ramas.concat(pares);
  const nariz='M86 39Q94 12 118 15Q138 17 135 43V51',abajo=ramas[0];
  const destinos=['M85 39Q94 12 118 15', 'M118 15Q138 17 135 43V51',abajo+'L35 139',ramas[1]+'L235 139'];
  const nombres=['Rinovirus','Parainfluenza','VSR y hMPV','SARS-CoV-2'];
  const sitios=['Nariz','Laringe','Bronquiolos','Vía inferior'];
  return linea('M115 60C77 34 8 90 16 174Q20 196 53 180L113 159Q129 147 122 81Z',coral,3,'#773954')+
   linea('M155 60C193 34 262 90 254 174Q250 196 217 180L162 158Q183 138 150 126L148 81Z',coral,3,'#773954')+
   linea(nariz,'#558bb7',18)+linea(nariz,'#d0edfc',10)+
   vias.map((p,k)=>linea(p,'#af4b62',k<2?17:11)+linea(p,claro,k<2?10:5)).join('')+
   trazo(destinos[i],paleta[i],7,q)+
   [[99,22],[135,46],[36,139],[234,139]].map(([x,y],j)=>zona(j,
    punto(x,y,20,'transparent')+punto(x,y,j===i?9+4*q:7,paleta[j])+punto(x,y,3,tinta))).join('')+
   rotulo(134,215,'Sitios de ejemplo','#c3d4eb',16)+
   nombres.map((nombre,j)=>zona(j,mover(277,9+j*56,
    cuadro(0,0,194,50,j===i?paleta[j]:guia,j===i?'#24415b':'#132640')+
    rotulo(97,21,nombre,paleta[j])+rotulo(97,41,sitios[j],claro,16)))).join('');
}
function varicela(i,t){
  const comparar=i===3;
  function torso(banda,activo){
    const sitios=banda
     ?[[8,99],[14,103],[16,96],[23,99],[24,92],[29,96],[33,89]]
     :[[-11,76],[23,95],[-25,119],[12,65],[-30,66],[30,73],[7,111],[-20,93],[19,131],[-9,130],[38,83],[-43,82],[0,89],[29,112]];
    const paso=activo?fase(t,0,.52):1;
    return linea('M-14 46V52Q-17 57 -39 61Q-55 65 -58 105L-45 109L-37 82Q-36 113 -31 137H31Q36 113 37 82L45 109L58 105Q55 65 39 61Q17 57 14 52V46',azul,2,'#31597a')+
      '<path d="M0 54V137" stroke="#aac5dd" stroke-width="1.5" stroke-dasharray="4 5"/>'+
      (banda?trazo('M6 101Q19 101 33 91','#a45670',14,paso):'')+
      sitios.map(([x,y],k)=>{
        const d=k*.58/sitios.length,q=activo?fase(t,d+.1,d+.41):1;
        return punto(x,y,4*q,coral)+((banda||k%3===0)?punto(x,y,2*q,claro):'');
      }).join('');
  }
  const nervio=linea('M-50 74Q-24 60 -19 88L2 90Q24 90 52 68M1 90Q29 91 53 112M-19 88L-39 120',oro,5)+
    (i===1?trazo('M-10 58a32 32 0 1 1 -.1 0',menta,3,fase(t,0,.8)):'')+
    punto(-10,90,26,'#b57745')+punto(-10,90,17,oro)+punto(-10,90,10,tinta)+
    trazo('M-10 84a6 6 0 1 1 -.1 0',menta,2.5,i===1?fase(t):1)+
    (i===2?trazo('M10 90Q25 90 52 68',claro,5,fase(t,0,.5)):'');
  return ['Varicela','Latencia','Zóster'].map((titulo,k)=>{
    const activo=i===k||comparar&&k!==1;
    return zona(k,mover(81+k*159,0,
      cuadro(-74,9,148,173,activo?paleta[k]:guia,activo?'#1d3650':'#132640')+
      rotulo(0,33,titulo,paleta[k],18)+
      (k===1?nervio:torso(k===2,activo))+
      rotulo(0,165,['Generalizada','Ganglio','Unilateral'][k],activo?claro:'#b5c8de',16)));
  }).join('')+zona(3,cuadro(7,191,466,38,comparar?menta:guia,'#163449')+
    rotulo(240,216,comparar?'Prurito difuso   ·   Dolor en banda':'Contraste de los dos patrones',comparar?claro:menta));
}
function herpes(i,t){
  const ramas=['M151 91Q189 37 227 37','M157 101H227','M151 115Q190 164 227 164'];
  const nombres=['HSV-1 · HSV-2 · VVZ','CMV · HHV-6 · HHV-7','EBV · HHV-8'];
  const ramasDibujo=ramas.map((d,j)=>{
    const resalta=i===j||i===3&&j===0;
    const c=paleta[j],y=[37,101,164][j];
    return linea(d,guia,5)+(resalta?trazo(d,c,6,fase(t,0,.47)):'')+
     zona(j,mover(217,y-25,cuadro(0,0,250,50,resalta?c:guia,resalta?'#213e58':'#142844')+
      rotulo(23,32,['α','β','γ'][j],c,24)+rotulo(139,31,nombres[j],resalta?claro:'#c3d4eb',16)));
  }).join('');
  const capsula=mover(90,101,
    unir(14,j=>`<g transform="rotate(${j*360/14})">`+linea('M0 -55V-68M-4 -68H4',azul,4)+'</g>')+
    punto(0,0,58,'#315c8c')+punto(0,0,51,'#243f65')+
    linea('M0 -44L39 -22V22L0 44L-39 22V-22Z',azul,3,tinta)+
    linea('M-27 14C-8 -39 8 39 27 -14',menta,4)+linea('M-27 -14C-8 39 8 -39 27 14',oro,4));
  if(i===3)return capsula+rotulo(90,205,'VVZ',azul,18)+
    zona(0,cuadro(188,12,266,43,menta,'#193c45')+rotulo(321,40,'α · Varicela-zóster',menta,18))+
    linea('M253 121Q274 72 323 103L353 124M301 122L306 156M330 107L354 83',oro,5)+
    punto(301,117,24,'#b77b49')+punto(301,117,12,oro)+punto(301,117,6,tinta)+
    rotulo(284,186,'Ganglio sensitivo',claro,16)+
    linea('M418 86Q442 113 418 160',coral,21)+
    linea('M323 116Q359 148 408 110',oro,6)+
    trazo('M301 117Q315 114 323 116Q359 148 408 110',claro,5,fase(t,0,.72))+
    unir(4,k=>punto(427+6*(k%2),107+k*12,5*fase(t,.6+.045*k,.83+.05*k),claro))+
    rotulo(420,186,'Piel',coral,16);
  return ramasDibujo+capsula+rotulo(90,204,'ADN doble',azul)+
    zona(3,cuadro(218,195,249,35,guia,'#142844')+rotulo(342,218,'VVZ · Reactivación',menta,16));
}
function ebv(i,t){
  const x=[149,228,308,405],fin=x[i],u=146+(fin-146)*fase(t,0,.88);
  const estados=[[0,0,0],[1,1,0],[0,1,1],[0,1,1]];
  const marcadores=['VCA IgM','VCA IgG','EBNA IgG'];
  const nombres=['Antes','Aguda','Meses','Años'];
  return rotulo(240,24,'Anticuerpos · perfiles típicos','#c5d5eb',17)+
   cuadro(fin-34,34,68,159,azul,'#213953')+
   marcadores.map((m,j)=>rotulo(63,68+j*52,m,paleta[j])+
    linea('M130 '+(62+52*j)+'H442',guia,2)).join('')+
   linea('M'+u+' 41V187',azul,2)+
   x.map((centro,k)=>zona(k,cuadro(centro-35,34,70,193,'transparent','transparent')+
    unir(3,j=>{
       const si=estados[k][j],y=62+j*52, c=si?paleta[j]:'#6682a5';
       const r=i===k?14+4*fase(t,.25+.16*j,.55+.16*j):13;
       return punto(centro,y,r,c)+linea('M'+(centro-6)+' '+y+'h12'+(si?'m-6 -6v12':''),tinta,3);
    })+rotulo(centro,217,nombres[k],i===k?claro:'#b1c6e3',16))).join('');
}
function ojo(i,t){
  const q=fase(t,0,.86);
  const ojo=zona(0,linea('M20 113Q122 0 239 113Q126 228 20 113Z',coral,6,'#dbebef')+
    (i===0?['M24 113L57 101L67 106M55 102L62 89','M227 110L200 118L191 109M207 115L202 125','M47 137L70 136L79 143'].map(d=>trazo(d,'#dc566b',3,q)).join(''):''))+
   zona(1,punto(129,113,52,'#316b94')+punto(129,113,45,'#6fcdc1')+
   unir(24,k=>`<g transform="rotate(${k*15} 129 113)">`+linea('M129 72v12','#2e8b94',2)+'</g>')+
   punto(129,113,25,tinta)+punto(115,94,7,claro)+
   (i===1?trazo('M107 138L124 117L128 106L148 90',oro,4,q)+
    trazo('M124 117L144 116L153 125M128 106L121 100M138 98L150 103',oro,3,fase(t,.34,1)):''));
  const fondo=zona(2,punto(372,113,78,i===2?coral:guia)+punto(372,113,72,'#85334d')+
    linea('M407 106Q347 56 322 103M407 105Q362 181 324 132M375 138Q385 160 373 171M382 89L362 62','#f59787',4)+punto(405,104,12,oro)+
    (i===2?unir(6,k=>punto(334+k*7,118+Math.sin(k)*7,7*fase(t,k*.1,k*.1+.46),claro)):'')+
    rotulo(372,218,'Retina',i===2?coral:claro));
  return ojo+fondo+zona(0,cuadro(7,194,123,36,i===0?menta:guia,'#183044')+rotulo(69,218,'Conjuntiva',i===0?menta:claro))+
   zona(1,cuadro(139,194,105,36,i===1?oro:guia,'#183044')+rotulo(191,218,'Córnea',i===1?oro:claro));
}

const paso=(nome,texto,pergunta,opcoes,correta,porque)=>({nome,texto,pergunta,opcoes,correta,porque});
const resp='GP Cursada, pp. 125–144', herpesFuente='GP Cursada, pp. 193–211';
const cdc='https://www.cdc.gov/';
export default [
 {
  id:'influenza',titulo:'Influenza A, B y C',tipos:['viral'],
  termos:['influenza','gripe','influenza a','influenza b','influenza c','orthomyxoviridae','h1n1','h3n2','hemaglutinina','neuraminidasa','neuraminidase'],
  fichas:['influenza-a','influenza-b','influenza-c'],prova:[],fonte:resp,
  urls:[cdc+'flu/es/about/tipos-virus-influenza.html',cdc+'flu/php/viruses/change.html','https://ictv.global/report_9th/RNAneg/Orthomyxoviridae'],
  desenho:influenza,passos:[
   paso('Tipo A','Influenza A tiene ARN monocatenario de polaridad negativa. Sus ocho segmentos se representan en dos filas.',
    'En la vigilancia de influenza A aparece de golpe una hemaglutinina de un subtipo nuevo para la población. ¿Qué proceso y qué consecuencia son posibles?',['Deriva antigénica con un nuevo linaje B','Salto antigénico con potencial pandémico','Salto antigénico que garantiza una pandemia'],1,
    'El cambio brusco de subtipo en A es un salto o shift. El riesgo de pandemia depende también de la transmisión sostenida entre personas.'),
   paso('Tipo B','Influenza B comparte con A los ocho segmentos y la circulación estacional. En B se distinguen linajes.',
    'En varias temporadas cambian gradualmente los antígenos de influenza A y B sin aparecer un nuevo subtipo. ¿Cómo lo explicás?',['Salto en ambos tipos por cambios puntuales','Deriva exclusiva de A y salto en B','Deriva antigénica en ambos tipos'],2,
    'La deriva o drift acumula cambios pequeños en antígenos de A y B. Puede favorecer reinfecciones y motiva revisar la composición vacunal.'),
   paso('Tipo C','Contá las barras de la segunda fila. En influenza C hay tres abajo y cuatro arriba. La proteína de superficie característica es HEF.',
    'Se informa un virus de la gripe con ARN negativo, una glucoproteína HEF y sin HA y NA separadas. Entre A, B y C, ¿qué tipo y segmentación encajan?',['C, con siete segmentos','B, con ocho segmentos','A, con siete segmentos'],0,
    'En influenza C se cuentan siete segmentos y se encuentra HEF. A y B tienen ocho segmentos y glucoproteínas HA y NA separadas.')
  ]
 },
 {
  id:'respiratorios',titulo:'Virus y vías respiratorias',tipos:[],
  termos:['rinovirus','rhinovirus','parainfluenza','crup','croup','laringotraqueobronquitis','laringotraqueobronquite','bronquiolitis','bronquiolite','vsr','vrs','rsv','metapneumovirus','hmpv','sincicial','sars-cov-2','covid-19','coronavirus'],
  fichas:['rinovirus','parainfluenza-1','virus-sincicial-respiratorio','metapneumovirus-humano','sars-cov-2'],prova:[],fonte:resp,
  urls:[cdc+'rhinoviruses/about/',cdc+'parainfluenza/about/index.html',cdc+'rsv/infants-young-children/',cdc+'human-metapneumovirus/about/',cdc+'covid/about/'],
  desenho:vias,passos:[
   paso('Resfrío','El rinovirus es una causa frecuente del resfrío común. El sitio resaltado es un ejemplo y varios virus pueden dar síntomas parecidos.',
    'Dos convivientes tienen rinorrea y odinofagia leves. ¿Qué conclusión integra la frecuencia de los agentes y el valor diagnóstico del cuadro?',['Rinovirus es frecuente, pero los síntomas no lo confirman','La rinorrea distingue rinovirus de coronavirus estacionales','La ausencia de fiebre descarta una causa viral'],0,
    'El rinovirus es la causa más frecuente de resfrío. Otros virus respiratorios pueden dar un cuadro clínico muy similar.'),
   paso('Crup','Los virus parainfluenza se asocian al crup infantil. La inflamación de la vía aérea superior puede producir tos perruna y estridor.',
    'Un nene tiene tos perruna, disfonía y estridor inspiratorio. ¿Qué par de agente y localización explica mejor el ruido?',['VSR e inflamación de bronquiolos','Parainfluenza 1 y edema subglótico','Influenza B y ocupación de alvéolos'],1,
    'El estrechamiento subglótico del crup produce estridor. La obstrucción de bronquiolos se asocia más con sibilancias.'),
   paso('Bronquiolitis','El virus sincicial respiratorio (VSR) y el metapneumovirus humano (hMPV) pueden afectar los bronquiolos en lactantes.',
    'En un lactante con bronquiolitis, ¿qué dos agentes del diagnóstico diferencial comparten la familia Pneumoviridae?',['VSR y parainfluenza 1','Metapneumovirus e influenza B','VSR y metapneumovirus humano'],2,
    'VSR y hMPV pueden afectar los bronquiolos y pertenecen a Pneumoviridae. La similitud clínica con otros virus no implica la misma familia.'),
   paso('COVID-19','SARS-CoV-2 puede producir desde síntomas de vías altas hasta neumonía. La zona iluminada representa un posible compromiso pulmonar.',
    'Un cuadro por SARS-CoV-2 pasa de rinorrea a neumonía con hipoxemia. ¿Qué lesión explica mejor la caída de la oxigenación?',['Inflamación alveolar que altera el intercambio gaseoso','Edema nasal que reduce el sentido del olfato','Inflamación laríngea aislada que provoca disfonía'],0,
    'El compromiso alveolar dificulta la oxigenación. Los síntomas de vías altas por sí solos no explican bien una neumonía con hipoxemia.')
  ]
 },
 {
  id:'varicela',titulo:'Varicela y herpes zóster',tipos:[],
  termos:['varicela','varicella','catapora','varicela-zoster','varicella-zoster','zoster','herpes zoster','culebrilla','cobreiro','vvz','vzv','dermatoma','neuralgia posherpetica'],
  fichas:['varicela-zoster'],prova:[],fonte:herpesFuente,
  urls:[cdc+'chickenpox/hcp/clinical-signs/index.html',cdc+'chickenpox/hcp/clinical-overview/index.html',cdc+'pinkbook/hcp/table-of-contents/chapter-23-zoster.html',cdc+'shingles/hcp/clinical-signs/index.html'],
  desenho:varicela,passos:[
   paso('Primoinfección','La varicela clásica da una erupción generalizada con picazón. En la misma zona pueden coexistir manchas, vesículas y costras.',
    'En un chico sin inmunidad previa aparecen vesículas nuevas junto a costras en tronco y cara. ¿Qué mecanismo explica la mezcla de estadios?',['Reactivación simultánea limitada a un dermatoma','Una única erupción con lesiones sincrónicas','Brotes sucesivos durante la primoinfección por VVZ'],2,
    'En la varicela clásica, los brotes sucesivos producen lesiones de edades distintas en una misma zona y se distribuyen por varias regiones.'),
   paso('Latencia','Cuando cede la varicela, el virus varicela-zóster (VVZ) puede persistir en neuronas de ganglios sensitivos sin erupción visible.',
    'Tras una varicela en la infancia, un adulto desarrolla dolor y vesículas en una franja del tórax. ¿Qué sitio de persistencia explica esa distribución?',['Neuronas de ganglios sensitivos','Linfocitos B de ganglios linfáticos','Células epiteliales del sitio de la primera lesión'],0,
    'El VVZ persiste en neuronas sensitivas. Al reactivarse puede dar una erupción en el territorio cutáneo de ese nervio.'),
   paso('Reactivación','El herpes zóster suele dar vesículas agrupadas en uno o dos dermatomas vecinos. El dolor puede preceder a las lesiones.',
    'Un adulto con antecedente de varicela tiene dolor unilateral antes de la erupción. ¿Qué combinación apoya un zóster típico?',['Nueva primoinfección y brotes bilaterales','Reactivación ganglionar y vesículas que respetan la línea media','Viremia persistente y erupción simétrica'],1,
    'El dolor puede preceder a las vesículas. La reactivación del VVZ da una erupción en uno o dos dermatomas vecinos, generalmente unilateral.'),
   paso('Diferencial','Compará la distribución y el síntoma predominante. Son pistas de cuadros típicos. En personas inmunosuprimidas el zóster puede ser diseminado.',
    'Un chico susceptible tiene contacto directo con vesículas de zóster de un familiar. Si adquiere VVZ, ¿qué cuadro se espera primero y por qué?',['Varicela, porque es su primoinfección','Zóster, porque recibe virus reactivado','Zóster, porque la vía de exposición es cutánea'],0,
    'El contacto puede transmitir VVZ. El susceptible desarrolla varicela como primoinfección. El zóster requiere que el virus ya esté latente.')
  ]
 },
 {
  id:'herpesvirus',titulo:'Herpesvirus y latencia',tipos:['dna'],
  termos:['herpesvirus','herpes','herpesviridae','herpes simple','herpes simples','hsv-1','hsv-2','vhs-1','vhs-2','hhv-6','hhv-7','hhv-8','kaposi','roseola'],
  fichas:['herpes-simple-1','herpes-simple-2','herpesvirus-humano-6','herpesvirus-humano-7','herpesvirus-humano-8'],prova:[],fonte:herpesFuente,
  urls:['https://www.ncbi.nlm.nih.gov/sites/books/NBK8157/','https://www.msdmanuals.com/es/professional/enfermedades-infecciosas/virus-herpes/generalidades-sobre-las-infecciones-por-virus-herpes',cdc+'pinkbook/hcp/table-of-contents/chapter-23-zoster.html'],
  desenho:herpes,passos:[
   paso('Alfa','HSV-1, HSV-2 y varicela-zóster (VVZ) son alfaherpesvirus. Tienen ADN de doble cadena y pueden quedar latentes en ganglios sensitivos.',
    'Te piden tres herpesvirus de una subfamilia que puedan permanecer latentes en ganglios sensitivos. ¿Qué terna elegís?',['HSV-1, HSV-2 y CMV','HSV-1, HSV-2 y VVZ','VVZ, VEB y HHV-8'],1,
    'Los tres son alfaherpesvirus con latencia neuronal. El CMV pertenece a beta y el VEB y HHV-8 a gamma.'),
   paso('Beta','El citomegalovirus (CMV) y los herpesvirus humanos 6 y 7 pertenecen al grupo beta. El HHV-6B es una causa típica de roséola.',
    'Un lactante tiene fiebre alta que cede al aparecer un exantema. ¿Qué agente típico de roséola y qué par de su misma subfamilia asociás?',['HHV-6B junto a HSV-1 y HSV-2','HHV-7 junto a VEB y HHV-8','HHV-6B junto a CMV y HHV-7'],2,
    'El HHV-6B es una causa típica de roséola. Con CMV y HHV-7 integra el grupo beta. La primera opción mezcla beta con alfa.'),
   paso('Gamma','Epstein-Barr (EBV) y HHV-8 son gammaherpesvirus. Recordá dos asociaciones distintas, mononucleosis por EBV y sarcoma de Kaposi por HHV-8.',
    'Al comparar mononucleosis por VEB y sarcoma de Kaposi, ¿qué virus vinculás al segundo cuadro y qué comparte con el primero?',['HHV-8, ambos son gammaherpesvirus','HHV-7, ambos son betaherpesvirus','HHV-8, ambos son alfaherpesvirus'],0,
    'HHV-8 se asocia con el sarcoma de Kaposi. Pertenece a gamma junto con el VEB, aunque sus manifestaciones clínicas difieren.'),
   paso('Reactivación','La primoinfección por VVZ causa varicela. El virus queda latente en ganglios sensitivos. Su reactivación puede causar herpes zóster.',
    'Una persona tiene herpes labial recurrente y otra tuvo zóster. ¿Qué explica que ambos cuadros puedan reaparecer sin una nueva exposición?',['Viremia continua entre episodios','Persistencia neuronal y reactivación local','Persistencia en linfocitos B circulantes'],1,
    'HSV-1 y VVZ pueden quedar latentes en ganglios sensitivos. La reactivación explica las recurrencias labiales o el zóster.')
  ]
 },
 {
  id:'ebv',titulo:'Epstein-Barr y anticuerpos',tipos:[],
  termos:['ebv','veb','epstein-barr','epstein barr','mononucleosis','mononucleose','vca','ebna','monotest','monospot','heterofilos'],
  fichas:['epstein-barr'],prova:[],fonte:herpesFuente,
  urls:[cdc+'epstein-barr/php/laboratories/'],
  desenho:ebv,passos:[
   paso('Sin contacto','Cada columna muestra un perfil orientativo. Antes de la primera infección no se esperan anticuerpos contra VCA ni EBNA.',
    'Sin síntomas, una persona tiene VCA IgM, VCA IgG y EBNA IgG negativas tras un contacto reciente. ¿Qué conclusión es prudente?',['Descarta toda infección adquirida en ese contacto','Demuestra una infección pasada con IgG ya perdida','Sugiere susceptibilidad, pero el control podría ser precoz'],2,
    'La ausencia de anticuerpos contra VCA sugiere susceptibilidad. Un contacto muy reciente puede preceder a la aparición de anticuerpos.'),
   paso('Fase aguda','La IgM contra VCA aparece temprano y suele desaparecer en cuatro a seis semanas. La IgG contra VCA también puede aparecer en la fase aguda.',
    'Un chico con faringitis y adenopatías tiene Monotest negativo, VCA IgM e IgG positivas y EBNA IgG negativa. ¿Cómo lo interpretás?',['Primoinfección probable pese al Monotest negativo','Infección pasada porque ya aparece VCA IgG','Primoinfección descartada porque falta EBNA IgG'],0,
    'Los anticuerpos heterófilos pueden faltar en niños. VCA IgM con EBNA IgG negativa apoya primoinfección y VCA IgG puede aparecer temprano.'),
   paso('Meses después','La IgG contra EBNA suele aparecer entre dos y cuatro meses después del inicio de los síntomas. La IgG contra VCA persiste.',
    'Al inicio hubo VCA IgM e IgG positivas y EBNA IgG negativa. En una evolución típica, ¿qué cambio esperarías a los cuatro meses?',['Desaparición de ambas anti-VCA sin aparición de EBNA IgG','Pérdida de VCA IgM, persistencia de VCA IgG y aparición de EBNA IgG','Persistencia de VCA IgM aislada con pérdida de VCA IgG'],1,
    'La VCA IgM suele desaparecer en cuatro a seis semanas. La EBNA IgG suele surgir en dos a cuatro meses y la VCA IgG persiste.'),
   paso('Años después','La IgG contra VCA y la IgG contra EBNA pueden persistir de por vida. Una columna igual a la anterior no permite fechar la infección.',
    'Un año después de una mononucleosis hay fatiga, VCA IgG alta y EBNA IgG positiva, sin VCA IgM. ¿Qué permite concluir la serología?',['La IgG alta demuestra que la fatiga se debe al VEB','La EBNA IgG confirma reactivación sintomática','Es compatible con infección pasada sin demostrar la causa de la fatiga'],2,
    'La VCA IgG y la EBNA IgG pueden persistir de por vida. Incluso títulos altos de IgG son insuficientes para atribuir los síntomas actuales al VEB.')
  ]
 },
 {
  id:'oculares',titulo:'Virus y compromiso ocular',tipos:[],
  termos:['ocular','oculares','conjuntivitis','conjuntivite','adenovirus','queratitis','ceratite','citomegalovirus','cmv','retinitis','retinite'],
  fichas:['adenovirus','citomegalovirus','herpes-simple-1'],prova:['oculares'],fonte:'2.º parcial 2025, p. 2, n.º 17 · GP Cursada, pp. 125–144 y 193–211',
  urls:[cdc+'adenovirus/es/about/acerca-del-adenovirus.html','https://www.msdmanuals.com/professional/eye-disorders/corneal-disorders/herpes-simplex-keratitis','https://clinicalinfo.hiv.gov/en/guidelines/hiv-clinical-guidelines-adult-and-adolescent-opportunistic-infections/cytomegalovirus'],
  desenho:ojo,passos:[
   paso('Conjuntiva','Para recordar tres ejemplos de la consigna, ubicá primero la conjuntiva. El adenovirus puede causar conjuntivitis con fiebre y faringitis.',
    'Varios nadadores presentan fiebre, faringitis y conjuntivitis acuosa bilateral. ¿Qué agente explica mejor el brote y el sitio ocular afectado?',['Citomegalovirus','Adenovirus','HSV-1'],1,
    'La asociación de faringitis, fiebre y conjuntivitis en un brote orienta a adenovirus. También puede afectar la córnea.'),
   paso('Córnea','Una lesión corneal ramificada o dendrítica es una pista clásica de queratitis por herpes simple, habitualmente HSV-1.',
    'Un adulto tiene episodios unilaterales de fotofobia y dolor. Se observa una úlcera dendrítica corneal con bulbos terminales. ¿Qué agente es más probable?',['HSV-1','Adenovirus','Virus varicela-zóster'],0,
    'Las dendritas con bulbos terminales sugieren herpes simple. El zóster puede producir seudodendritas de aspecto distinto.'),
   paso('Retina','El disco de la derecha representa el fondo de ojo. El CMV puede causar retinitis en personas con inmunosupresión avanzada.',
    'En una persona con VIH y 32 CD4/µl aparecen moscas volantes y lesiones retinianas blanquecinas con hemorragias. ¿Qué etiología viral priorizás?',['Adenovirus','HSV-1','Citomegalovirus'],2,
    'La inmunosupresión profunda, sobre todo con menos de 50 CD4/µl, y las lesiones de retina orientan a CMV. El sitio por sí solo no basta.')
  ]
 }
];
