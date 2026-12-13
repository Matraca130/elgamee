// Comparaciones entre fichas. Las páginas corresponden al PDF de GP Cursada.
// Las asociaciones oculares son ejemplos de examen, no diagnósticos por localización.
function corteOcular(done,active,labels){
 const color=(i,c)=>done[i]?'#62ead2':c;
 const focos=[
  ['Adenovirus',48,69,183,81,'144 69',26,36,'start'],
  ['VHS-1',48,289,95,200,'48 240',26,330,'start'],
  ['CMV',466,284,367,247,'413 284',481,326,'end']
 ];
 const colocar=([agente,x,y,u,v,codo,tx,ty,alinear],i)=>{
  const visible=done[i]&&labels,elegido=active===i,tono=color(i,elegido?'#ffd39f':'#a9c7e6');
  const linea=`M${x} ${y} ${codo} ${u} ${v}`;
  return `<g data-part="${i}" role="button" tabindex="0" aria-label="Zona ${i+1}${visible?', '+agente:''}" fill="none" style="cursor:pointer" stroke-linejoin="round">
   <path d="${linea}" stroke="#091423" stroke-width="4.5" opacity=".8"/>
   <path d="${linea}" stroke="${tono}" stroke-width="${elegido?2:1.5}"/>
   <circle cx="${u}" cy="${v}" r="5" fill="${tono}" stroke="#091423" stroke-width="1.6"/>
   <circle cx="${x}" cy="${y}" r="25" fill="transparent"/>
   ${elegido?`<circle cx="${u}" cy="${v}" r="10" stroke="${tono}"/><circle cx="${x}" cy="${y}" r="22" fill="${tono}" fill-opacity=".14" stroke="${tono}" stroke-opacity=".65"/>`:''}
   <circle cx="${x}" cy="${y}" r="16" fill="${elegido||done[i]?tono:'#10243c'}" stroke="${tono}" stroke-width="1.5"/>
   <text x="${x}" y="${y+5.5}" font-size="16" font-weight="700" text-anchor="middle" fill="${elegido||done[i]?'#0b2133':'#e3edff'}">${i+1}</text>
   ${visible?`<text x="${tx}" y="${ty}" font-size="16" text-anchor="${alinear}" font-weight="600" fill="#dffcf8">${agente}</text>`:''}
  </g>`;
 };
 return `<defs>
  <radialGradient id="cmp-vitreo" cx=".35" cy=".24" r=".82"><stop stop-color="#376892"/><stop offset="1" stop-color="#0f2643"/></radialGradient>
  <linearGradient id="cmp-lente" x1="0" x2="1" y1="0" y2=".4"><stop stop-color="#6d8ccd"/><stop offset=".46" stop-color="#cce9ff"/><stop offset="1" stop-color="#4677a0"/></linearGradient>
 </defs>
 <g stroke-linejoin="round" stroke-linecap="round">
  <circle cx="257" cy="200" r="163" fill="none" stroke="#83b4d9" stroke-opacity=".36" stroke-dasharray="1 8"/>
  <path d="M362 167Q402 175 457 142L468 176Q422 201 365 202Z" fill="#99725c" stroke="#e7bc96" stroke-width="3"/>
  <path d="M375 182Q413 184 457 160M375 191Q423 190 461 169" fill="none" stroke="#ffcd93" stroke-width="3"/>
  <path d="M149 119A134 134 0 1 1 149 281Z" fill="url(#cmp-vitreo)" stroke="#a9c6de" stroke-width="12"/>
  <path d="M165 119A125 125 0 1 1 165 281" fill="none" stroke="#864967" stroke-width="10"/>
  <path d="M182 111A118 118 0 1 1 182 289" fill="none" stroke="${color(2,'#ffab84')}" stroke-width="${active===2?8:5}"/>
  <path d="M375 179Q342 157 314 156T280 133M345 163Q340 137 319 124M371 182Q346 216 306 225T267 267M320 220Q296 212 289 194M310 224Q342 251 309 277" fill="none" stroke="#ef927d" stroke-width="2.6" opacity=".85"/>
  <ellipse cx="372" cy="181" rx="6" ry="12" fill="#ffe0ad"/>
  <path d="M149 119C77 130 77 270 149 281L173 278V122Z" fill="#163954"/>
  <path d="M149 119C77 130 77 270 149 281" fill="none" stroke="${color(1,'#7ed5ff')}" stroke-width="${active===1?10:7}"/>
  <path d="M140 134Q109 157 109 198" fill="none" stroke="#95c9e4" stroke-width="2"/>
  <path d="M146 115Q178 80 213 66M146 285Q178 320 213 334" fill="none" stroke="${color(0,'#fd95b3')}" stroke-width="${active===0?9:6}"/>
  ${[1,-1].map(s=>`<g transform="translate(0 200) scale(1 ${s})">
    <path d="M147 81L152 25Q156 17 162 27L168 76Z" fill="#50b8a4" stroke="#9fe0c8" stroke-width="2"/>
    <path d="M150 78L172 59L194 83L186 95Z" fill="#866eab" stroke="#b792bf" stroke-width="2"/>
    <path d="M166 70L183 52M178 76L190 51M186 76L197 48" stroke="#bed6e8" stroke-width="1.5"/>
  </g>`).join('')}
  <ellipse cx="184" cy="200" rx="22" ry="54" fill="url(#cmp-lente)" stroke="#e2f4ff" stroke-width="2.5"/>
 </g>
 ${focos.map(colocar).join('')}`;
}

// El orden es el de las preguntas de cada lámina. La curva o el corte y
// su rótulo comparten una misma zona de teclado, toque y ratón.
function tiras(id,escenas){
 return (done,active,labels)=>{
  const {partes}=laminas.find(l=>l.id===id),paso=392/partes.length;
  return `<g font-family="system-ui,sans-serif" stroke-linecap="round" stroke-linejoin="round">
   ${partes.map((p,i)=>{
    const nombre=p[0].split('|')[0],ver=done[i]&&labels,tono=i===active?'#ffd99c':done[i]?'#77eccb':'#a2c1db';
    return `<g data-part="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}${ver?' · '+nombre:''}" transform="translate(0 ${4+(i+.5)*paso})">
     <rect x="8" y="${4-paso/2}" width="504" height="${paso-8}" rx="16" fill="${tono}" fill-opacity="${i===active?.085:.025}" stroke="${tono}" stroke-opacity="${i===active?.85:.18}"/>
     <circle cx="41" r="18" fill="#122138" stroke="${tono}" stroke-width="2"/>
     ${i===active?'<circle cx="41" r="25" fill="none" stroke="#ffd99c" stroke-dasharray="3 4"/>':''}
     <text x="41" y="6" font-weight="700" fill="${tono}" font-size="18" text-anchor="middle">${i+1}</text>
     ${ver?`<text x="72" y="6" font-weight="600" font-size="17" fill="#ddfff6">${nombre}</text>`:'<path d="M76 5H222" stroke="#7094ae" stroke-width="2" stroke-dasharray="3 5"/>'}
     <g transform="translate(380 0)">${escenas[i](done[i],labels)}</g>
    </g>`;
   }).join('')}
  </g>`;
 };
}

// Comparación cualitativa con igual número de glóbulos rojos. La franja
// oscura ilustra un volumen de sangre, sin representar el calibre del vaso.
// https://www.cdc.gov/dengue/hcp/clinical-signs/index.html
function sangre(alto,salida=0){
 const r=alto/2;
 return `<rect x="-104" y="${-r}" width="208" height="${alto}" rx="8" fill="#805c43" stroke="#f5cd93" stroke-width="2"/>
  ${[-86,-61,-36,-11,14,39,64,88].map((x,i)=>`<g transform="translate(${x} ${(i%2?1:-1)*(r-12)}) rotate(${i%2?16:-16})">
   <ellipse rx="11.5" ry="7" fill="#c14b61" stroke="#ffac95" stroke-width="1.8"/>
   <ellipse rx="5" ry="2.5" fill="#933650"/></g>`).join('')}
  ${salida?[-49,0,49].map(x=>`<g transform="translate(${x} -23) scale(1 ${salida})">
    <path d="M0 12V-12l-5 6m5-6 5 6" stroke="#96e6f1" stroke-width="3" fill="none"/></g>
    <circle cx="${x+13}" cy="-32" r="4" fill="#f5ce88"/>`).join(''):''}`;
}
const fuga=tiras('cmp-dengue',[
 ok=>`<path d="M-101 -31V30H103" fill="none" stroke="#809fbd" stroke-width="2"/>
  <path d="M-95 -21Q-66 -31-52-20T-7-22C6-24 17 14 35 14H96" fill="none" stroke="#ffab88" stroke-width="4" ${ok?'':'stroke-dasharray="5 5"'}/>
  <text x="61" y="-7" fill="#ffcca1" text-anchor="middle" font-size="16">°C</text>`,
 ok=>sangre(44,ok?1:0),()=>sangre(30),ok=>sangre(ok?50:30,ok?-1:0)
]);

// Ejemplos de interpretación distintos, no una serie de una sola gestante.
// https://arupconsult.com/content/toxoplasma-gondii
const materna=tiras('cmp-toxo-serologia',[
 ok=>`<g font-size="17" fill="#d6e9fd" text-anchor="middle">
   <text x="-68" y="-24">IgG</text><text x="68" y="-24">IgG</text>
   <circle cx="-68" cy="11" r="23" fill="#233a56" stroke="#a2c9ef" stroke-width="2"/>
   <circle cx="68" cy="11" r="23" fill="#195047" stroke="#81e2c2" stroke-width="2"/>
   <path d="M-78 11h20M58 11h20M68 1v20" stroke="#d5faf3" stroke-width="4"/>
   <path d="M-33 11H33l-6 -6m6 6-6 6" fill="none" stroke="${ok?'#8ef7d3':'#9fc0dc'}" stroke-width="3"/></g>`,
 ok=>`<path d="M-100 -38V32H101" stroke="#7f9cbc" stroke-width="2" fill="none"/>
    <path d="M-98 32C-83 32-86 -34-59 -34S-26 15 100 15" fill="none" stroke="#eeb783" stroke-width="4" ${ok?'':'stroke-dasharray="5 5"'}/>
    <text x="100" y="-13" fill="#cee1f4" font-size="16" text-anchor="end">12 meses</text>
    <path d="M72 -6V32" stroke="#9fbfdc" stroke-dasharray="2 4"/>`,
 ok=>`<path d="M-94 32H94" stroke="#7ac7b6" stroke-width="6"/>
  ${[-57,0,57].map(x=>`<g transform="translate(${x} 0)">
    <path d="M-17 26L0 2V-28M17 26L0 2" stroke="#b5b8fa" stroke-width="6" fill="none"/>
    <path d="M-17 27l3-5M17 27l-3-5" stroke="#ffd695" stroke-width="6"/>
    ${ok?'<path d="M-26 18l-5-5M26 18l5-5" stroke="#aff8e1" stroke-width="3"/>':''}</g>`).join('')}`
]);

// El panel de la izquierda muestra el agente. El detalle de la derecha
// compara el material genético o las espículas, sin representar una escala.
const repetir=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const anillo=(r,c='#88dce8')=>`<circle r="${r}" fill="#19425a" stroke="${c}" stroke-width="2.6"/>`;
const hebra=(ancho,c='#ffd483')=>`<path d="M-36 0q8-19 18 0t18 0 18 0 18 0" fill="none" stroke="${c}" stroke-width="${ancho}"/>`;
const capside=`<path d="M0-35 30-17 30 17 0 35-30 17-30-17Z" fill="#34496e" stroke="#a0b4f0" stroke-width="2.5"/>
 ${repetir(6,i=>`<path d="M0 -35L-12 -20H12Z" transform="rotate(${i*60})" fill="#686ca7" stroke="#bda0f0" stroke-width="1.5"/>`)}`;
const parcial=`<path d="M-2 -28A28 28 0 1 0 3-28" fill="none" stroke="#ffcb8b" stroke-width="4"/>
  <path d="M18-8A20 20 0 1 1 -4-20" fill="none" stroke="#e398b6" stroke-width="4"/>`;
const gota=`<path d="M0 -29V-40" stroke="#91e2cf" stroke-width="3"/><circle cy="-42" r="4" fill="#ffd991"/>`;
const espina=`<path d="M0-29V-42M-6-46L0-42L6-46" stroke="#c8a2ef" fill="none" stroke-width="3.5"/>`;
const tetramero=`<path d="M0-29V-42" stroke="#99e2f1" stroke-width="3"/><rect x="-6" y="-46" width="12" height="7" rx="2" fill="#99e2f1"/>`;
const corona=fn=>repetir(12,i=>`<g transform="rotate(${30*i})">${fn(i)}</g>`);
const ampliar=(particula,contenido)=>`<g transform="translate(-64 0)">${particula}</g>
 <path d="M-23-12L7-21M-23 12L7 21" fill="none" stroke="#708db0" stroke-width="2" stroke-dasharray="3 4"/>
 <g transform="translate(54 0)">${contenido}</g>`;
const polaridad=(ok,positivo)=>`<g transform="translate(0 8)">${hebra(3.5)}
 ${ok?`<path d="M-7-25H7${positivo?'M0-32V-18':''}" stroke="#9cf0d0" stroke-width="3.5"/>`:''}</g>`;
const interior=`<g transform="scale(.45)">${hebra(6)}</g>`;
const hepatitis=tiras('cmp-hepatitis-ac',[
 ok=>ampliar(capside+interior,polaridad(ok,true)),
 ok=>ampliar(anillo(40)+anillo(34)+`<g transform="scale(.74)">${capside}</g><g transform="scale(.46)">${parcial}</g>`,
  `<g transform="scale(${ok?1.42:1.2})">${parcial}</g>`),
 ok=>ampliar(corona(()=>gota)+anillo(31)+anillo(22,'#9078b8')+interior,polaridad(ok,true))
]);

// El tipo A se identifica por subtipo y el B por linaje. La partícula
// de influenza C tiene siete segmentos y una sola clase de espícula.
function gripe(tipo,ok,labels){
 const n=tipo===2?7:8;
 const espiculas=corona(i=>tipo===2?espina:i%3===0?tetramero:gota);
 const barras=repetir(n,i=>{
  const x=6*(i-(n-1)/2),r=10+Math.sin(i*Math.PI/(n-1))*9;
  return `<path d="M${x} ${-r}V${r}" stroke="#ffc68d" stroke-width="3"/>`;
 });
 const dato=['H3N2','Victoria','7 segmentos'][tipo];
 return `<g transform="translate(-64 0)">${espiculas}${anillo(32)}${barras}</g>
  <g transform="translate(54 0)"><text x="0" y="${ok?-17:6}" font-size="16" fill="#cfdeed" text-anchor="middle" font-weight="600">${labels?dato:''}</text>
   ${ok?`<path d="M-41 34H41" stroke="#96d7dd" stroke-width="5"/>
    <g transform="translate(0 64)">${tipo===2?espina:`<g transform="translate(-20)">${gota}</g><g transform="translate(20)">${tetramero}</g>`}</g>`:''}</g>`;
}
const influenza=tiras('cmp-influenza',[0,1,2].map(i=>(ok,labels)=>gripe(i,ok,labels)));

// En los neumovirus se comparan genes de una molécula continua, no segmentos.
const genes=(n,y,ok)=>`<g transform="translate(-83 ${y})">
 <path d="M0 0H170" stroke="#7596be" stroke-width="3"/>
 ${repetir(n,i=>`<rect x="${i*170/n}" y="-8" width="${170/n-3}" height="16" rx="4" fill="${ok?'#7be5cd':'#5879a4'}" stroke="#b2eada"/>`)}
 </g>`;
const respiratorios=tiras('cmp-respiratorios',[
 ok=>ampliar(capside+interior,polaridad(ok,true)),
 ok=>ampliar(`<g transform="scale(.84)">${corona(i=>i%2?espina:tetramero)}${anillo(31)}${interior}</g>`,polaridad(ok,false)),
 ok=>genes(10,-14,ok)+genes(8,14,ok),
 ok=>ampliar(`<g transform="scale(.84)">${corona(()=>espina)}${anillo(31)}${interior}</g>`,polaridad(ok,true))
]);

export const laminas=[
 {id:'cmp-toxo-serologia',dibujar:materna,tema:'toxoplasma-gondii-taquizoito',titulo:'Toxoplasmosis · serología materna',
  fuente:'GP Cursada · pp. 285–286 · ARUP Consult, Toxoplasmosis',claves:['serología toxoplasmosis','serología toxoplasma','toxoplasmosis congénita','toxoplasmosis en embarazo','avidez','avidez de igg','avidez igg'],tipo:'arbol',partes:[
   ['Seroconversión|seroconversión de IgG|seroconversión IgG|seroconversión materna','Materna|de la madre|madre|infección materna|en la madre|de la gestante|materna solamente|solo materna','¿Cómo se llama el cambio confirmado de IgG negativa a positiva?','¿De quién es la infección demostrada por ese cambio en la gestante?','Compará los controles. El resultado por sí solo no informa sobre el feto.','placenta'],
   ['IgM|inmunoglobulina M|IgM anti Toxoplasma|IgM específica','Persistencia|persistencia de IgM|IgM persistente|persistencia prolongada|puede persistir|persiste|persistencia de anticuerpos|persistencia de la IgM','En este segundo caso, ¿qué anticuerpo de aparición temprana puede seguir positivo más de un año?','¿Cómo se llama esa permanencia que dificulta fechar la infección?','Pensá en la clase que suele aparecer antes que la IgG.','anticuerpo','Una IgM positiva puede persistir. Por sí sola no permite fechar la infección.'],
   ['Avidez de IgG|avidez|avidez IgG|test de avidez|prueba de avidez|test de avidez de IgG|avidez de la IgG|índice de avidez','Alta|alta avidez|avidez alta|elevada|avidez elevada|alta avidez de IgG','¿Qué propiedad mide la fuerza global de unión de la IgG?','En la semana 10, ¿qué valor cualitativo orienta a infección previa al embarazo?','Pensá en la maduración de la respuesta humoral.','prueba','Al comienzo del embarazo, una avidez alta orienta a una infección previa. Una avidez baja aislada no demuestra una infección reciente.']
  ]},
 {id:'cmp-oculares',tema:'adenovirus',titulo:'Ojo · tres virus y sus lesiones',
  fuente:'GP Cursada · pp. 142, 199 y 205 · 2.º parcial 2025, p. 2, n.º 17',claves:['oculares','virus oculares','afectación ocular','conjuntivitis','queratitis','retinitis','ocular','ojo','úlcera dendrítica'],tipo:'red',dibujar:corteOcular,partes:[
   ['Adenovirus|adenovirus humano|adenovirus humanos|AdV|HAdV','Conjuntiva|la conjuntiva|conjuntiva bulbar|membrana conjuntival|mucosa conjuntival','¿Qué virus desnudo se asocia a brotes de fiebre, faringitis y ojo rojo?','¿Qué mucosa recubre la parte anterior de la esclerótica?','Su cápside tiene fibras en los vértices.','ojo'],
   ['VHS-1|VHS1|HSV-1|HSV1|virus herpes simple tipo 1|virus del herpes simple tipo 1|herpes simple tipo 1|herpes simple 1|herpes simple tipo I|virus herpes simple 1|VHH-1|HHV-1','Córnea|la córnea|epitelio corneal|superficie corneal|epitelio de la córnea','¿Qué herpesvirus suele causar la úlcera dendrítica con bulbos terminales? Incluí el tipo.','¿Qué estructura transparente de adelante se ulcera?','Pensá en el herpesvirus de las recurrencias labiales.','ojo'],
   ['CMV|citomegalovirus|citomegalovirus humano|HCMV|HHV 5|VHH 5|HHV5|VHH5','Retina|la retina|retina neurosensorial|capa retiniana','¿Qué betaherpesvirus se asocia a lesiones del fondo de ojo con inmunosupresión avanzada?','¿Qué capa fotosensible se inflama?','El nombre del virus alude al aumento del tamaño celular.','ojo']
  ]},
 {id:'cmp-dengue',dibujar:fuga,tema:'dengue-1',titulo:'Dengue · líquido dentro y fuera del vaso',
  fuente:'GP Cursada · p. 217 · CDC, Clinical Features of Dengue, 2026',claves:['hemoconcentración','fuga de plasma','extravasación plasmática','fuga plasmática','defervescencia','fase critica dengue','hematocrito dengue'],tipo:'serie',partes:[
   ['Defervescencia|descenso de la fiebre|disminución de la fiebre|baja de la fiebre|caída de la fiebre|fin de la fiebre','Fase crítica|crítica|etapa crítica|periodo crítico','¿Cómo se llama el cambio de temperatura que señala la primera curva?','¿Qué fase de riesgo puede comenzar entonces?','La temperatura por sí sola no demuestra recuperación.','tiempo'],
   ['Extravasación|extravasación plasmática|extravasación de plasma|fuga de plasma|fuga plasmática|fuga capilar|escape de plasma|pérdida de plasma','Plasma|plasma sanguíneo|el plasma|líquido plasmático','¿Qué fenómeno vascular puede explicar un derrame pleural nuevo?','¿Qué fracción líquida de la sangre sale del vaso?','El endotelio se hace más permeable y los eritrocitos quedan dentro.','sangre','La extravasación es la salida de plasma al espacio extravascular.'],
   ['Hemoconcentración|hemoconcentración relativa|concentración de la sangre','Aumenta|sube|ascenso|aumento|se eleva|elevado|elevación|aumentado|alto|mayor|asciende','Con menos líquido y la misma masa de eritrocitos, ¿cómo se llama el cambio en la sangre?','En ese ejemplo, ¿qué ocurre con el hematocrito?','Compará la fracción del volumen que ocupan las células.','sangre','En este ejemplo, al perder plasma sin sangrado, el hematocrito sube por hemoconcentración.'],
   ['Reabsorción|reabsorción de líquido|reabsorción de líquidos|reabsorción del líquido extravasado|reabsorción de plasma|reabsorción del plasma','Hemodilución|dilución|dilución sanguínea|dilución de la sangre','Mejora la perfusión y cede el derrame. ¿Cómo se llama el retorno del líquido al vaso?','¿Qué efecto de ese retorno explica que pueda bajar el hematocrito?','Es el cambio opuesto al de la etapa anterior.','agua','Cuando se reabsorbe el líquido, el hematocrito puede bajar por hemodilución.']
  ]},
 {id:'cmp-respiratorios',dibujar:respiratorios,tema:'virus-sincicial-respiratorio',titulo:'Vías respiratorias · virus y familias',
  fuente:'GP Cursada · pp. 125, 130–136 y 142–143 · ICTV, Pneumoviridae',claves:['respiratorios','virus respiratorios','virosis respiratorias','virus y vías respiratorias','familias respiratorias','bronquiolitis','sindrome respiratorio'],tipo:'arbol',partes:[
   ['Rinovirus|rhinovirus|rinovirus humano|rhinovirus humano|HRV','Picornaviridae|picornavirus|familia picornaviridae','¿Qué virus desnudo de ARN positivo es una causa muy frecuente de resfrío?','¿A qué familia pertenece?','Vinculá el prefijo del nombre con la nariz.','aire'],
   ['Parainfluenza|virus parainfluenza|virus parainfluenza humano|parainfluenza 1|HPIV|HPIV1|HPIV 1|parainfluenza tipo 1','Paramyxoviridae|paramixoviridae|paramixovirus|familia paramyxoviridae','¿Qué grupo con espículas HN y F se vincula al crup?','¿Qué familia conserva en la clasificación actual?','Sus tipos 1 y 2 se asocian al estridor inspiratorio.','pulmon'],
   ['VSR y hMPV|VRS y hMPV|RSV y hMPV|VSR hMPV|VRS hMPV|RSV hMPV|hMPV y VSR|hMPV y VRS|hMPV y RSV|hMPV VSR|hMPV VRS|hMPV RSV|VSR y metapneumovirus|VRS y metapneumovirus|metapneumovirus y VSR|metapneumovirus y VRS|virus sincicial respiratorio y metapneumovirus|virus sincitial respiratorio y metapneumovirus','Pneumoviridae|familia pneumoviridae|neumoviridae','¿Qué dos virus con 10 y 8 genes se vinculan a bronquiolitis? Usá sus siglas.','¿Qué familia comparten según el ICTV actual?','Cada línea representa una molécula continua. Los bloques marcan genes.','pulmon','La guía usa una clasificación anterior. Desde 2016 el ICTV ubica al VSR y al metapneumovirus humano en la familia Pneumoviridae.'],
   ['SARS-CoV-2|SARS CoV 2|SARSCoV2|SARS CoV2|coronavirus 2 del síndrome respiratorio agudo grave','Coronaviridae|familia coronaviridae|coronavirus','¿Qué virus de ARN positivo y envuelto causa COVID-19?','¿Cuál es su familia?','Identificá al agente por su espícula y su receptor ACE2.','virus']
  ]},
 {id:'cmp-hepatitis-ac',dibujar:hepatitis,tema:'hepatitis-a',titulo:'Hepatitis A, B y C · genoma y familia',
  fuente:'GP Cursada · pp. 146, 150–151 y 159 · ICTV, Hepatovirus, Hepadnaviridae y Flaviviridae',claves:['hepatitis virales','hepatitis a b c','hepatitis a b y c','hepatitis abc','comparar hepatitis','virus hepatotropos','hepatitis y genoma'],tipo:'arbol',partes:[
   ['VHA|HAV|virus de la hepatitis A|hepatitis A|A|virus A|virus hepatitis A','Picornaviridae|familia picornaviridae|picornavirus','Entre A, B y C, ¿qué virus de ARN positivo se elimina desnudo en heces?','¿Qué familia comparte con el rinovirus?','Pensá en el de transmisión fecal y oral.','agua','El VHA pertenece a Picornaviridae. El dibujo muestra la partícula sin envoltura que se elimina en heces.'],
   ['VHB|HBV|virus de la hepatitis B|hepatitis B|B|virus B|virus hepatitis B','Hepadnaviridae|hepadnavirus|familia hepadnaviridae','¿Cuál de los tres tiene ADN parcialmente bicatenario?','¿Qué familia alude al hígado y al ADN en su nombre?','Su polimerasa tiene actividad de transcriptasa inversa.','genoma','El VHB pertenece a Hepadnaviridae. La hebra incompleta corresponde al ADN del virión.'],
   ['VHC|HCV|virus de la hepatitis C|hepatitis C|C|virus C|virus hepatitis C','Flaviviridae|familia flaviviridae','¿Qué virus del género Hepacivirus tiene ARN positivo y puede cronificarse?','¿Qué familia comparte con el virus del dengue?','Diferenciá el género del nombre de la familia.','higado','El VHC pertenece a Flaviviridae. Tiene ARN de polaridad positiva y envoltura.']
  ]},
 {id:'cmp-influenza',dibujar:influenza,tema:'influenza-a',titulo:'Influenza A, B y C · informe comparado',
  fuente:'GP Cursada · pp. 125–127 · Taller 14, 2 · CDC, tipos de influenza · ICTV, Orthomyxoviridae',claves:['influenza a b c','influenza a b y c','influenza abc','tipos de influenza','gripe a b c','tipos de gripe','orthomyxoviridae'],tipo:'arbol',partes:[
   ['Influenza A|A|gripe A|tipo A|virus influenza A|influenza tipo A','Pandemia|pandemias|pandemia de gripe|pandemia de influenza|pandemia gripal','¿Qué tipo corresponde al informe H3N2?','¿Qué evento de escala mundial solo se ha documentado para este tipo de gripe?','Tiene antecedentes de difusión global de subtipos nuevos.','virus'],
   ['Influenza B|B|gripe B|tipo B|virus influenza B|influenza tipo B','HA y NA|H y N|HA NA|NA HA|NA y HA|hemaglutinina y neuraminidasa|hemaglutinina neuraminidasa|neuraminidasa y hemaglutinina','¿A qué tipo corresponde el linaje histórico Victoria?','¿Qué dos espículas separadas comparte con el subtipo H3N2? Usá siglas.','El nombre del linaje no incluye la combinación de las dos letras.','proteina','Los tipos A y B tienen ocho segmentos y dos espículas distintas, HA y NA.'],
   ['Influenza C|C|gripe C|tipo C|virus influenza C|influenza tipo C','HEF|proteína HEF|glicoproteína HEF|hemaglutinina esterasa fusión|hemaglutinina esterasa de fusión','¿Qué tipo suele causar enfermedad leve y tiene siete segmentos?','¿Qué sigla identifica su única clase de espícula principal?','Una misma glicoproteína reúne tres funciones.','genoma','El tipo C tiene siete segmentos. HEF reúne hemaglutinina, esterasa y fusión.']
  ]}
];
