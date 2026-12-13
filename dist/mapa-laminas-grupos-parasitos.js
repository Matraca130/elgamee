// Comparaciones originales, sin escala. El orden y las fuentes de las preguntas
// están en mapa-laminas-grupos.js. Las siluetas se completan con el acierto.
// Morfología de referencia: CDC DPDx (Hymenolepiasis, Dipylidium, Fascioliasis,
// Schistosomiasis, Free Living Amebic Infections, Hookworm y Trichinellosis).
const agua='#86e6de',rosa='#ffb6a8',oro='#ffda96',lila='#cdb7fa',fondo='#11233b';
const repetir=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const linea=(d,c,g=2,f='none')=>`<path d="${d}" stroke="${c}" stroke-width="${g}" fill="${f}"/>`;
const ovalo=(x,y,a,b,f,c='none',g=2)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${c}" stroke-width="${g}"/>`;
const grupo=(x,y,arte,k=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${arte}</g>`;
const espejo=arte=>arte+`<g transform="scale(-1 1)">${arte}</g>`;
const guia=linea('M-9 0H9','#7096b9',2)+ovalo(0,0,3,3,agua);
function comparar(filas){
 return (done,active,labels)=>`<g font-family="system-ui,sans-serif" stroke-linecap="round" stroke-linejoin="round">
  ${filas.map(([nombre,dibujo],i)=>{
   const paso=392/filas.length,alto=paso-9,ver=labels&&done[i],foco=active===i;
   const tinta=foco?oro:done[i]?agua:'#aac4e3',zoom=filas.length===2?1.24:1;
   const rotulo=nombre.length>17?nombre.split(' '):[nombre];
   return `<g transform="translate(0 ${4+paso*(i+.5)})" data-part="${i}" role="button" tabindex="0"
     aria-pressed="${foco}" aria-label="Zona ${i+1}${ver?'. '+nombre:''}">
    <rect x="9" y="${-alto/2}" width="502" height="${alto}" rx="18" fill="${foco?'#1c344c':'#102139'}" stroke="${tinta}" stroke-width="${foco?2.8:1.3}" stroke-opacity="${foco?1:.41}"/>
    <circle cx="42" r="18" stroke="${tinta}" stroke-width="2" fill="${foco?tinta:fondo}"/>
    ${foco?`<circle cx="42" r="24" stroke="${oro}" fill="none" stroke-dasharray="3 5" stroke-width="2"/>`:''}
    <text x="42" y="7" text-anchor="middle" font-size="20" font-weight="700" fill="${foco?fondo:tinta}">${i+1}</text>
    ${grupo(163,0,dibujo(done[i]),zoom)}
    ${grupo(265,0,guia)}
    ${ver?rotulo.map((t,j)=>`<text x="287" y="${7+(j-(rotulo.length-1)/2)*24}" fill="#d7fff5" font-style="italic" font-size="21" font-weight="650">${t}</text>`).join(''):linea('M291 5H474','#57799a',2)}
    ${done[i]&&labels?linea('M33 32l5 5 12-10',agua,3):''}
   </g>`;
  }).join('')}
 </g>`;
}

const pared=(a,b)=>ovalo(0,0,a,b,'#265778',agua,2.7)+ovalo(0,0,a-5,b-5,'#173c55','#6cafbe',1.5);
const cabeza=ovalo(0,0,11,12,'#bc7da1',rosa)+
 espejo(ovalo(5,-4,3,3,'#563d65',oro,1.3)+ovalo(4,4,3,3,'#563d65',oro,1.3));
const huevo=ovalo(0,0,12,10,'#835537',oro)+repetir(3,i=>grupo(0,0,espejo(linea('M1-2L2-7Q4-8 4-6',oro,1.2)),1,120*i));
const pulga=linea('M-18 5l-22 6-11 21h-12M-6 6L-19 25l5 11h-12M6 6L42 1l-2 26 21 6',oro,4)+
 linea('M-38 4Q-47-20-23-16Q24-36 37-15Q49 12 22 13Q-3 15-38 4Z',oro,2,'#97533e')+
 linea('M-23-15L-21 6 M-16-18L-15 7 M-8-20Q-11-5-6 10 M1-21Q-2-6 3 11 M12-23Q8-7 14 11 M23-22Q19-7 25 11 M-32 5L-37 17',oro,1.6)+ovalo(-32,-7,3,3,fondo);
const cestodos=comparar([
 ['Taenia',ok=>pared(61,34)+(ok?linea('M-40-21Q-13-13-17 3Q-3 20 12 10L13-6Q-18-2-32-24Z',rosa,2,'#925d82')+grupo(16,5,cabeza,1.28):'')],
 ['Echinococcus',ok=>pared(45,39)+(ok?[-19,16,0].map((x,i)=>grupo(x,i===2?16:-10,
  ovalo(0,0,14,13,'#264764',agua)+grupo(-5,-3,cabeza,.43)+grupo(5,3,cabeza,.43))).join(''):'')],
 ['Hymenolepis',ok=>pared(47,37)+grupo(0,0,huevo,1.6)+espejo(ovalo(19,0,3,5,oro)+
  (ok?repetir(4,j=>linea(`M20 0q${25-j*3} ${-13+j*9} 3 ${-18+j*12}q-21 ${-15+j*10} -24 0`,oro,1.3)):''))],
 ['Dipylidium',ok=>grupo(-32,0,pared(39,32)+repetir(6,i=>grupo(Math.cos(i*1.047)*21,Math.sin(i*1.047)*16,huevo,.72))+grupo(0,0,huevo,.72))+(ok?grupo(44,0,pulga,.59):'')]
]);

// Fasciola queda adherida a la hoja como metacercaria. En el segundo
// recorrido se completa la bifurcación de la cola de la cercaria.
const trematodos=comparar([
 ['Fasciola',ok=>linea('M-68 43Q-55 5-15-21T51-41',agua,5)+
  linea('M-44 13Q-83-24-65-42Q-26-44-44 13M-47 20Q-14 49 10 27Q-11-2-47 20M-13-20Q-34-43-3-56Q20-55-13-20',agua,2.3,'#207768')+
  grupo(29,-4,pared(33,33)+(ok?linea('M-15 4Q-11-22 7-19Q24-11 11 4Q5 18-9 19Q-15 17-15 4Z',oro,2,'#ad7663')+ovalo(4,-10,4,4,'#704469',rosa)+ovalo(0,4,4,4,'#704469',rosa):''))],
 ['Schistosoma',ok=>repetir(2,i=>linea(`M-65 ${i?47:-40}q12-6 24 0t24 0t24 0t24 0t24 0`,'#337da0',2))+
  linea('M-16 4C2-29 21 14 39 0',oro,6)+(ok?linea('M38 0Q49-7 60-27M38 0Q48 2 62 19',oro,4):'')+
  grupo(-38,4,ovalo(0,0,23,14,'#bb7763',oro,2.5)+ovalo(-14,0,5,5,'#7a3963',rosa)+ovalo(5,0,4,4,'#7a3963',rosa))]
]);

const ameba=puntas=>linea(puntas?'M-22-4L-33-13-18-15-14-29-5-19 8-30 11-18 29-18 20-7 32 4 20 10 20 27 6 21-6 29-12 18-28 17Z':
 'M-24-5Q-30-27-8-21Q8-16 13-20Q30-28 27-9Q19-3 24 9Q26 22 10 21Q-10 32-16 16Q-32 10-24-5Z',agua,2.5,'#276c79')+
 ovalo(-4,1,10,10,'#545a95',lila)+ovalo(-4,1,4,4,oro)+ovalo(12,-7,4,4,'#98d9de');
const libres=comparar([
 ['Naegleria',ok=>grupo(-43,4,ameba(false),.92)+
  linea('M62 50Q42 47 42 25L14 19L26-4Q20-47 49-49Q74-49 75-16',rosa,2.3,'#543d55')+
  linea('M23 14L33 2H53V15H35',oro,2.5,'#281e33')+ovalo(52,-23,21,17,'#795090',lila)+
  (ok?linea('M-14 13H21L31 10Q45 11 40-7H57',agua,3)+ovalo(41,-8,6,3,oro):'')],
 ['Acanthamoeba',ok=>grupo(-44,0,ameba(true),.91)+
  ovalo(43,0,33,35,'#29577a','#c3ddfc',3)+linea('M17-23Q-7 0 17 23','#a3dcfb',3,'#347788')+
  ovalo(25,0,8,19,'#243d57',agua)+linea('M14-18V-6M14 18V6',lila,4)+(ok?linea('M15-21Q-6 0 15 21',oro,5):'')]
]);

const musculo=repetir(4,i=>linea(`M-41 ${-24+i*16}H41`,'#ad536c',13))+
 repetir(10,i=>linea(`M${i*8-36} -29V29`,rosa,1.6));
const pulmon=espejo(linea('M4-9Q21-28 32 4Q46 46 4 29Z',rosa,2,'#944e70'))+
 linea('M0-36V-3M-21 14L0-3 21 14',agua,4)+espejo(linea('M13 8L19-2M13 8L15 18',agua,2));
const entrada=ovalo(0,0,26,21,'#885637',oro,3)+repetir(17,i=>ovalo(Math.cos(i*.37)*26,Math.sin(i*.37)*21,3.5,3.5,'#d79e62'))+
 linea('M-15-5C-16 21 20 12 13-6Q8-16-7-9T2 0',oro,3);
const boca=dientes=>ovalo(0,0,32,29,'#a8677e',rosa)+ovalo(0,0,25,20,'#452944',rosa)+
 espejo(linea(dientes?'M3 19L9-4 14 15 20-5 22 9 12 18Z':'M2 19Q7 5 24-2Q23 15 2 19Z',oro,2,'#f5ae76'));
const loffler=comparar([
 ['Ascaris lumbricoides',ok=>grupo(-48,0,entrada,.84)+grupo(34,1,pulmon)+
  (ok?linea('M18 8L34-4V-39Q45-53 54-40V-21M48-27L54-20 60-27',oro,3):'')],
 ['Ancylostoma duodenale',ok=>grupo(-42,0,boca(true))+(ok?grupo(41,0,musculo+linea('M-28-10C-32 29 35 7 13-10Q5-16-6-4',oro,4),.83):'')],
 ['Necator americanus',ok=>grupo(-42,0,boca(false))+grupo(41,0,
  linea('M-30 6Q-17-1-5 6T27 5V32H-30Z',rosa,2,'#92516d')+
  (ok?linea('M-23-32C13-50-17 8 12 17Q23 19 21 10',oro,4):''))]
]);

const pata=d=>linea(d,oro,3.5);
const piojo=ancho=>espejo(pata('M8-22L17-26 25-33M9-12L26-18 35-8M12-2L26 3 35 14')+linea('M4-25L12-34 17-35',rosa,2))+
 ovalo(0,8,ancho?21:12,ancho?15:23,'#ad6947',oro)+
 repetir(4,i=>linea(`M-9 ${6+i*5}H9`,rosa,1.5))+ovalo(0,-9,ancho?22:13,12,'#874960',oro)+ovalo(0,-24,10,9,'#c18162',oro);
const ectos=comparar([
 ['Sarcoptes scabiei',ok=>grupo(-35,0,espejo(pata('M12-17L24-26 22-33M17-5L31-13 32-21M16 9L28 14 32 25M10 17L17 24 21 34'))+
  ovalo(0,-22,9,10,'#ad6a60',oro)+ovalo(0,1,23,25,'#955666',oro)+repetir(4,i=>linea(`M-12 ${-10+i*7}q12 4 24 0`,rosa)))+
  (ok?grupo(45,0,linea('M-26-13Q-15-22 0-14T26-13V24H-26Z',rosa,2,'#99556d')+linea('M-26-14Q-15-23 0-15T26-14',oro,7)): '')],
 ['Pediculus humanus',ok=>grupo(-24,0,piojo(false))+
  linea('M38-34Q33-10 53 34','#ba8667',5)+(ok?grupo(51,-4,ovalo(0,0,8,15,'#d7af8e',oro)+linea('M-7-10H7',rosa,3),1,-14):'')],
 ['Pthirus pubis',ok=>piojo(true)+(ok?espejo(linea('M35-8q12 0 11-11q-1-5-6 1M35 14q13 4 13-10q-2-5-7 0',oro,5)):'')],
 ['Pulex irritans',ok=>grupo(-20,-2,pulga,.91)+(ok?ovalo(59,-2,6,28,'#a75d47',oro)+linea('M37-2H48M42-7L48-2 42 3M81-2H70M76-7L70-2 76 3',agua):'')]
]);

const gato=linea('M-30-6L-33-35-14-21Q0-25 14-21L33-35 30-5Q40 30 0 34Q-40 30-30-6Z',oro,2.5,'#915969')+
 espejo(ovalo(15,-4,5,3,agua)+linea('M9 12L39 8M9 15L39 20',oro))+linea('M-5 6L0 11 5 6Z',rosa,2,rosa);
const triatoma=espejo(pata('M6-15L17-25 24-35M7-8L22-5 29 5M9 5L25 15 27 31')+
 linea('M4-27L12-37 19-40',rosa))+ovalo(0,10,16,25,'#392f44',rosa,3)+
 espejo(repetir(4,i=>linea(`M${13-i*i*.37} ${i*9-2}l-4 1`,oro,3)))+
 linea('M-13-6L-8-19H8L13-6Z M-4-19L-2-37H2L4-19Z M-9-5L8 24M9-5L-8 24',rosa,2,'#633e54');
const heteroxenos=comparar([
 ['Toxoplasma gondii',ok=>grupo(-40,0,pared(30,30)+repetir(6,i=>grupo(Math.sin(i*1.047)*16,Math.cos(i*1.047)*16,
  linea('M-11-4Q0 2 11-4Q2 11-11-4Z',oro,1.5,'#f3a873')+ovalo(0,1,2,2,'#723657'),.78,90-i*60)))+(ok?grupo(42,0,gato,.86):'')],
 ['Trypanosoma cruzi',ok=>grupo(-37,0,linea('M-27-21C-46 40 40 42 24-24Q13 28-27-21Z',agua,2,'#37899d')+
  linea('M-22 2Q-6 18 6 7T25-16Q37-34 17-40',agua)+ovalo(2,16,6,5,'#624b9b',lila)+ovalo(-23,-4,4,4,oro))+
  (ok?grupo(45,0,triatoma):'')]
]);

const eosinofilia=comparar([
 ['Ascaris lumbricoides',ok=>grupo(-48,0,entrada,.85)+grupo(35,0,pulmon)+
  (ok?linea('M-22 0Q-8-31 5 1T26 11Q32 4 25 1',oro,3.5):'')],
 ['Strongyloides stercoralis',ok=>linea('M-50-25H43Q61-25 55-7T21 7H-23Q-39 7-25 26H55',rosa,15)+
  linea('M-50-25H43Q61-25 55-7T21 7H-23Q-39 7-25 26H55','#95425d',8)+
  (ok?linea('M28 27C76 53 92-45 21-25M29-34L20-25 32-20',oro,4):'')],
 ['Trichinella spiralis',ok=>grupo(0,0,(ok?musculo:'')+ovalo(0,0,31,18,'#683556',rosa)+
  linea('M-22 6C-21-19 28-15 20 3S-17 15-11 0Q-5-9 7-2T0 4',oro,3),1.37,-13)]
]);

export const dibujosParasitos={
 'grupo-cestodos':cestodos,'grupo-trematodos':trematodos,'grupo-libres':libres,
 'grupo-loffler':loffler,'grupo-ectos':ectos,'grupo-heteroxenos':heteroxenos,
 'grupo-eosinofilia':eosinofilia
};
