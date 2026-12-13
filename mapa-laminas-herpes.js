import {figuraHerpes} from './mapa-laminas-herpes-arte.js';
// Páginas del visor de GP Cursada. Fuentes complementarias en mapa-casos-herpes.js.
// Una única zona por respuesta, también cuando se ocultan los rótulos para practicar.
function zona(i, x, y, texto, color, activa, rotulo, tx, ty, alineacion='middle',dibujo=''){
 const nombre = rotulo ? ', '+texto : '';
 return `<g data-part="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}${nombre}" style="cursor:pointer">
  ${dibujo}
  <circle cx="${x}" cy="${y}" r="27" fill="transparent"/>
  ${activa ? `<circle cx="${x}" cy="${y}" r="23" fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="3 4"/>` : ''}
  <circle cx="${x}" cy="${y}" r="17" fill="#0b1d32" stroke="${color}" stroke-width="2"/>
  <text x="${x}" y="${y+6}" text-anchor="middle" fill="${color}" font-size="17" font-weight="700">${i+1}</text>
  ${rotulo ? `<text x="${tx}" y="${ty}" text-anchor="${alineacion}" fill="${color}" font-size="16" font-weight="600">${texto}</text>` : ''}
 </g>`;
}

function corteVhs(done, active, labels){
 const tinta = i => done[i] ? '#71f4d6' : i===active ? '#ffce88' : '#b9cce7';
 const serie = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
 const capas = [
  ['Envoltura',62,56,120,56,177,97],
  ['Tegumento',458,65,391,65,335,126],
  ['Cápside',62,307,127,307,191,242],
  ['ADN',458,318,413,318,296,196]
 ];
 // Sección esquemática del virión. El tegumento ocupa el espacio entre las dos cubiertas.
 return `<g font-family="system-ui,sans-serif" stroke-linejoin="round">
 <g transform="translate(260 200)">
  <circle r="133" fill="#163849" stroke="${tinta(0)}" stroke-width="2.5"/>
  <circle r="123" fill="${done[1]?'#154940':'#202e4e'}" stroke="#67b6d8" stroke-width="2"/>
  ${serie(80,i=>`<path transform="rotate(${4.5*i})" d="M0 -124 V-132" stroke="#a6deed" stroke-width="3" opacity=".55"/>`)}
  ${serie(24,i=>`<g transform="rotate(${15*i})"><path d="M0 -127 V-148 m-6 1 6 4 6-4" stroke="${tinta(0)}" stroke-width="3.5" stroke-linecap="round" fill="none"/><ellipse cy="-151" rx="7" ry="5" fill="#71aed8" stroke="#b0e6fb"/></g>`)}
  ${serie(58,i=>`<ellipse transform="rotate(${i*137.5}) translate(0 -${94+(i*13)%24}) rotate(${i*47})" rx="${2+i%4}" ry="2" fill="${i%2?'#c7acfa':tinta(1)}" opacity=".78"/>`)}
  <path d="M0 -84 72 -42 72 42 0 84 -72 42 -72 -42Z" stroke="${tinta(2)}" stroke-width="3" fill="${done[2]?'#29756d':'#3e538b'}"/>
  ${serie(6,i=>`<path transform="rotate(${i*60})" d="M0 -84 -29 -50 29 -50Z M-29 -50 0 0 29 -50" fill="${i%2?'#18385c':'#6c7bbc'}" stroke="${tinta(2)}" stroke-width="1.2"/>`)}
  <circle r="49" fill="#101e3b" stroke="#a9beec" stroke-width="2"/>
  <g transform="rotate(-19)" stroke-linecap="round">
   ${serie(13,i=>`<path d="M${i*6-36} ${(12*Math.sin(i*Math.PI/4)).toFixed(1)} V${(-12*Math.sin(i*Math.PI/4)).toFixed(1)}" stroke="#eba8a6" stroke-width="2"/>`)}
   <path d="M-42 12 Q-33 -22 -18 0 T6 0 T30 0 Q37 10 42 10" fill="none" stroke="${done[3] ? tinta(3) : '#ffa78d'}" stroke-width="3"/>
   <path d="M-42 -12 Q-33 22 -18 0 T6 0 T30 0 Q37 -10 42 -10" fill="none" stroke="#ffd79d" stroke-width="3"/>
  </g>
 </g>
 ${capas.map(([texto,x,y,mx,my,u,v],i)=>{
  const d = `M${x} ${y} L${mx} ${my} ${u} ${v}`;
  return `<path d="${d}" fill="none" stroke="#08152a" stroke-width="5"/><path d="${d}" fill="none" stroke="${tinta(i)}" stroke-width="1.8"/><circle cx="${u}" cy="${v}" r="4" fill="${tinta(i)}" stroke="#091423"/>`+
   zona(i,x,y,texto,tinta(i),active===i,labels&&done[i],x,y+43);
 }).join('')}</g>`;
}

// Curvas cualitativas en carriles separados. No representan puntos de corte ni valores individuales.
// CDC, Laboratory Testing for Epstein-Barr Virus, 2024. VCA IgG puede aparecer en la fase aguda.
// https://www.cdc.gov/epstein-barr/php/laboratories/index.html
function anticuerposVeb(done,active,labels){
 // Dos cortes del mismo ejemplo. Los tres puntos de cada columna se leen
 // juntos. Las formas de los puntos permiten distinguir las curvas sin color.
 const filas=[
  ['IgM anti-VCA','M203 115C225 115 216 70 257 70S279 115 317 115H487','#ffb593',70,115],
  ['IgG anti-VCA','M203 197C233 197 222 153 257 153S304 167 342 167H487','#85c9ff',153,167],
  ['IgG anti-EBNA','M203 279H318C355 279 342 235 384 235H487','#cebbff',279,235]
 ];
 const puntos=[
  '<circle r="6"/>',
  '<rect x="-6" y="-6" width="12" height="12" rx="1"/>',
  '<path d="M0 -8 8 0 0 8-8 0Z"/>'
 ];
 const estilo=i=>active===i?'#ffce88':done[i]?'#71f4d6':'#b9cce7';
 const fondo=i=>`<rect x="9" y="${60+i*82}" width="502" height="71" rx="12" fill="${estilo(i)}" fill-opacity="${i===active?.09:.025}" stroke="${estilo(i)}" stroke-opacity="${i===active?.7:.2}"/>`;
 return `<g font-family="system-ui,sans-serif" text-anchor="middle">
  <g fill="#d6e7f4" font-size="17">
   <text x="257" y="28">Semanas</text><text x="353" y="28">Meses</text><text x="453" y="28">Al año</text>
  </g>
  <path d="M203 43H486l-8 -6m8 6 -8 6" fill="none" stroke="#a4bddb" stroke-width="2"/>
  <rect x="233" y="54" width="48" height="244" rx="11" fill="#ffb593" opacity=".08"/>
  <rect x="429" y="54" width="48" height="244" rx="11" fill="#6bedce" opacity=".08"/>
  <path d="M257 54V298M353 54V298M453 54V306" stroke="#7090aa" opacity=".8" stroke-dasharray="3 5"/>
  ${filas.map(([nombre,d,tono,a,b],i)=>{
   const y=95+i*82,ver=done[i]&&labels;
   const descripcion=['asciende y vuelve a la base en semanas','asciende temprano y se mantiene','asciende meses después y se mantiene'][i];
   return `<g data-part="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}${ver?', '+nombre:''}${labels?', '+descripcion:''}">
     ${fondo(i)}
     <path d="M203 ${y+20}H487" stroke="#627b96"/>
     <path d="${d}" stroke="${tono}" stroke-linecap="round" stroke-width="${done[i]?4.5:3}" fill="none"/>
     <g stroke="#091423" stroke-width="1.4" fill="${tono}">
      <g transform="translate(257 ${a})">${puntos[i]}</g><g transform="translate(453 ${b})">${puntos[i]}</g>
     </g>
     <circle cx="41" cy="${y}" r="18" fill="#0d1f32" stroke="${estilo(i)}" stroke-width="2"/>
     ${i===active?`<circle cx="41" cy="${y}" r="25" fill="none" stroke="#ffce88" stroke-dasharray="3 4"/>`:''}
     <text x="41" y="${y+6}" font-size="18" fill="${estilo(i)}" font-weight="700">${i+1}</text>
     ${ver?`<text x="72" y="${y+6}" text-anchor="start" font-size="17" fill="#c6fbec" font-weight="600">${nombre}</text>`:''}
    </g>`;
  }).join('')}
  ${zona(3,41,341,'Infección pasada',estilo(3),active===3,labels&&done[3],72,347,'start',
    fondo(3)+'<text x="490" y="347" text-anchor="end" font-size="17" fill="#c5e3f1">Perfil al año</text>')}
 </g>`;
}

// GP Cursada pp. 197, 201–202 y CDC Pink Book, capítulo 23.
// De izquierda a derecha, distribución, ganglio sensitivo y reactivación.
function varicela(done,active,labels){
 const personas=(x,lesiones)=>`<g transform="translate(${x} 131)" fill="#20445c" stroke="#8bc8db" stroke-width="2.5" stroke-linejoin="round">
   <circle cy="-42" r="28"/>
   <path d="M-15 -18v13L-54 8Q-68 14-69 38l-6 98q0 11 10 11t12-10l11-81 5 69-6 42h86l-6-42 5-69 11 81q2 10 12 10t10-11l-6-98Q68 14 54 8L15-5v-13"/>
   <path d="M0 14V159M-38 20Q-29 53-13 60M38 20Q29 53 13 60" stroke="#8bc8db" stroke-opacity=".6" stroke-dasharray="4 5" fill="none"/>
   ${lesiones.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%2?4:5}" fill="#ea7d82" stroke="#ffce9d" stroke-width="1.7"/>`).join('')}
  </g>`;
 const difusas=[[-9,-47],[11,-33],[21,6],[-19,14],[7,28],[-48,31],[24,45],[57,64],[-25,65],[-7,51],[7,69],[20,84],[-14,102],[-56,85],[13,118],[-24,141],[-2,132],[28,150]];
 const franja=[[7,68],[13,79],[20,66],[23,75],[30,63],[36,72],[35,60]];
 const ganglio=`<g transform="translate(260 194)">
   <ellipse rx="66" ry="78" fill="#122641" stroke="#5a94c3" stroke-dasharray="4 5" stroke-width="2"/>
   <path d="M-61 16Q-37 -6-11 11C13 22 32 1 62 12M-61 27Q-26 7-8 24T62 23" fill="none" stroke="#b38c66" stroke-width="8"/>
   <path d="M-59 14Q-39 -4-10 10T59 10M-5 13V-5M-59 27Q-34 11-9 23T61 22" fill="none" stroke="#ffcd90" stroke-width="3"/>
   <circle cy="-26" r="23" fill="#935d4e" stroke="#ffcd90" stroke-width="3"/>
   <circle cy="-26" r="14" fill="#4d3b75" stroke="#d3b3ff" stroke-width="2"/>
   <circle cy="-26" r="7" fill="none" stroke="#74ead4" stroke-width="3"/>
  </g>`;
 return `<g font-family="system-ui,sans-serif">
  <path d="M123 37H222l-7-5m7 5-7 5M298 37H397l-7-5m7 5-7 5" fill="none" stroke="#85a8d3" stroke-width="2"/>
  ${['Varicela','Latencia','Herpes zóster'].map((nombre,i)=>{
   const x=89+171*i,ver=labels&&done[i],c=active===i?'#ffd59a':done[i]?'#6de9d3':'#a5bfd7';
   return `<g data-part="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}${ver?' · '+nombre:''}">
    <rect x="${x-82}" y="5" height="376" width="164" rx="20" fill="${c}" fill-opacity="${active===i?.08:.01}" stroke="${c}" stroke-opacity="${active===i?1:.18}"/>
    ${i===1?ganglio:personas(x,i===0?difusas:franja)}
    <circle cx="${x}" cy="37" r="19" fill="#10213b" stroke="${c}" stroke-width="2"/>
    <text x="${x}" y="44" text-anchor="middle" font-size="20" font-weight="700" fill="${c}">${i+1}</text>
    ${ver?`<text x="${x}" y="348" font-size="19" font-weight="600" text-anchor="middle" fill="#c6fbec">${nombre}</text>`:'<path d="M'+(x-54)+' 348h108" stroke="#6e92b2" stroke-dasharray="4 5" stroke-width="2"/>'}
   </g>`;
  }).join('')}
 </g>`;
}

export const laminas=[
 {
  id:'vhs1-virion',tema:'herpes-simple-1',titulo:'VHS-1 · Corte del virión',
  fuente:'GP Cursada · pp. 193–195 · 2.º parcial 2025, p. 10, n.º 84 · ICTV, Orthoherpesviridae',
  claves:['VHS-1','HSV-1','VHS1','HSV1','herpes simple 1','herpes simple tipo 1','VP16','tegumento','VHH1','HHV1','VHH-1','HHV-1','herpes labial'],tipo:'capas',dibujar:corteVhs,
  partes:[
   ['Envoltura|envoltura viral|envoltura lipídica|envoltura lipoproteica|membrana viral','Glucoproteínas|glicoproteínas|glucoproteínas de superficie|glicoproteínas de superficie|glicoproteínas virales|glucoproteínas virales','¿Qué capa externa rodea al virión?','¿Qué proteínas con azúcares sobresalen de ella?','Pensá en la membrana externa y sus espículas.','virus'],
   ['Tegumento|tegumento viral','VP16|VP-16|proteína VP16|proteína VP-16|proteína viral 16','¿Qué capa ocupa el espacio entre la membrana y la cubierta del genoma?','¿Qué proteína de esa capa activa los genes alfa del VHS-1?','El virión ya lleva este regulador al ingresar.','proteina'],
   ['Cápside|cápside viral|cápside proteica','Icosaédrica|icosaédrico|icosaedro|simetría icosaédrica|cúbica|simetría cúbica','¿Qué cubierta proteica rodea el material genético?','¿Qué simetría presenta?','Su geometría se representa con caras triangulares.','escudo'],
   ['ADN|DNA|ADN viral|ADN de doble cadena|ADN bicatenario|ADN bicatenario lineal','Bicatenario lineal|lineal bicatenario|doble cadena lineal|lineal de doble cadena|doble hebra lineal|de doble cadena lineal|dos cadenas lineales|dos hebras lineales|dos hebras lineal|2 hebras lineales|dos y lineal|2 y lineal|ADN bicatenario lineal|ADN de doble cadena lineal','¿Qué ácido nucleico hay en el virión?','¿Cuántas hebras tiene y cómo es su forma en la partícula?','Diferenciá el genoma empaquetado de su forma en latencia.','genoma']
  ]
 },
 {
  id:'vhs2-recurrencia',tema:'herpes-simple-2',titulo:'VHS-2 · Del brote a la recurrencia',
  fuente:'GP Cursada · pp. 197, 199–200 · CDC, Herpes genital · PMC2192722',
  claves:['VHS-2','HSV-2','VHS2','HSV2','herpes simple 2','herpes simple tipo 2','herpes genital','ganglios sacros','VHH2','HHV2','VHH-2','HHV-2'],tipo:'ciclo',
  partes:[
   ['Vesículas|vesícula|vesículas serosas|vesículas agrupadas','En ramillete|ramillete|agrupadas|en racimo|en grupos|en racimos|agrupación en ramillete','¿Cómo se llaman las pequeñas lesiones genitales con líquido antes de ulcerarse?','¿Cómo suelen disponerse entre sí?','Pensá en la lesión elemental y en el patrón del conjunto.','piel'],
   ['Latencia|latencia viral|infección latente','Ganglios sacros|ganglio sacro|ganglios sensitivos sacros|ganglios sacros sensitivos|ganglios sensitivos del sacro|ganglios sacros dorsales','¿En qué estado persiste el genoma sin producir viriones?','¿En qué ganglios suele persistir tras la infección genital?','Ubicá la región de la columna que corresponde a esa zona.','nucleo'],
   ['Reactivación|reactivación viral|reactivación del virus','Neuronas sensitivas|neuronas sensoriales|neurona sensitiva|neurona sensorial|neuronas de los ganglios sensitivos','¿Qué proceso viral puede dar lugar a otro brote?','¿En qué tipo de célula nerviosa se inicia?','Recordá las células que transmiten señales desde la piel.','celula']
  ]
 },
 {
  id:'vvz-fases',tema:'varicela-zoster',titulo:'VVZ · Dos cuadros, un virus',
  fuente:'GP Cursada · pp. 197, 201–202 · 2.º parcial 2025, p. 4, n.º 38 · CDC, Pink Book, cap. 23',dibujar:varicela,
  claves:['VVZ','VZV','varicela','herpes zóster','zóster','culebrilla','dermatoma','VHH3','HHV3','VHH-3','HHV-3','zóster oftálmico'],tipo:'serie',
  partes:[
   ['Varicela|varicela primaria','Generalizada|generalizado|difusa|diseminada|en todo el cuerpo|distribución generalizada','¿Qué cuadro exantemático produce la primoinfección típica?','¿Cómo se distribuye la erupción por el cuerpo?','Pueden coexistir máculas, vesículas y costras.','piel'],
   ['Latencia|latencia viral|infección latente','Ganglios sensitivos|ganglios sensoriales|ganglios de la raíz dorsal|ganglios de las raíces dorsales|ganglios dorsales sensitivos|ganglios dorsales|ganglio trigémino|ganglio del trigémino|ganglio sensitivo','¿Cómo se llama el período de persistencia silenciosa?','¿En qué ganglios puede persistir el virus?','Pensá en las neuronas que reciben información de la piel.','tiempo'],
   ['Herpes zóster|zóster|culebrilla','Dermatoma|un dermatoma|dermatomas|dermatoma unilateral|uno o dos dermatomas|dermatomas adyacentes','¿Qué cuadro puede producir la reactivación con dolor y vesículas unilaterales?','¿Cómo se llama el territorio cutáneo de una raíz sensitiva?','La franja suele respetar la línea media.','persona']
  ]
 },
 {
  id:'cmv-vinculos',tema:'citomegalovirus',titulo:'CMV · Tres contextos clínicos',
  fuente:'GP Cursada · pp. 204–206 · CDC, CMV congénito y serología, 2024–2025',
  claves:['CMV','citomegalovirus','CMV congénito','citomegalovirus congénito','VHH-5','HHV-5','retinitis por CMV'],tipo:'arbol',
  partes:[
   ['Seroconversión|seroconversión de IgG|seroconversión IgG','Primoinfección|infección primaria|primoinfección reciente|infección primaria reciente|primoinfección por CMV','En un adulto, ¿cómo se llama el paso de IgG específica negativa a positiva?','¿Qué tipo de infección respalda ese cambio documentado?','Interesa el cambio entre dos momentos.','anticuerpo'],
   ['Infección congénita|CMV congénito|citomegalovirus congénito|congénita|infección intrauterina','Hipoacusia|sordera|pérdida de audición|pérdida auditiva|hipoacusia neurosensorial|déficit auditivo','¿Cómo se clasifica la infección adquirida por el feto a través de la placenta?','¿Qué secuela auditiva puede aparecer incluso después del nacimiento?','Recordá el sentido que explora el tamizaje auditivo.','placenta'],
   ['Retinitis|retinitis por CMV|retinitis por citomegalovirus','Reactivación|reactivación viral|reactivación del CMV|reactivación de la infección','En inmunodepresión avanzada, ¿qué inflamación del fondo del ojo se asocia al CMV?','Si ya había infección latente, ¿qué proceso explica el episodio?','Pensá en el tejido que capta la luz.','ojo']
  ]
 },
 {
  id:'vhh6-infancia',tema:'herpesvirus-humano-6',titulo:'VHH-6 · Secuencia en la infancia',
  fuente:'GP Cursada · pp. 198, 209–210 · Manual MSD, Roséola de la lactancia',
  claves:['VHH-6','HHV-6','HHV6','VHH6','VHH-6B','HHV-6B','herpesvirus humano 6','roséola','exantema súbito','sexta enfermedad'],tipo:'serie',
  partes:[
   ['Fiebre alta|fiebre|fiebre elevada','Convulsión febril|convulsiones febriles|crisis febril|convulsión|convulsiones|crisis convulsiva febril','¿Qué signo suele durar varios días en el lactante antes de la erupción?','¿Qué crisis neurológica breve puede acompañarlo?','Pensá en lo que se controla con un termómetro.','tiempo'],
   ['Exantema|erupción|exantema maculopapular|erupción maculopapular|exantema rosado|rash|máculas rosadas','Tronco|en el tronco|tórax y abdomen|torso','Al ceder la fiebre, ¿cómo se llama el conjunto de lesiones rosadas de la piel?','¿En qué región central del cuerpo predomina inicialmente?','La cara y las extremidades suelen afectarse menos.','piel'],
   ['Roséola infantil|roséola|roséola de la lactancia|exantema súbito|sexta enfermedad|exantema subitum','VHH-6B|HHV-6B|HHV6B|VHH6B|6B|herpesvirus humano 6B','¿Qué síndrome reúne esta secuencia de fiebre y erupción?','¿Cuál es la especie más frecuente? Incluí la letra.','El VHH-7 también puede dar este cuadro.','virus','La roséola infantil y el exantema súbito son el mismo cuadro. La causa más frecuente es el VHH-6B.']
  ]
 },
 {
  id:'vhh7-vinculos',tema:'herpesvirus-humano-7',titulo:'VHH-7 · Tropismo y transmisión',
  fuente:'GP Cursada · pp. 198, 209–210 · Manual MSD, Roséola de la lactancia · CD4, PMC43684',
  claves:['VHH-7','HHV-7','HHV7','VHH7','herpesvirus humano 7','roseolovirus'],tipo:'red',
  partes:[
   ['Glándulas salivales|glándula salival|glándulas salivares|glándula salivar','Saliva|la saliva|por saliva|saliva infectada','¿En qué glándulas orales puede persistir el VHH-7?','¿Qué secreción puede contenerlo aun sin síntomas?','Una detección en la boca no identifica por sí sola la causa de una erupción.','agua'],
   ['Linfocito T|linfocitos T|linfocito T colaborador|linfocitos T colaboradores|linfocito T CD4|linfocitos T CD4|LT|LT CD4','CD4|CD4+|receptor CD4|molécula CD4','¿Qué clase de linfocito es una diana característica del VHH-7?','¿Qué receptor de los linfocitos colaboradores utiliza?','Pensá en la rama celular de la inmunidad adaptativa.','celula'],
   ['Exantema súbito|roséola|roséola infantil|sexta enfermedad|roséola de la lactancia','VHH-6B|HHV-6B|HHV6B|VHH6B|6B|herpesvirus humano 6B','¿Qué síndrome infantil puede producir con fiebre seguida de máculas rosadas?','¿Qué otro herpesvirus lo causa con mayor frecuencia? Incluí la letra.','Los dos pertenecen al género Roseolovirus.','piel','Exantema súbito es otro nombre de la roséola infantil. El VHH-6B es más frecuente como causa que el VHH-7.']
  ]
 },
 {
  id:'veb-celulas',tema:'epstein-barr',titulo:'VEB · Inmunidad y latencia',
  fuente:'GP Cursada · pp. 198, 207–208 · Latencia y receptor del VEB · PMC9529843 y PMC5742800',
  claves:['Epstein-Barr','Epstein Barr','EBV','VEB','mononucleosis','enfermedad del beso','CD21','VHH-4','HHV-4'],tipo:'red',
  partes:[
   ['Linfocito B|linfocitos B|célula B|células B|LB','CD21|CR2|CD21 CR2|CR2 CD21|receptor CD21|receptor CR2','¿Qué linfocito infecta el VEB en el tejido linfoide?','¿Qué receptor del complemento reconoce gp350 en esa célula?','Pensá en la estirpe que puede producir anticuerpos.','celula'],
   ['Linfocito T CD8|linfocitos T CD8|linfocito T CD8+|linfocitos T CD8+|linfocitos T citotóxicos|linfocito T citotóxico|LT CD8|LT CD8+|T CD8|CD8','Citotoxicidad|respuesta citotóxica|función citotóxica|destrucción de células infectadas|eliminar células infectadas|matar células infectadas|lisis de células infectadas','¿Qué población predomina entre los linfocitos atípicos reactivos de la mononucleosis?','¿Qué función efectora cumple frente a células infectadas?','Reconoce péptidos presentados por MHC I.','sangre'],
   ['B de memoria|linfocito B de memoria|linfocitos B de memoria|LB de memoria|célula B de memoria|células B de memoria','Episoma|episomas|forma episómica|ADN episómico|ADN circular extracromosómico|episoma circular','¿Qué subtipo de linfocito conserva el genoma viral tras la recuperación?','¿En qué forma molecular suele mantenerse el genoma viral durante la latencia?','Recordá el reservorio de larga vida.','nucleo','En los linfocitos B de memoria el ADN del VEB suele persistir como un episoma separado de los cromosomas del huésped.']
  ]
 },
 {
  id:'vhh8-asociaciones',tema:'herpesvirus-humano-8',titulo:'VHH-8 · Enfermedades asociadas',
  fuente:'GP Cursada · pp. 198, 211 · NIH, Human Herpesvirus-8 Disease, revisión 2026',
  claves:['VHH-8','HHV-8','HHV8','VHH8','herpesvirus humano 8','Kaposi','sarcoma de Kaposi','Castleman','KSHV'],tipo:'arbol',
  partes:[
   ['Sarcoma de Kaposi|Kaposi|SK','Endotelio|endotelio vascular|células endoteliales|célula endotelial|endotelial|endoteliales','¿Qué tumor vascular asociado al VHH-8 puede causar placas violáceas?','¿Qué tejido que reviste los vasos da su identidad a las células tumorales?','Las células fusiformes se relacionan con los vasos.','piel'],
   ['Castleman|Castleman multicéntrica|enfermedad de Castleman|enfermedad de Castleman multicéntrica|enfermedad multicéntrica de Castleman','Multicéntrica|forma multicéntrica|variante multicéntrica|multicéntrico','¿Qué enfermedad lleva un apellido y se asocia a VHH-8, adenopatías y fiebre recurrente?','¿Cómo se llama la forma que afecta varias regiones ganglionares?','Diferenciá el cuadro generalizado del localizado en un solo ganglio.','celula'],
   ['Linfoma de derrames|linfoma primario de derrames|linfoma primario de cavidades|linfoma primario de efusiones|PEL','Pleura|cavidad pleural|espacio pleural|derrame pleural|pleural','¿Qué linfoma ligado al VHH-8 se presenta clásicamente como líquido sin masa sólida?','Si el líquido rodea al pulmón, ¿en qué cavidad está?','La forma clásica puede afectar también el pericardio o el peritoneo.','pulmon']
  ]
 },
 {
  id:'veb-serologia',tema:'epstein-barr',titulo:'VEB · Curvas de anticuerpos',
  fuente:'GP Cursada · pp. 208–209 · 2.º parcial 2025, p. 2, n.º 13 y 14 · CDC, Laboratory Testing for EBV, 10/04/2024',
  extra:[
   {zona:0,pregunta:'En las primeras semanas hay IgM e IgG anti-VCA, sin IgG anti-EBNA. ¿Qué etapa sugiere el conjunto?',
    respuesta:'Primoinfección|infección primaria|infección aguda|fase aguda|primoinfección aguda|primoinfección por VEB|primoinfección por EBV|infección primaria por VEB|infección primaria por EBV|infección reciente|infección aguda por VEB|infección aguda por EBV',
    pista:'Compará las tres curvas en el primer corte vertical y en el último.'},
   {zona:1,pregunta:'¿Qué anticuerpo del gráfico aparece en ambos perfiles y, por sí solo, no permite fechar la infección? Incluí clase y blanco.',
    respuesta:'IgG anti-VCA|VCA IgG|IgG VCA|anti-VCA IgG|IgG contra VCA|IgG anti VCA',
    pista:'Buscá la curva que se eleva temprano y continúa por encima de la base al año.'}
  ],
  claves:['VEB','EBV','mononucleosis','monotest','anticuerpos heterófilos','Paul Bunnell','VCA','anti-VCA','EBNA','anti-EBNA','VCA IgG','VCA IgM','serología EBV','serología VEB','anticuerpos Epstein Barr','serología Epstein Barr','EBNA IgG','IgG EBNA','IgM VCA','IgG VCA'],tipo:'serie',dibujar:anticuerposVeb,
  partes:[
   ['IgM anti-VCA|VCA IgM|IgM VCA|anti-VCA IgM|IgM contra VCA|IgM anti VCA','Cápside|cápside viral|antígeno de la cápside|antígeno de la cápside viral|antígeno capsídico|antígeno de cápside','¿Qué anticuerpo aparece temprano y suele desaparecer en semanas? Escribí clase y blanco.','¿En qué cubierta proteica está ese antígeno?','La primera curva baja hasta la línea de base.','anticuerpo','La IgM anti-VCA reconoce la cápside. Un Monotest positivo detecta anticuerpos heterófilos y por sí solo no confirma la causa.'],
   ['IgG anti-VCA|VCA IgG|IgG VCA|anti-VCA IgG|IgG contra VCA|IgG anti VCA','De por vida|toda la vida|durante toda la vida|persistente|persiste de por vida|para siempre','¿Qué anticuerpo puede aparecer en fase aguda y persiste en la segunda curva? Escribí clase y blanco.','¿Por cuánto tiempo suele mantenerse detectable?','Su curva comienza cerca del inicio y continúa más allá del último punto.','tiempo','Según los CDC, la IgG anti-VCA puede aparecer ya en la fase aguda y suele persistir de por vida.'],
   ['IgG anti-EBNA|EBNA IgG|IgG EBNA|anti-EBNA IgG|IgG contra EBNA|IgG anti EBNA','Núcleo|núcleo celular|nuclear|antígeno nuclear|en el núcleo','¿Qué anticuerpo aparece más tarde, en general a los dos a cuatro meses? Escribí clase y blanco.','¿En qué compartimento celular se encuentra su antígeno?','La tercera curva se eleva después de la fase aguda.','nucleo'],
   ['Infección pasada|infección previa|pasada|infección antigua|infección por VEB pasada|infección remota|contacto previo|infección por EBV pasada|infección pasada por EBV|infección pasada por VEB|infección previa por VEB|infección previa por EBV','IgM anti-VCA|VCA IgM|IgM VCA|anti-VCA IgM|IgM contra VCA|IgM anti VCA','¿Qué interpretación tiene el patrón típico al año?','¿Qué anticuerpo de los tres suele faltar en este perfil? Incluí clase y blanco.','Compará qué curvas siguen por encima de la base.','prueba','Con ambas IgG presentes y sin IgM anti-VCA, el perfil sugiere infección pasada. El parcial lo llama convalecencia, pero el patrón no fija una fecha.']
  ]
 },
 {
  id:'herpes-subfamilias',tema:'herpes-simple-1',titulo:'Herpesvirus · Subfamilias',
  fuente:'GP Cursada · p. 193 · Testimonios del segundo parcial, p. 5',
  claves:['subfamilias de herpesvirus','subfamilias herpes','clasificación herpesvirus','clasificacion herpes','clasificación de herpesvirus','subfamilias del herpes','herpesvirus','alfaherpesvirus','betaherpesvirus','gammaherpesvirus'],tipo:'arbol',
  partes:[
   ['Alfa|alpha|alfaherpesvirus|alphaherpesvirinae|alfaherpesvirinae|alphaherpesvirus','VVZ|VZV|VHH-3|HHV-3|virus varicela zóster|varicela zóster|virus de la varicela zóster|varicela-zóster','¿A qué subfamilia pertenecen VHS-1 y VHS-2?','¿Qué otro miembro humano de esa rama corresponde al tipo 3?','Los tres pueden persistir en ganglios sensitivos.','cerebro'],
   ['Beta|betaherpesvirus|betaherpesvirinae','CMV|citomegalovirus|citomegalovirus humano|HCMV|VHH-5|HHV-5','¿Qué subfamilia comparten VHH-6 y VHH-7?','¿Qué miembro de esta rama corresponde al tipo 5?','Uno de sus géneros es Roseolovirus.','virus'],
   ['Gamma|gama|gammaherpesvirus|gammaherpesvirinae|gamaherpesvirus','VEB|EBV|Epstein Barr|Epstein-Barr|virus de Epstein Barr|virus de Epstein-Barr|VHH-4|HHV-4','¿Qué subfamilia incluye al herpesvirus asociado a Kaposi?','¿Qué otro miembro humano de esta rama se asocia a mononucleosis?','Los dos pueden vincularse con proliferaciones neoplásicas.','celula']
  ]
 }
];
for(const l of laminas)l.dibujar??=figuraHerpes(l);
