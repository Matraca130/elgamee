import {dengueInmunidad,amarilla,zika,andes} from './mapa-laminas-zoonosis-arte.js';
import {aedes,pediculus,pthirus,pulex,vinchuca} from './mapa-laminas-vectores-arte.js';
// Las páginas corresponden al visor de los PDF. La cronología del dengue
// reproduce las ventanas didácticas de la cursada, no una indicación clínica.
// Los esquemas son originales, sin escala. El texto del alumno no entra en el SVG.
const serie=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const color=(ok,activo)=>ok?'#62ead2':activo?'#ffd39f':'#aac0df';
function guias(done,active,labels,puntos){
 return puntos.map(([nombre,x,y,tx,ty,codo],i)=>{
  const foco=active===i, tinta=color(done[i],foco), ver=done[i]&&labels;
  const trazo='M'+x+' '+y+' L'+codo+' '+y+' L'+tx+' '+ty;
  return `<g data-part="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}${ver?', '+nombre:''}" style="cursor:pointer" stroke-linecap="round" fill="none">
   <path d="${trazo}" stroke="#071327" stroke-width="5"/><path d="${trazo}" stroke="${tinta}" stroke-width="${foco?2.5:1.65}"/>
   <circle cx="${tx}" cy="${ty}" r="5" fill="${tinta}" stroke="#0b1931" stroke-width="2"/>
   <circle cx="${x}" cy="${y}" r="26" fill="transparent"/>
   ${foco?`<circle cx="${x}" cy="${y}" r="23" stroke="${tinta}" opacity=".7"/>`:''}
   <circle cx="${x}" cy="${y}" r="17" fill="${foco||done[i]?tinta:'#142744'}" stroke="${tinta}" stroke-width="1.7"/>
   <text x="${x}" y="${y+6}" font-size="17" font-weight="700" text-anchor="middle" fill="${foco||done[i]?'#102537':'#e5f4ff'}">${i+1}</text>
   ${ver?`<text x="${x<260?14:506}" y="${y<180?y-29:y+39}" text-anchor="${x<260?'start':'end'}" font-size="18" fill="#ddfff6" font-weight="600">${nombre}</text>`:''}
  </g>`;
 }).join('');
}

// La hembra de Ixodidae se ve desde arriba. Para Argasidae se agrega un
// pequeño detalle ventral separado del dorso. Comparar GP p. 298 y
// https://extension.entm.purdue.edu/publications/E-243.pdf (p. 2).
function garrapata(blanda){
 return function dibujar(done,active,labels){
  const pata=done[2]?'#62ead2':'#d09d70', placa=done[1]?'#62ead2':'#f6c780';
  const boca=done[0]?'#62ead2':'#ffd9ac';
  const piezas=`<g fill="${boca}" stroke="#502d2e" stroke-width="2" stroke-linejoin="round">
    <path d="M-15 10 L-18 -3 L-10 -9 L10 -9 L18 -3 L15 10 Z"/>
    <path d="M-6 -6 L-3 -33 Q0 -39 3 -33 L6 -6 Z"/>
    ${[-1,1].map(signo=>`<g transform="scale(${signo} 1)"><path d="M5 -7 Q4 -32 12 -30 Q17 -25 14 -6 Z"/><path d="M7 -14 L14 -15" fill="none"/></g>`).join('')}
   </g>`;
  const patas=`<g stroke-linecap="round" stroke-linejoin="round" fill="none">
   ${['M39 -49 L83 -73 80 -114 115 -136','M49 -24 L107 -39 119 -67 143 -70','M58 -5 L109 10 121 42 146 56','M60 18 L93 63 91 107 122 134'].map(d=>
    `<path d="${d}" stroke="#52373c" stroke-width="13"/><path d="${d}" stroke="${pata}" stroke-width="9"/><path d="${d}" stroke="#ffe8c4" stroke-width="2" opacity=".75" stroke-dasharray="12 6"/>`).join('')}
   ${[[83,-73],[80,-114],[107,-39],[119,-67],[109,10],[121,42],[93,63],[91,107]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#8e5e4c" stroke="${pata}" stroke-width="2"/>`).join('')}
  </g>`;
  const textura=serie(8,i=>serie(12,k=>{
   const x=(k-5.5)*11+(i%2)*4,y=27+(i-3.5)*17;
   return (x*x/3900+(y-20)*(y-20)/7900)<1?`<ellipse cx="${x}" cy="${y}" rx="2.4" ry="3.7" fill="#291e2b" opacity=".4"/><circle cx="${x+1}" cy="${y-1}" r="1.7" fill="#ffcc94" opacity=".6"/>`:'';
  }));
  return `<g transform="translate(260 203)">
   <ellipse rx="168" ry="176" fill="#14223c" opacity=".48"/><ellipse rx="161" ry="167" fill="none" stroke="#6088ae" stroke-dasharray="2 7" opacity=".58"/>
   ${patas}<g transform="scale(-1 1)">${patas}</g>
   ${blanda?'':`<g transform="translate(0 -95)">${piezas}</g>`}
   <path d="M0 -91 C57 -91 87 -31 81 35 C77 98 53 131 0 132 C-53 131 -77 98 -81 35 C-87 -31 -57 -91 0 -91Z" fill="${blanda?'#836458':'#9a5542'}" stroke="${blanda?placa:'#ffca99'}" stroke-width="3"/>
   <ellipse cy="19" rx="69" ry="100" stroke="#f8c590" stroke-opacity=".48" stroke-width="4" fill="none" stroke-dasharray="${blanda?'3 5':'1 7'}"/>
   ${textura}
   ${blanda?`<g fill="#533d40" stroke="#b79475" stroke-width="2">
     ${serie(7,i=>serie(5,k=>`<ellipse cx="${(k-2)*17}" cy="${i*12-64}" rx="4.5" ry="3.7"/>`))}
     <ellipse cx="-19" cy="39" rx="8" ry="17"/><ellipse cx="19" cy="39" rx="8" ry="17"/>
    </g>
    <g transform="translate(-180 -129)">
     <circle r="54" fill="#162a42" stroke="#a0bcd9" stroke-dasharray="3 3"/>
     <path d="M-40 25 Q-54 -34 0 -39 Q54 -34 40 25Z" fill="#8e6959" stroke="#ffc691" stroke-width="2"/>
     <g transform="translate(0 13)">${piezas}</g>

    </g>`:
    `<path d="M-58 -49 Q-41 -99 0 -93 Q41 -99 58 -49 C60 -18 20 4 0 10 C-20 4 -60 -18 -58 -49Z" fill="#643b38" stroke="${placa}" stroke-width="3"/>
    ${[-1,1].map(s=>`<g transform="scale(${s} 1)"><path d="M10 -80 Q41 -82 46 -46 L25 -59 L17 -32 L8 -56Z" fill="${placa}" opacity=".8"/><path d="M8 33 Q37 46 31 98" fill="none" stroke="#69372f" stroke-width="4"/></g>`).join('')}`}
   ${labels?`<text y="167" fill="#bccde2" font-size="17" text-anchor="middle">Vista dorsal · ${blanda?'adulto':'hembra adulta'}</text>`:''}
  </g>`+guias(done,active,labels,[
   ['Capítulo',blanda?34:45,blanda?181:53,blanda?80:260,blanda?73:89,blanda?34:203],
   [blanda?'Tegumento':'Escudo',470,107,blanda?296:292,blanda?164:146,394],
   ['Patas',468,303,353,265,407]
  ]);
 };
}

// Corte del estrato córneo y de la epidermis subyacente. La hembra y los
// huevos se sitúan dentro del túnel, no en la dermis.
function surco(done,active,labels){
 const c=i=>done[i]?'#62ead2':['#ffcf99','#e59d72','#edd9a7','#c8ceff'][i];
 return `<g>
  <path d="M27 136 H493 V296 Q470 320 440 300 T382 304 T324 300 T266 304 T208 302 T150 298 T92 300 T27 300Z" fill="#884e65" stroke="#e69d9e" stroke-width="1.5"/>
  ${serie(3,i=>serie(13,k=>{
   const x=46+k*35,y=226+i*32+4*Math.cos(k);
   return `<ellipse cx="${x}" cy="${y}" rx="17" ry="16" fill="#bd7082" stroke="#e69d9e"/><ellipse cx="${x}" cy="${y-1}" rx="7" ry="6" fill="#7f3f68"/>`;
  }))}
  <path d="M27 207 L27 102 Q71 91 114 103 T201 103 T289 103 T377 103 T493 105 L493 207 Z" fill="#bf825d" stroke="${c(0)}" stroke-width="2"/>
  ${serie(5,i=>serie(10,k=>`<path d="M${33+46*k} ${114+20*i+3*Math.sin(k)} h39" stroke="${c(0)}" stroke-width="7" opacity=".64" stroke-linecap="round"/>`))}
  <path d="M81 98 Q98 165 149 155 T346 154" stroke="${done[3]?c(3):'#753f3d'}" stroke-width="64" stroke-linecap="round" fill="none"/>
  <path d="M81 98 Q98 165 149 155 T346 154" stroke="#30253a" stroke-width="57" stroke-linecap="round" fill="none"/>
  ${serie(3,i=>`<g transform="translate(${139+i*39} ${150+4*Math.cos(i*2)}) rotate(-25)"><ellipse rx="11" ry="17" fill="${c(2)}"/><ellipse rx="7" ry="12" fill="#af826a"/><ellipse cx="-3" cy="-6" rx="3.5" ry="5" fill="#fff5e2"/></g>`)}
  <g transform="translate(316 152)">
   ${[-1,1].map(s=>`<g transform="scale(1 ${s})" fill="none" stroke="${c(1)}" stroke-width="4.6" stroke-linecap="round">
    <path d="M14 10 L23 19 32 19 M7 12 L10 22 22 26 M-6 13 L-13 22 -24 23 M-16 9 L-26 17 -34 19"/>
   </g>`).join('')}
   <ellipse cx="27" rx="10" ry="8" fill="${c(1)}"/>
   <ellipse rx="28" ry="21" fill="#a36b57" stroke="${c(1)}" stroke-width="3"/>
   ${serie(4,i=>`<path d="M${-13+i*9} -12 l-4 4 4 4 m0 2 l-4 4 4 4" stroke="${c(1)}" fill="none" stroke-width="2"/>`)}
  </g>
 </g>`+guias(done,active,labels,[
  ['Estrato córneo',456,58,416,122,417],
  ['Hembra adulta',450,335,321,151,388],
  ['Huevos',70,335,178,150,124],
  ['Surco',44,60,105,137,90]
 ]);
}

// Ventanas de estudio de GP 2025, pp. 218–219. Son tramos de la cursada,
// no umbrales clínicos. El último es abierto. Para los blancos de cada método
// véase https://www.cdc.gov/dengue/hcp/diagnosis-testing/index.html
function cronologiaDengue(done,active,labels){
 const tramos=['Días 0–3','Días 4–6','Desde el día 7'];
 const nombres=['Directos','Directos e indirectos','Indirectos'];
 const titulo=(x,y,t,tam=20,c='#deebff')=>
  `<text x="${x}" y="${y}" font-size="${tam}" fill="${c}">${t}</text>`;
 const antigeno=`<path d="M-24 -8Q-19 -26 -4 -19Q9 -28 18 -14Q30 -12 24 2Q25 19 6 16Q-8 27 -19 12Q-31 8 -24 -8Z" fill="#235874" stroke="#80d7f6" stroke-width="3"/>
  <path d="M-15 5Q-6 -19 3 -4T16 -4" fill="none" stroke="#c0efff" stroke-width="4" stroke-linecap="round"/>`;
 const anticuerpo=`<path d="M-20 -21L-4 -2V23 M20 -21L4 -2V23" fill="none" stroke="#cca4ff" stroke-width="7" stroke-linecap="round"/>
  <path d="M-25 -13L-17 -3 M25 -13L17 -3" fill="none" stroke="#ffdd95" stroke-width="6" stroke-linecap="round"/>`;
 const zonas=tramos.map((tramo,i)=>{
  const foco=active===i,ver=labels&&done[i],c=color(ver,foco);
  const x=90+i*170;
  const rotulo=i===1?titulo(0,290,'Directos e')+titulo(0,316,'indirectos'):titulo(0,303,nombres[i]);
  const dibujo=i===0?antigeno:i===1?`<g transform="translate(-25 0) scale(.76)">${antigeno}</g><g transform="translate(25 0) scale(.76)">${anticuerpo}</g>`:anticuerpo;
  return `<g transform="translate(${x} 0)" data-part="${i}" role="button" tabindex="0" aria-pressed="${foco}" aria-label="Zona ${i+1}. ${tramo}${ver?'. '+nombres[i]:''}">
    <rect x="-77" y="60" width="154" height="294" rx="19" fill="${foco?'#1e314b':ver?'#11333f':'#0f2036'}" stroke="${c}" stroke-width="${foco?3:1.4}"/>
    ${titulo(0,99,tramo,19,c)}
    <path d="M-77 139H77" stroke="${c}" stroke-width="2.5"/>
    ${foco?`<circle cy="139" r="25" stroke="${c}" fill="#13243c" stroke-width="2"/>`:''}
    <circle cy="139" r="19" fill="${c}"/>${titulo(0,146,ver?'✓':i+1,20,'#0d2037')}
    ${ver?`<g transform="translate(0 218)">${dibujo}</g>${rotulo}`:
     '<circle cy="218" r="34" fill="none" stroke="#577797" stroke-dasharray="4 6" stroke-width="2"/><path d="M-46 298H46" stroke="#577797" stroke-width="3" stroke-linecap="round"/>'}
   </g>`;
 }).join('');
 return `<g text-anchor="middle" font-family="system-ui,sans-serif" font-weight="650">
  ${titulo(260,36,'Día 0 · Inicio de la fiebre',22)}
  <path d="M12 139H508" stroke="#88abce" stroke-width="2.5"/>
  ${zonas}
  ${titulo(260,386,'Esquema del parcial · GP Cursada 2025',17,'#bcd1ee')}
 </g>`;
}

// Corte esquemático del virión maduro. Las proteínas de superficie son
// planas y la proteína de la membrana queda por debajo de ellas.
function virionDengue(done,active,labels){
 const c=i=>done[i]?'#62ead2':['#c4a6ff','#ffc390','#81ccfa'][i];
 return `<g transform="translate(260 199)">
  <circle r="171" fill="#102037" stroke="#4e6789" stroke-dasharray="2 8"/>
  <circle r="129" fill="#172d46" stroke="#346485" stroke-width="18"/>
  ${serie(90,i=>`<g transform="rotate(${i*4})" fill="#85b9d8"><path d="M-1.6 -135 V-122 M1.6 -135 V-122" stroke="#599cbd" stroke-width="1.5"/><circle cy="-136" r="3.6"/><circle cy="-121" r="3.5"/></g>`)}
  ${serie(18,i=>`<g transform="rotate(${i*20})">
   <path d="M-12 -138 Q-15 -147 -5 -147 H6 Q14 -147 11 -138 V-117 Q6 -112 3 -117 V-134 H-3 V-117 Q-7 -112 -12 -117 Z" fill="${c(1)}" stroke="#a06856" stroke-width="1.6"/>
   <path d="M-21 -152 L-21 -132 Q-17 -127 -16 -132 V-149" stroke="#926cbf" fill="${c(0)}" stroke-width="1.7"/>
   <path d="M-24 -155 Q-23 -164 -10 -159 Q-4 -166 7 -161 L22 -158 Q29 -150 20 -148 Q8 -143 0 -149 Q-26 -142 -24 -155Z" fill="${c(0)}" stroke="#664f95" stroke-width="1.7"/>
   <path d="M-16 -154 Q-6 -152 3 -156 L15 -154" stroke="#f7f3ff" opacity=".6" fill="none" stroke-width="2" stroke-linecap="round"/>
  </g>`)}
  <circle r="87" fill="#18374e" stroke="#376387" stroke-width="6"/>
  ${serie(24,i=>`<g transform="rotate(${i*15})"><path d="M-11 -89 Q-6 -101 8 -95 Q16 -87 6 -77 Q-1 -73 -8 -78Z" fill="${c(2)}" stroke="#356696" stroke-width="2"/><circle cx="-3" cy="-90" r="2.8" fill="#d6fcff"/></g>`)}
  <path d="M-51 -27 Q-19 -66 -8 -41 C3 -19 -46 1 -53 18 S-27 53 -15 32 C-4 12 -8 -8 12 -10 C52 -15 10 -52 26 -54 Q45 -52 57 -29 Q69 -6 44 8 T21 44 Q15 67 -9 59" stroke="#ffb0bd" stroke-width="5.5" fill="none" stroke-linecap="round"/>
 </g>`+guias(done,active,labels,[
  ['E',49,66,206,54,115],['M',467,113,371,135,427],['C',462,293,321,260,391]
 ]);
}

export const laminas=[
 {id:'sarcoptes-surco',tema:'sarcoptes-scabiei',titulo:'Escabiosis · el túnel en la piel',tituloReto:'Escabiosis · corte de la piel',fuente:'GP Cursada · pp. 289–292',claves:['Sarcoptes','sarna','escabiosis','surco acarino','túnel epidérmico'],tipo:'red',dibujar:surco,partes:[
  ['Estrato córneo|capa córnea|estrato corneo de la epidermis','Epidermis|la epidermis','Nombrá el estrato donde se excava la galería.','¿A qué capa principal de la piel pertenece?','Buscá la superficie queratinizada.','piel'],
  ['Hembra adulta|hembra|hembra fecundada|hembra grávida|hembra adulta fecundada|ácaro hembra','Cuatro|4|cuatro pares|4 pares|cuatro pares de patas|4 pares de patas','¿Qué individuo excava y hace la puesta? Indicá el sexo.','¿Cuántos pares de patas tiene en esta etapa?','Contá por un solo lado del ácaro.','vector'],
  ['Huevos|huevo|huevos de Sarcoptes','Larva|larvas|larva hexápoda|larvas hexápodas','¿Qué estructuras ovales deja la hembra?','¿Qué estadio emerge de ellas?','Es la etapa móvil anterior a la ninfa.','huevo'],
  ['Surco|surco acarino|túnel|túnel epidérmico|galería|surco escabiótico|surco acárido','Nocturno|nocturna|noche|de noche|durante la noche|por la noche|a la noche|al acostarse','¿Cómo se llama el trayecto lineal de la hembra?','En la forma clásica, ¿cuándo suele aumentar el prurito?','Pensá en el momento de descansar.','piel']
 ]},
 {id:'pediculus-ciclo',dibujar:pediculus,tema:'pediculus-humanus',titulo:'Pediculus · desarrollo en el cabello',tituloReto:'Pediculus · ciclo de la forma capitis',fuente:'GP Cursada · p. 289 · CDC DPDx, Pediculosis, ciclo de vida',claves:['Pediculus','pediculosis capitis','liendre','liendres','piojo de la cabeza','piojos'],tipo:'ciclo',partes:[
  ['Liendre|liendres','Cabello|pelo|tallo del pelo|tallo piloso|tallo del cabello|base del cabello|base del pelo|fibra capilar|al pelo|al cabello','¿Qué nombre específico recibe el huevo del piojo?','En la cabeza, ¿a qué estructura se fija?','A diferencia de una escama, queda firmemente adherido.','huevo','La liendre es el huevo del piojo. Queda cementada al cabello cerca del cuero cabelludo.'],
  ['Ninfa|ninfas|ninfa de piojo','Sangre|sangre humana|de sangre|hematófaga|hematófago','¿Qué estadio móvil sale del huevo?','¿De qué se alimenta?','Se parece al adulto, pero todavía debe mudar.','sangre'],
  ['Adulto|adulta|piojo adulto|hembra adulta','Tres|3|tres pares|3 pares|3 pares de patas|tres pares de patas','¿Qué estadio ya puede reproducirse?','¿Cuántos pares de patas tiene?','Contá las patas de un insecto por pares.','vector']
 ]},
 {id:'pthirus-agarre',dibujar:pthirus,tema:'pthirus-pubis',titulo:'Pthirus · adaptación al vello',fuente:'GP Cursada · pp. 293–294',claves:['Pthirus','Phthirus','ladilla','ladillas','pediculosis pubiana','ftiriasis','phtiriosis'],tipo:'red',partes:[
  ['Insecto|insectos|Insecta|clase Insecta','Dorsoventral|dorso ventral|dorsoventralmente|dorso ventralmente|de dorso a vientre','¿A qué clase zoológica pertenece la ladilla?','¿En qué sentido se aplana el cuerpo?','Compará su silueta con la de una pulga.','vector'],
  ['Uñas prensiles|uñas|garras|pinzas|garras prensiles|uña prensil|garra prensil','Vello púbico|pelo púbico|vello del pubis|pelo del pubis|vello pubiano|pubis','¿Qué elementos de las patas le permiten aferrarse?','¿En qué tipo de vello se instala con más frecuencia?','Sus extremidades abrazan pelos gruesos.','piel','Las grandes uñas prensiles del segundo y del tercer par de patas sujetan el vello púbico.'],
  ['Hematofagia|alimentación hematófaga|hematófago|hematófaga','Ninfa|ninfas|fase ninfal','¿Cómo se llama la alimentación a base de sangre?','Además del adulto, ¿qué etapa la realiza?','El huevo todavía depende de sus reservas.','sangre']
 ]},
 {id:'pulex-metamorfosis',dibujar:pulex,tema:'pulex-irritans',titulo:'Pulex · metamorfosis completa',tituloReto:'Pulex · ciclo de la pulga',fuente:'GP Cursada · pp. 294–295',claves:['Pulex','pulga','pulgas','pulicosis','peine genal','peine pronotal'],tipo:'ciclo',partes:[
  ['Huevo|huevos','Ovalado|ovalada|oval|ovoide|ovalados|ovoides|elíptico|elíptica','¿Qué estadio inicia el ciclo tras la puesta?','¿Qué forma tiene su contorno?','Esta estructura blanca contiene un embrión.','huevo'],
  ['Larva|larvas|larva ápoda','Masticador|masticadora|masticación|masticar|aparato masticador|tipo masticador|piezas masticadoras','¿Qué forma sin patas aparece al eclosionar?','¿Qué tipo de aparato bucal tiene?','Procesa partículas sólidas.','larva'],
  ['Pupa|pupas','Metamorfosis completa|completa|holometábola|holometábolo|holometabolía|holometabolia','¿En qué etapa se reorganiza el cuerpo dentro del capullo?','¿Qué clase de metamorfosis demuestra su presencia?','Compará esta transición con la de los piojos.','quiste'],
  ['Adulto|adulta|pulga adulta|imago','Tercer par|tercero|tercer|3|3er par|par posterior|posterior|patas posteriores|patas traseras|traseras|tercer par de patas','¿En qué estadio la pulga salta y toma sangre?','¿Qué par de patas impulsa el salto?','Es el par más alejado de la cabeza.','vector']
 ]},
 {id:'ixodidae-dorso',tema:'ixodidae',titulo:'Ixodidae · vista dorsal',fuente:'GP Cursada · pp. 297–298 · Purdue, E-243, p. 2',claves:['Ixodidae','garrapata dura','garrapatas duras','escudo dorsal','ixódidos'],tipo:'red',dibujar:garrapata(false),partes:[
  ['Capítulo|capitulum|gnatosoma|aparato bucal|piezas bucales','Anterior|adelante|frontal|extremo anterior|en el extremo anterior|parte anterior|por delante','¿Cómo se llama el conjunto que porta las piezas bucales?','¿En qué extremo sobresale en la vista dorsal?','Buscá la falsa cabeza.','vector'],
  ['Escudo|escudo dorsal|escudo quitinoso|escudo dorsal quitinoso|scutum|placa dorsal','Macho|macho adulto|el macho|machos|machos adultos','¿Qué placa rígida distingue a esta familia?','¿En qué sexo adulto cubre casi todo el dorso?','Compará con la hembra adulta ilustrada, cuya parte posterior puede distenderse.','escudo','En el macho adulto el escudo ocupa casi todo el dorso. En la hembra ilustrada se limita a la parte anterior.'],
  ['Patas|pata|apéndices locomotores|extremidades|patas articuladas','Larva|larvas|estadio larvario|fase larvaria|larva hexápoda','¿Qué apéndices articulados se señalan?','¿Qué estadio móvil tiene solo tres pares?','Después de la primera muda se agrega un par.','larva']
 ]},
 {id:'argasidae-dorso',tema:'argasidae',titulo:'Argasidae · dorso y detalle bucal',fuente:'GP Cursada · pp. 297–298 · Purdue, E-243, p. 2',claves:['Argasidae','garrapata blanda','garrapatas blandas','argásidos'],tipo:'red',dibujar:garrapata(true),partes:[
  ['Capítulo|capitulum|gnatosoma|aparato bucal|piezas bucales','Ventral|cara ventral|en la cara ventral|por debajo|debajo|inferior|cara inferior','Nombrá el conjunto bucal que muestra la ampliación.','En el adulto, ¿en qué cara aparece?','Desde arriba queda oculto por el borde del cuerpo.','vector','En el adulto de Argasidae el capítulo es ventral. Se ve en la ampliación, oculto en la vista dorsal.'],
  ['Tegumento|cutícula|tegumento dorsal|cubierta corporal','Escudo|escudo dorsal|scutum|placa dorsal|escudo quitinoso|placa rígida','¿Cómo se llama la cubierta externa flexible?','¿Qué placa de las garrapatas duras falta aquí?','La superficie tiene textura de cuero.','piel','Las garrapatas blandas tienen un tegumento flexible y carecen del escudo dorsal de las duras.'],
  ['Patas|pata|apéndices locomotores|extremidades|patas articuladas','Ninfa|ninfas|estadio ninfal|estadio de ninfa|fase ninfal','¿Qué apéndices se ven en cuatro pares?','¿Qué fase inmadura también tiene cuatro pares y suele repetirse en esta familia?','Está entre la larva y el adulto.','vector']
 ]},
 {id:'triatoma-formas',dibujar:vinchuca,tema:'triatoma-infestans',titulo:'Vinchuca · formas de T. cruzi',fuente:'GP Cursada · pp. 267–269 · CDC DPDx, Chagas, ciclo de vida',claves:['Triatoma','vinchuca','triatomino','tripomastigote metacíclico','tripomastigota metacíclico'],tipo:'serie',partes:[
  ['Tripomastigote|tripomastigota|tripomastigote sanguíneo|tripomastigota sanguíneo|tripomastigote circulante|tripomastigota circulante','Sangre|sangre del mamífero|sangre periférica|torrente sanguíneo|sangre del hospedador','¿Qué forma circulante ingiere la vinchuca?','¿En qué fluido del mamífero se encuentra?','Recordá el hábito alimentario del vector.','sangre'],
  ['Epimastigote|epimastigota|epimastigotes|epimastigotas','Intestino medio|intestino medio del vector|intestino medio de la vinchuca|intestino medio del insecto|mesenterón','¿Qué forma se multiplica en el insecto?','¿En qué porción del intestino del vector ocurre?','Observá la posición del punto dorado respecto del núcleo.','intestino','El epimastigote se multiplica en el intestino medio. Su cinetoplasto se ubica por delante del núcleo.'],
  ['Tripomastigote metacíclico|forma metacíclica|tripomastigota metacíclico|tripomastigote metacíclica|tripomastigota metacíclica|metacíclico|metacíclica','Heces|heces de la vinchuca|deyecciones|deyecciones del vector|materia fecal|excrementos|heces del vector|deposiciones','¿Cómo se denomina la forma infectante para el mamífero?','¿Con qué material sale de la vinchuca?','La picadura y la salida del parásito son hechos distintos.','vector','El tripomastigote metacíclico sale con las heces del vector. La transmisión clásica ocurre al contaminar una lesión o una mucosa.']
 ]},
 {id:'aedes-estadios',dibujar:aedes,tema:'aedes-aegypti',titulo:'Aedes aegypti · cuatro estadios',tituloReto:'Aedes aegypti · ciclo de vida',fuente:'GP Cursada · p. 213 · CDC, ciclo de Aedes',claves:['Aedes','Aedes aegypti','mosquito del dengue','criadero','criaderos','larva de mosquito'],tipo:'ciclo',partes:[
  ['Huevo|huevos','Desecación|sequedad|deshidratación|secado|falta de agua|ausencia de agua|la desecación','¿Qué deposita la hembra en la pared del recipiente?','¿Qué condición ambiental tolera esta fase cuando baja el agua?','Fijate dónde queda adherida cuando cambia el nivel del recipiente.','huevo','Los huevos quedan adheridos a la pared, por encima de la línea de agua, y resisten la desecación.'],
  ['Larva|larvas|larva acuática','Cuatro|4|cuatro estadios|4 estadios|cuatro fases|4 fases','¿Qué estadio aparece al eclosionar?','¿Cuántos estadios atraviesa en esta fase?','Contá únicamente los estadios de esta fase acuática.','larva','La larva pasa por cuatro estadios en el agua antes de convertirse en pupa.'],
  ['Pupa|pupas|pupa acuática','Agua|agua dulce|acuático|acuática|medio acuático|superficie del agua|en el agua','¿Cuál es la última etapa antes de la forma alada?','¿En qué medio flota y nada?','Pensá dónde está la forma curva del esquema.','agua','La pupa permanece en el agua hasta la emergencia del adulto.'],
  ['Adulto|adulta|mosquito adulto|imago','Hembra|la hembra|hembras|hembra adulta|hembras adultas','¿Cuál es la fase alada del ciclo?','¿Qué sexo toma sangre?','El otro sexo tiene antenas más plumosas.','vector','La hembra adulta toma sangre para la producción de huevos.']
 ]},
 {id:'dengue-estructura',tema:'dengue-1',titulo:'Dengue · virión maduro',fuente:'GP Cursada · pp. 212, 215–216 · revisión PMCID PMC9950709',claves:['dengue','DENV','DENV-1','DENV-2','DENV-3','DENV-4','proteínas del dengue','flavivirus'],tipo:'red',dibujar:virionDengue,partes:[
  ['E|proteína E|glicoproteína E|glucoproteína E','Envoltura|envoltura viral|envoltura lipoproteica|envoltura lipídica|envoltura del virus','¿Qué letra identifica a la glucoproteína de superficie?','¿Cómo se llama la cubierta lipídica que la contiene?','La inicial coincide en castellano e inglés.','virus'],
  ['M|proteína M','Membrana|membrana viral|membrana lipídica|membrana del virión|membrana del virus','¿Qué proteína estructural madura procede de prM?','¿Qué palabra representa su letra?','Pensá en la bicapa del virión.','proteina'],
  ['C|proteína C|proteína de la cápside C','Positiva|positivo|+|positiva +|ARN +|ARN positivo|sentido positivo|polaridad positiva|ARN de sentido positivo|ARN de polaridad positiva','¿Qué letra identifica la proteína de la cápside?','¿Qué polaridad tiene el ARN que encierra?','El genoma viral tiene el mismo sentido que un ARN mensajero.','genoma']
 ]},
 {id:'dengue-cronologia',tema:'dengue-1',titulo:'Dengue · días desde la fiebre',fuente:'GP Cursada 2025 · pp. 218–219 · Intervalos del parcial. Las guías clínicas pueden usar otros plazos.',claves:['diagnóstico de dengue','diagnóstico dengue','NS1','antígeno NS1','IgM dengue','dengue por día','dengue por días'],tipo:'serie',dibujar:cronologiaDengue,
  extra:[{zona:0,pregunta:'¿Qué material genético del virus detecta la RT-PCR en el dengue?',
   respuesta:'ARN viral|ARN|RNA|ARN del dengue|ARN de dengue|ARN del virus|ARN del virus del dengue|ARN de DENV|ARN del DENV|ARN genómico|ARN monocatenario|ácido ribonucleico|ácido ribonucleico viral',
   pista:'Pensá en el tipo de genoma de un flavivirus.'}],
  partes:[
  ['Directos|directo|método directo|métodos directos|diagnóstico directo|detección directa','NS1|antígeno NS1|Ag NS1|proteína NS1|NS 1|NS-1','Días 0–3. ¿Qué tipo de métodos prioriza la guía?','Nombrá el antígeno viral que se busca en esta etapa.','Se busca una proteína no estructural.','virus','El antígeno NS1 es una proteína del virus. Detectarlo es un método directo.'],
  ['Directos e indirectos|directos y indirectos|directo e indirecto|directo y indirecto|directos + indirectos|directo + indirecto|directos+indirectos|directo+indirecto|indirecto y directo|indirectos y directos|indirectos + directos|combinación de directos e indirectos|métodos directos e indirectos','IgM|IgM específica|anticuerpo IgM|anticuerpos IgM|IgM anti dengue|inmunoglobulina M','Días 4–6. ¿Qué dos tipos de métodos combina la guía?','¿Qué clase de anticuerpo agrega la guía?','Se suman datos del agente y de la respuesta humoral.','anticuerpo','La IgM es un anticuerpo del huésped. Su detección se suma a la búsqueda directa de un componente viral.'],
  ['Indirectos|indirecto|método indirecto|métodos indirectos|diagnóstico indirecto|serología|serológicos|métodos serológicos','Reactividad cruzada|reacción cruzada|reacciones cruzadas|anticuerpos cruzados|reactividad cruzada con otros flavivirus|reacciones cruzadas con otros flavivirus|reacción cruzada con otros flavivirus|reactividad cruzada entre flavivirus','Desde el día 7, ¿qué tipo de métodos prioriza la guía?','¿Qué fenómeno entre flavivirus puede afectar la especificidad de la serología?','Un anticuerpo puede reconocer antígenos de más de un virus.','prueba','Los anticuerpos contra otros flavivirus pueden reaccionar en una prueba de IgM para dengue.']
 ]},
 {id:'dengue-inmunidad',dibujar:dengueInmunidad,tema:'dengue-1',titulo:'Dengue · respuesta al serotipo',fuente:'GP Cursada · pp. 215–217',claves:['ADE','dengue secundario','inmunidad heterotípica','inmunidad homotípica','segunda infección dengue'],tipo:'arbol',partes:[
  ['Homotípica|inmunidad homotípica|homóloga|inmunidad homóloga','Mismo serotipo|mismo|el mismo|el mismo serotipo|serotipo inicial|serotipo original|idéntico|igual','¿Cómo se denomina la inmunidad más duradera tras la infección?','¿Frente a qué serotipo protege en relación con el primero?','El prefijo alude a igualdad.','escudo'],
  ['Heterotípica|inmunidad heterotípica|heteróloga|inmunidad heteróloga|inmunidad cruzada','Transitoria|temporal|limitada|corta|breve|de corta duración|corta duración|pasajera','¿Qué inmunidad ofrece cierta protección contra otros serotipos?','¿Cómo es su duración, en una palabra?','Puede perderse con el tiempo.','tiempo'],
  ['ADE|potenciación dependiente de anticuerpos|facilitación dependiente de anticuerpos|amplificación dependiente de anticuerpos|enhancement dependiente de anticuerpos','Permeabilidad|permeabilidad vascular|permeabilidad capilar|permeabilidad endotelial|la permeabilidad vascular','¿Con qué sigla se conoce la posible facilitación mediada por anticuerpos en una reinfección?','En el dengue con fuga de plasma, ¿qué propiedad vascular aumenta?','Una segunda infección no implica necesariamente gravedad.','sangre','La facilitación por anticuerpos puede contribuir a la gravedad. El aumento de la permeabilidad vascular favorece la fuga de plasma.']
 ]},
 {id:'amarilla-fases',dibujar:amarilla,tema:'fiebre-amarilla',titulo:'Fiebre amarilla · curso bifásico',fuente:'Apunte virus zoonóticos · pp. 9 y 11 · OMS, Fiebre amarilla',claves:['fiebre amarilla','virus amarílico','YFV','cuerpos de Councilman'],tipo:'serie',partes:[
  ['Fase febril|febril|fase febril inicial|fase inicial|inicial|período de infección|infección|fase de infección|fase virémica|período inicial','Viremia|fase virémica|virémica|viremia inicial','¿Qué fase comienza con fiebre, cefalea y mialgias?','¿Cómo se llama la presencia del virus en sangre?','Es el primer período sintomático.','sangre'],
  ['Remisión|fase de remisión|remisión transitoria|fase intermedia|intermedia|período de remisión','Desciende|baja|cede|disminuye|desaparece|remite|se resuelve|defervescencia|cae|mejora','¿Qué período de mejoría separa los dos episodios febriles?','¿Qué ocurre con la fiebre en ese intervalo?','Muchas personas se recuperan en este punto.','tiempo'],
  ['Intoxicación|fase de intoxicación|fase tóxica|tóxica|período de intoxicación|fase grave','Hígado|el hígado|hepático|hepática','Si reaparece la fiebre con ictericia, ¿qué fase puede haber comenzado?','¿Qué órgano se vincula a esa coloración amarillenta?','Solo una parte de las infecciones evoluciona así.','higado','El tramo punteado señala una posibilidad. En algunos casos reaparece la fiebre y la afectación del hígado puede causar ictericia.']
 ]},
 {id:'zika-vias',dibujar:zika,tema:'zika',titulo:'Zika · vías y manifestaciones',fuente:'GP Cursada · pp. 212–213 · OMS, Virus de Zika, transmisión y complicaciones',claves:['zika','ZIKV','síndrome congénito por zika','microcefalia'],tipo:'red',partes:[
  ['Vectorial|transmisión vectorial|vía vectorial|picadura|picadura de mosquito','Aedes|Aedes aegypti|Aedes albopictus|mosquito Aedes|género Aedes','¿Cómo se clasifica la transmisión por picadura?','¿Qué género de mosquito interviene principalmente?','También transmite dengue.','vector'],
  ['Transplacentaria|vertical|congénita|transmisión vertical|vía vertical|transmisión transplacentaria|vía transplacentaria|materno fetal|materno-fetal','Microcefalia|microcefalia congénita','¿Por qué vía puede pasar de la gestante al feto?','¿Qué posible alteración reduce el perímetro cefálico?','La madre puede haber estado asintomática.','placenta','La transmisión durante el embarazo puede causar microcefalia y otras alteraciones congénitas.'],
  ['Sexual|vía sexual|transmisión sexual|contacto sexual','Preservativo|preservativos|condón|condones|uso de preservativo|uso de condón','¿Qué vía entre parejas puede intervenir sin exposición al mosquito?','¿Qué método de barrera reduce el riesgo por esa vía?','El antecedente de viaje de la pareja puede ser relevante.','persona']
 ]},
 {id:'andes-pulmon',dibujar:andes,tema:'virus-andes',titulo:'Virus Andes · del reservorio al pulmón',fuente:'GP Cursada · pp. 221, 223–225',claves:['hantavirus','virus Andes','Andes Sur','SCPH','Oligoryzomys','ratón colilargo','síndrome cardiopulmonar'],tipo:'serie',partes:[
  ['Oligoryzomys|Oligoryzomys longicaudatus','Roedor|roedores|Rodentia|orden Rodentia|un roedor','¿Qué género de ratón colilargo se asocia al virus Andes en la guía?','¿A qué orden de mamíferos pertenece?','El nombre de la especie termina en longicaudatus.','animal'],
  ['Inhalación|vía inhalatoria|vía aérea|respiratoria|vía respiratoria|inhalación de aerosoles|aerógena','Aerosoles|aerosol|aerosoles contaminados|aerosoles de excretas|aerosoles con partículas virales|aerosoles infectados|partículas en suspensión','¿Por qué vía ingresan las partículas del ambiente al respirar?','¿Cómo se llaman las partículas suspendidas en el aire?','Diferenciá la vía de entrada del vehículo.','aire'],
  ['Endotelio|endotelio capilar|endotelio pulmonar|células endoteliales|endotelio vascular|endotelio capilar pulmonar','Permeabilidad|permeabilidad vascular|permeabilidad endotelial|permeabilidad capilar|la permeabilidad capilar','¿Qué revestimiento interno de los capilares pulmonares se afecta?','¿Qué propiedad de la barrera aumenta y permite la fuga de líquido?','El líquido puede pasar al espacio alveolar.','pulmon','El endotelio reviste los vasos. Si aumenta la permeabilidad capilar, puede acumularse líquido en el pulmón.']
 ]}
];
