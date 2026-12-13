import {variacion,adenovirus,coronavirus,sincitio,influenzaB,influenzaC,parainfluenza,metapneumovirus,rinovirus} from './mapa-laminas-respiratorios-arte.js';
// Referencias de página física de GP Cursada y consignas de Taller 14.
// Fuentes complementarias y actualización de taxonomía en mapa-casos-respiratorios.js.
// Esquema de influenza A en corte, sin escala. Ocho complejos internos diferenciados.
function corteInfluenza(done,active,labels){
 const repetir=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const color=(i,base)=>done[i]?['#ffdc85','#d7b6ff','#a2dfff','#ffb29a','#e5caff'][i]:base;
 const marcas=[
  ['HA',51,57,185,71,'141 57',77,45,'start'],
  ['NA',469,57,335,70,'379 57',443,45,'end'],
  ['M1',51,211,151,211,'',77,198,'start'],
  ['M2',469,200,384,200,'',443,187,'end'],
  ['ARN',61,346,203,246,'',87,366,'start']
 ];
 const zona=([nombre,x,y,u,v,codo,tx,ty,lado],i)=>{
  const rotulo=labels&&done[i],foco=active===i;
  const tono=foco?'#ffd39f':done[i]?'#70efcc':'#9ab6da',linea=`M${x} ${y} ${codo} ${u} ${v}`;
  return `<g data-part="${i}" role="button" tabindex="0" aria-label="Zona ${i+1}${rotulo?', '+nombre:''}" style="cursor:pointer" fill="none" stroke-linejoin="round">
   <path d="${linea}" stroke="#091423" stroke-width="4" opacity=".8"/>
   <path d="${linea}" stroke="${tono}" stroke-width="${foco?2:1.4}"/>
   <circle cx="${u}" cy="${v}" r="${foco?6:4}" fill="${tono}" stroke="#091423" stroke-width="1.6"/>
   ${foco?`<circle cx="${u}" cy="${v}" r="10" stroke="${tono}"/><circle cx="${x}" cy="${y}" r="22" fill="${tono}" fill-opacity=".12" stroke="${tono}" stroke-opacity=".6"/>`:''}
   <circle cx="${x}" cy="${y}" r="25" fill="transparent"/>
   <circle cx="${x}" cy="${y}" r="16" fill="${foco||done[i]?tono:'#10243c'}" stroke="${tono}" stroke-width="1.5"/>
   <text x="${x}" y="${y+5.5}" font-weight="700" font-size="19" text-anchor="middle" fill="${foco||done[i]?'#0b2133':'#e3edff'}">${i+1}</text>
   ${rotulo?`<text x="${tx}" y="${ty}" fill="#dffcf8" font-size="19" font-weight="600" text-anchor="${lado}">${nombre}</text>`:''}
  </g>`;
 };
 const brote=i=>{
  const canal=i===6||i===16,enzima=i%5===2&&i!==22;
  return `<g transform="rotate(${i*15})" stroke="#0a293c" stroke-width="1">
   ${canal?`<g fill="${color(3,'#f39c95')}"><rect x="-7" y="-136" width="6" height="26" rx="3"/><rect x="1" y="-136" width="6" height="26" rx="3"/></g>`:
    enzima?`<path d="M-2-115V-144L-10-146V-155H10V-146L2-144V-115Z" fill="${color(1,'#c5a0fc')}"/><path d="M-8-151H8M0-155V-145" stroke="#6f4fa3" fill="none"/>`:
    `<path d="M-2.5-116L-3-140C-14-154-3-159 0-159S14-154 3-140L2.5-116Z" fill="${color(0,'#ffc972')}"/><path d="M-3-153Q-5-150-2-144" stroke="#fff4cd" stroke-width="1.5" fill="none"/>`}
  </g>`;
 };
 return `<defs><radialGradient id="flu-interior" cx=".35" cy=".3" r=".82"><stop stop-color="#214a69"/><stop offset="1" stop-color="#091931"/></radialGradient></defs>
  <g transform="translate(260 200)">
   <circle r="171" stroke="#669dbf" stroke-opacity=".34" fill="none" stroke-dasharray="1 7"/>
   <circle r="126" fill="url(#flu-interior)" stroke="#26637b" stroke-width="10"/>
   <circle r="129" fill="none" stroke="#8adada" stroke-width="5" stroke-dasharray=".3 5.7" stroke-linecap="round"/>
   <circle r="119" fill="none" stroke="#64b8cb" stroke-width="5" stroke-dasharray=".3 5.7" stroke-linecap="round"/>
   <circle r="109.5" fill="none" stroke="${color(2,'#8dbff8')}" stroke-width="9" stroke-dasharray="9.5 2.6"/>
   ${repetir(24,brote)}
   ${[80,125,156,171,163,143,113,82].map((h,i)=>`<g transform="translate(${(i-3.5)*22} ${-h/2})">
    <rect x="-7" width="14" height="${h}" rx="7" fill="#1a405e" stroke="#6d96c7" stroke-opacity=".74"/>
    <path d="M0 6${repetir(Math.floor((h-12)/12),()=> 'q-9 3 0 6t0 6')}" stroke="${color(4,'#caaffd')}" stroke-width="3.8" stroke-linecap="round" fill="none"/>
    <ellipse rx="6.5" ry="4.5" cy="2" fill="#f7c59b"/>
   </g>`).join('')}
  </g>${marcas.map(zona).join('')}`;
}

export const laminas=[
 {id:'resp-gripe-corte',tema:'influenza-a',titulo:'Influenza A en corte',tipo:'capas',dibujar:corteInfluenza,
  extra:[{zona:0,pregunta:'Al comienzo de la entrada, ¿qué función cumple la HA al reconocer el receptor?',
   respuesta:'Unión|adhesión|adsorción|fijación|unión al receptor|unión al ácido siálico|se une al receptor|se une al ácido siálico|adhesión al receptor|adhesión a la célula|unión a la célula|unión al epitelio|anclaje|fijación al receptor|fijación a la célula|unión y fusión',
   pista:'Pensá en lo que sucede antes de que la célula incorpore al virión.'}],
  fuente:'GP Cursada · pp. 126–129 · Taller 14, 2–7',claves:['influenza a','influenza','hemaglutinina','neuraminidasa','ha y na','ha na','influenza ha','influenza na','h1n1','h3n2','canal m2'],partes:[
   ['HA|hemaglutinina|hemaglutinina HA|HA hemaglutinina','Ácido siálico|acido sialico terminal|residuos de ácido siálico|receptor con ácido siálico','¿Qué espícula aparece en el primer punto del corte?','¿Qué azúcar terminal reconoce?','Buscá la proyección de cabeza redondeada que contacta con el receptor celular.','proteina','La HA reconoce residuos de ácido siálico en el epitelio respiratorio y también participa en la fusión.'],
   ['NA|neuraminidasa|neuraminidasa NA|NA neuraminidasa|sialidasa','Liberación de viriones|liberacion|salida|desprendimiento|liberación viral|liberación de partículas virales|salida de viriones|desprendimiento de viriones','¿Qué enzima de cabeza cuadrangular corta los residuos del receptor?','¿Qué favorece ese corte al final del ciclo?','La segunda letra del subtipo identifica esta enzima.','proteina','La NA corta residuos de ácido siálico y facilita la liberación de los viriones.'],
   ['M1|matriz M1|proteína M1|proteína de matriz M1|proteína de matriz|matriz','Bajo la envoltura|debajo de la envoltura|cara interna de la envoltura|cara interna|interna|por dentro|debajo|interior|interna de la envoltura|por dentro de la envoltura','¿Qué proteína forma el anillo de soporte?','¿En qué cara de la envoltura se ubica?','Diferenciá la matriz del canal.','proteina','M1 forma el soporte bajo la cara interna de la envoltura.'],
   ['M2|canal M2|proteína M2|canal ionico M2','Protones|H+|iones hidrógeno|ion hidrogeno|protón','¿Qué canal atraviesa la bicapa?','¿Qué iones conduce hacia el interior?','El paso de esos iones baja el pH del virión.','proteina','M2 es un canal por el que pasan protones hacia el interior del virión.'],
   ['ARN|RNA|ARN viral|ARN negativo|ARN monocatenario|ARN monocatenario negativo|ARN de polaridad negativa|ARN de sentido negativo|ARN segmentado|ARN monocatenario de polaridad negativa','Ocho segmentos|8 segmentos|8|ocho|8 segmentos de ARN|ocho segmentos de ARN','¿Qué ácido nucleico contiene cada complejo interno?','¿En cuántos segmentos se reparte el genoma?','Contá los trazos internos una vez cada uno.','genoma','En influenza A, ocho segmentos de ARN de sentido negativo forman complejos con proteínas.']
  ]},
 {id:'resp-gripe-variacion',dibujar:variacion,tema:'influenza-a',titulo:'Influenza y cambios antigénicos',tipo:'arbol',
  extra:[{zona:1,pregunta:'Si el salto clásico cambia una sola de las dos espículas, ¿cuál es?',
   respuesta:'Hemaglutinina|HA|H|hemaglutinina HA|HA hemaglutinina|proteína HA|la hemaglutinina',
   pista:'Pensá en la espícula que reconoce los receptores de la célula.'}],
  fuente:'GP Cursada · pp. 126–127 · Taller 14, 6 · Parcial 2025, 43 y 56 · CDC, cambios antigénicos (2024)',claves:['drift','shift','cambio menor','cambio mayor','deriva','salto antigénico de influenza','deriva antigenica','desviacion antigenica','salto antigenico','cambio antigenico','variación antigénica'],partes:[
   ['Deriva antigénica|desviación antigénica|cambio antigénico menor|cambio menor antigénico|drift|deriva|cambio menor|antigenic drift|desviacion','Mutaciones puntuales|acumulación de mutaciones puntuales|cambios de nucleótidos individuales|mutaciones|mutaciones acumuladas|acumulación de mutaciones|mutaciones pequeñas|cambios puntuales|sustituciones puntuales','¿Qué proceso muestra el cambio gradual en la primera fila?','¿Qué cambios se acumulan en los genes?','Un mismo subtipo puede variar de un invierno al siguiente.','genoma','En A y B pueden acumularse mutaciones puntuales que modifican los antígenos de superficie. La guía llama desviación a esta deriva.'],
   ['Salto antigénico|cambio antigénico mayor|cambio mayor antigénico|shift|salto|cambio mayor|antigenic shift','Influenza A|A|tipo A|influenza tipo A|virus influenza A','¿Cómo se llama el cambio brusco que muestra la segunda fila?','¿En qué tipo de influenza puede introducir un subtipo nuevo en humanos?','El cambio es abrupto. Por sí solo no demuestra una pandemia.','virus','En influenza A puede aparecer una HA muy distinta, sola o con una NA nueva. El reordenamiento que ilustra la guía es un mecanismo posible. El salto por sí solo no implica pandemia.'],
   ['Subtipo|subtipo viral|subtipo de influenza A','HA y NA|HA NA|H y N|H N|hemaglutinina y neuraminidasa|hemaglutinina neuraminidasa|NA y HA|neuraminidasa y hemaglutinina','¿Qué nivel de clasificación indica H3N2 dentro de A?','¿Qué dos proteínas lo definen? Indicá sus siglas o nombres.','Las dos letras distinguen antígenos de superficie.','proteina','El subtipo combina hemaglutinina y neuraminidasa. En H3N2 corresponden a H3 y N2.']
  ]},
 {id:'resp-b-linajes',dibujar:influenzaB,tema:'influenza-b',titulo:'Influenza B y sus linajes',tituloReto:'Influenza B · clasificación y cambios',tipo:'arbol',
  fuente:'GP Cursada · pp. 125–127 · Taller 14, 2 · CDC, tipos de influenza',claves:['influenza b','gripe b','b victoria','b yamagata','linajes de influenza'],partes:[
   ['Orthomyxoviridae|ortomixovirus|orthomyxovirus','Ocho segmentos|ocho|8|8 segmentos|ocho segmentos de ARN|8 segmentos de ARN','¿Qué familia comparten influenza A y B?','¿Cuántos segmentos genómicos tiene B?','El tipo C de esta familia tiene uno menos.','genoma'],
   ['Linaje|linajes|linaje viral|linajes históricos','Yamagata|B Yamagata|B/Yamagata|linaje Yamagata','¿Qué categoría histórica designa Victoria en influenza B?','¿Qué otro nombre histórico acompaña a Victoria?','Buscá el registro antiguo. No implica circulación actual.','virus','Victoria y Yamagata son los dos linajes históricos de influenza B. La clasificación no indica cuáles circulan hoy.'],
   ['Deriva antigénica|deriva|desviación antigénica|desviación|drift|cambio menor','Estacional|estacionales|epidemias estacionales|gripe estacional|epidemia estacional','¿Qué cambio antigénico gradual también ocurre en B?','¿Qué patrón temporal tienen las epidemias de gripe A y B?','Pensá en los inviernos de clima templado.','tiempo']
  ]},
 {id:'resp-c-espicula',dibujar:influenzaC,tema:'influenza-c',titulo:'Influenza C y su espícula',tipo:'red',
  fuente:'GP Cursada · pp. 125–126 · Taller 14, 2 · Revisiones PMC7019359 y PMC4707155',claves:['influenza c','gripe c','hef','hemaglutinina esterasa fusion'],partes:[
   ['ARN|RNA|ARN negativo|ARN monocatenario|ARN monocatenario negativo|ARN segmentado|ARN de polaridad negativa','Siete segmentos|7 segmentos|siete|7|7 segmentos de ARN|siete segmentos de ARN','¿Qué ácido nucleico forma el genoma de C?','¿En cuántos segmentos está dividido?','Tiene un segmento menos que los tipos A y B.','genoma'],
   ['HEF|hemaglutinina esterasa fusión|hemaglutinina esterasa de fusión|proteína HEF|glicoproteína HEF','Fusión|fusion de membranas|fusión de las membranas|fusion de membrana','¿Cuál es la sigla de la espícula multifuncional del tipo C?','¿Qué función de entrada indica su última letra?','Una sola espícula reúne tres funciones.','proteina','HEF se une al receptor, tiene actividad esterasa y media la fusión de membranas.'],
   ['Esterasa|actividad esterasa|acetilesterasa|O acetilesterasa','Liberación|liberación de viriones|salida|desprendimiento|liberación viral|salida de viriones','¿Qué actividad enzimática de esa espícula quita el grupo acetilo del receptor?','¿Qué favorece esa modificación al final del ciclo?','Pensá en la función de la letra central de la sigla.','celula','La actividad esterasa de HEF modifica el receptor y facilita la liberación viral.']
  ]},
 {id:'resp-vsr-sincitio',dibujar:sincitio,tema:'virus-sincicial-respiratorio',titulo:'VSR y epitelio respiratorio',tipo:'red',
  fuente:'GP Cursada · pp. 130–132 · Taller 14, 10–14 · ICTV, Pneumoviridae',claves:['virus sincicial respiratorio','virus respiratorio sincitial','virus sincitial respiratorio','vsr','vrs','rsv','sincitio','sincicios'],partes:[
   ['Proteína G|G|glicoproteína G|glucoproteína G','Adhesión|unión|union al receptor|adsorción|fijación|anclaje|adherencia|unión celular','¿A qué glicoproteína se atribuye el contacto inicial en la guía?','¿Cómo se llama este contacto inicial?','Distinguí la fijación de la mezcla de membranas.','proteina','La proteína G contribuye a la adhesión del VSR a la célula.'],
   ['Proteína F|F|glicoproteína F|glucoproteína F','Fusión de membranas|fusión|fusion celular|fusion de las membranas|fusion de membrana','¿Qué glicoproteína de una letra aproxima las dos membranas?','¿Cómo se llama el proceso que les da continuidad?','La unión de células vecinas depende de esta proteína.','celula','La proteína F media la fusión de membranas y puede unir células vecinas.'],
   ['Sincitio|sincicio|sincitios|sincicios|célula gigante multinucleada','Varios núcleos|tres|tres núcleos|tres en el dibujo|tres en el esquema|tres núcleos en el dibujo|muchos|multiples|varios|muchos nucleos|multiples nucleos|mas de uno|más de un núcleo|multinucleada','¿Qué estructura resulta de unir varias células vecinas?','¿Cómo describirías la cantidad de núcleos en el citoplasma común?','El nombre del virus recuerda esta imagen.','nucleo','El sincitio comparte un mismo citoplasma con varios núcleos. Se muestran tres a modo de ejemplo.'],
   ['Bronquiolitis|bronquiolitis aguda|bronquiolitis viral','Bronquiolos|bronquíolo|los bronquiolos|bronquiolos pequeños','¿Qué síndrome obstructivo de vías pequeñas es típico del lactante?','¿Qué conductos se obstruyen con moco y restos celulares?','Buscá los conductos aéreos más finos.','pulmon','En la bronquiolitis, el moco y los restos celulares pueden estrechar la luz de los bronquiolos.']
  ]},
 {id:'resp-parainfluenza-crup',dibujar:parainfluenza,tema:'parainfluenza-1',titulo:'Parainfluenza y vía aérea',tipo:'red',
  fuente:'GP Cursada · pp. 133–134 · Taller 14, 16–19 · Revisión PMC1159152 · CDC, HPIV (2026)',claves:['parainfluenza','hpiv','crup','croup','tos perruna','hemaglutinina neuraminidasa'],partes:[
   ['HN|proteína HN|hemaglutinina neuraminidasa|glicoproteína HN','Ácido siálico|residuos de ácido siálico|ácido siálico terminal','¿Qué espícula combina dos funciones separadas en influenza A?','¿Qué azúcar reconoce y puede cortar?','Reuní las dos iniciales del subtipo de gripe.','proteina','La sigla habitual es HN, por hemaglutinina y neuraminidasa. La guía invierte las letras en la página 133.'],
   ['Proteína F|F|glicoproteína F|glucoproteína F','Fusión|fusión de membranas|fusión de las membranas|fusión celular','¿Qué otra glicoproteína permite unir ambas membranas?','¿Qué proceso indica su inicial?','Tiene la misma letra que la del VSR.','celula'],
   ['Crup|croup|laringotraqueitis|laringotraqueobronquitis|laringitis subglótica','Tipos 1 y 2|1 y 2|1 2|uno y dos|tipos uno y dos|HPIV 1 y 2|serotipos 1 y 2|parainfluenza 1 y 2|2 y 1','¿Qué síndrome da tos perruna y estridor inspiratorio?','¿Qué dos tipos se vinculan clásicamente al cuadro, en especial en la vía alta?','El edema subglótico estrecha la laringe.','aire','Los tipos 1 y 2 son los clásicos del crup. Otros tipos también pueden causarlo.']
  ]},
 {id:'resp-hmpv-rasgos',dibujar:metapneumovirus,tema:'metapneumovirus-humano',titulo:'Metapneumovirus y VSR',tituloReto:'Metapneumovirus · familia y genoma',tipo:'arbol',
  fuente:'GP Cursada · pp. 130 y 142 · Taller 14, 39 · ICTV, Pneumoviridae · Parcial 2025, 97',claves:['metapneumovirus','metapneumovirus humano','hmpv','pneumoviridae'],partes:[
   ['Pneumoviridae|familia Pneumoviridae','VSR|VRS|RSV|virus sincicial respiratorio|virus sincitial respiratorio|virus respiratorio sincitial|virus respiratorio sincicial','¿A qué familia pertenece el metapneumovirus según el ICTV actual?','¿Qué otro virus respiratorio de esta familia forma sincitios de manera característica?','La guía conserva la clasificación antigua. Usá la familia actual.','virus','El ICTV clasifica al metapneumovirus y al VSR en Pneumoviridae. La guía los ubica en Paramyxoviridae siguiendo una clasificación anterior.'],
   ['ARN|RNA|ARN monocatenario|ARN negativo|ARN monocatenario negativo|ARN no segmentado','Negativa|negativo|sentido negativo|polaridad negativa|ARN negativo','¿Qué ácido nucleico forma su genoma no segmentado?','¿De qué polaridad es?','Su genoma requiere transcripción antes de la traducción.','genoma'],
   ['Ocho genes|ocho|8|8 genes','Una molécula|1 molecula|1|una|uno|1 molécula de ARN|una molécula de ARN|un segmento|no segmentado','¿Cuántos genes posee el metapneumovirus según el ICTV?','¿En cuántas moléculas se agrupan esos genes?','Diferenciá el número de genes del número de segmentos.','genoma','Los ocho genes están en una sola molécula de ARN no segmentado. Los bloques representan genes, sin escala.']
  ]},
 {id:'resp-rino-resfrio',dibujar:rinovirus,tema:'rinovirus',titulo:'Rinovirus y resfrío común',tituloReto:'Rinovirus · estructura y clínica',tipo:'red',
  fuente:'GP Cursada · p. 143 · Taller 14, 40',claves:['rinovirus','rhinovirus','resfrio comun','resfriado comun','picornaviridae'],partes:[
   ['Picornaviridae|familia picornaviridae|picornavirus','Desnudo|desnuda|sin envoltura|no envuelto|no envuelta|carece de envoltura','¿A qué familia pertenece el rinovirus?','¿Cómo se clasifica por la presencia o ausencia de envoltura?','Pensá en la familia de virus pequeños con genoma de ARN.','virus'],
   ['ARN|RNA|ARN monocatenario|ARN positivo|ARN monocatenario positivo','Positiva|positivo|polaridad positiva|sentido positivo|ARN positivo','¿Qué ácido nucleico hay dentro de la cápside?','¿Qué polaridad presenta?','El genoma puede funcionar como mensajero.','genoma'],
   ['Resfrío común|resfriado común|resfrío|resfriado|catarro común|catarro|rinofaringitis aguda','Vías superiores|altas|superiores|vías altas|vias respiratorias altas|vias respiratorias superiores|via aerea superior|tracto respiratorio superior','¿Qué cuadro frecuente cursa con rinorrea y estornudos?','¿En qué nivel de la vía respiratoria predomina?','Ubicá el cuadro en nariz y faringe.','aire']
  ]},
 {id:'resp-adeno-capside',dibujar:adenovirus,tema:'adenovirus',titulo:'Adenovirus por fuera y por dentro',tipo:'capas',
  fuente:'GP Cursada · pp. 139–141 · Taller 14, 36–37 · ICTV, Adenoviridae',claves:['adenovirus','pentona','hexona','fibras de adenovirus','adenoviridae'],partes:[
   ['Fibra|fibras|fibra viral|fibra del adenovirus','Adhesión|unión|unión al receptor|fijación|adsorción|anclaje|adherencia','¿Qué prolongación sale de los vértices de la cápside?','¿Qué función inicial realiza su extremo?','Pensá en la punta que reconoce el receptor.','proteina','La fibra sobresale del vértice y su extremo participa en la adhesión.'],
   ['Base pentona|pentona|pentón|base del pentón|pentones|base de la pentona','Doce vértices|12 vértices|doce|12','¿Qué estructura sostiene la prolongación en cada vértice?','¿Cuántos vértices tiene la cápside entera, incluidos los ocultos?','Cada base se forma con cinco subunidades.','proteina','El modelo tiene doce vértices. El corte quita el vértice frontal para mostrar el interior y el posterior queda oculto.'],
   ['Hexona|hexón|hexonas|hexones','Icosaédrica|icosaédrico|icosaedro|simetría icosaédrica','¿Qué capsómero se repite en las caras de la cápside?','¿Qué simetría tiene la cápside?','El sólido completo tiene veinte caras triangulares.','virus','Las hexonas recubren las caras de la cápside icosaédrica.'],
   ['ADN|DNA|ADN bicatenario|ADN lineal|ADN bicatenario lineal|ADN de doble cadena','Dos hebras|dos|2|2 hebras|doble cadena|bicatenario|doble hebra|dos cadenas|2 cadenas','¿Qué ácido nucleico lineal hay en el interior?','¿Cuántas hebras tiene?','Diferencialo del genoma del rinovirus.','genoma','El genoma es ADN lineal de doble cadena. La abertura circular representa un corte de la cápside.']
  ]},
 {id:'resp-cov-estructura',dibujar:coronavirus,tema:'sars-cov-2',titulo:'SARS-CoV-2 y sus cuatro proteínas',tipo:'red',
  fuente:'GP Cursada · pp. 135–136 · Taller 14, 25 · ICTV, Coronaviridae',claves:['sars cov 2','sarscov2','covid','covid 19','coronavirus','espicula s','spike','ace2'],partes:[
   ['Espícula S|S|proteína S|espícula|espiga|spike|proteína spike|glicoproteína S','ACE2|ACE 2|ECA2|ECA 2|enzima convertidora de angiotensina 2','¿Qué proteína sobresale como una espiga?','¿Qué receptor celular reconoce? Usá la sigla.','La corona del virión se debe a estas proyecciones.','proteina','Las espículas S sobresalen de la bicapa y reconocen ACE2.'],
   ['Proteína M|M|proteína de membrana','Membrana|membrana viral|membrana del virus','¿Qué proteína estructural abundante da forma al virión?','¿Qué palabra en castellano explica su inicial?','Contribuye a la forma de la envoltura durante la brotación.','virus','La proteína M de membrana es abundante y contribuye a la forma del virión.'],
   ['Proteína E|E|proteína de envoltura|proteína de la envoltura','Envoltura|envoltura viral|envolvente|envelope','¿Cuál es la pequeña proteína señalada en la bicapa?','¿Qué palabra explica su inicial?','La cubierta lipídica da su nombre a esta proteína.','proteina','La pequeña proteína E de envoltura también se encuentra en la bicapa.'],
   ['Proteína N|N|nucleocápside|nucleoproteína|proteína de la nucleocápside','ARN|RNA|ARN viral|ARN genómico|ARN positivo|ARN monocatenario positivo|ARN de polaridad positiva','¿Qué proteína recubre el genoma en el interior del virión?','¿A qué ácido nucleico se asocia?','Su nombre recuerda el complejo que forma con el genoma.','genoma','La proteína N se asocia al ARN genómico en el interior del virión.']
  ]}
];
