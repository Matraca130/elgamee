// La identidad de cada tema se conserva. La segunda parte del gesto enfoca
// únicamente datos visibles en la consigna. El tiempo lo controla el visor.
import {ilustrar,paso} from './mapa-curso-iconos.js';

const noche='#101b37',borde='#6894c5',tiza='#f4f8ff',oro='#ffd476',aqua='#7ff4d8';
const panel=(rotulos,signos,foco)=>({rotulos,signos,foco});
const vhb=['HBsAg','anti-HBs','anti-HBc total'];
const faseB=['HBsAg','IgM anti-HBc'];
const vha=['Total VHA','IgM VHA'];
const vhc=['anti-VHC','ARN'];
const vca=['VCA IgM','VCA IgG','EBNA IgG'];
// Solo se resaltan datos explícitos en las consignas de mapa-casos-*.
// Las condiciones usan sus títulos actuales, sin recurrir a la solución,
// la hipótesis elegida ni las explicaciones que aparecen tras el intento.
const paneles={
 'hepatitis-a':{
  'Caso índice':panel(vha,'++',1),
  'Conviviente A':panel(vha,'+-',0),
  'Conviviente B':panel(vha,'--')
 },
 'hepatitis-b':{
  'Control laboral':panel(vhb,'-+-',1),
  'Control prenatal':panel(vhb,'-++',2),
  'Estudio de ingreso':panel(vhb,'---'),
  'Consulta inicial':panel(faseB,'++',1),
  'Consulta de seguimiento':panel(faseB,'-+',0),
  'Control anual':panel(faseB,'+-',0)
 },
 'hepatitis-c':{
  'Control tras el alta':panel(vhc,'+-',1),
  'Chequeo laboral':panel(vhc,'++',1),
  'Donante':panel(vhc,'+?',1)
 },
 'vih-2':{
  'Primer informe':panel(['ARN VIH-1'],'-'),
  'Segundo informe':panel(['Dif. VIH-2','ARN VIH-2'],'+-',1),
  'Tercer informe':panel(['Dif. VIH-1','ARN VIH-1'],'++',1),
  'Genoma A':panel(['VIH-2','Predominante'],'+-',0),
  'Genoma B':panel(['Curso más lento','Predominante'],'-+',1)
 },
 'epstein-barr':{
  'Perfil A':panel(vca,'++-',0),
  'Perfil B':panel(vca,'-++',2),
  'Perfil C':panel(vca,'---')
 }
};
const dias={'dengue-1':[2,5,7],citomegalovirus:[8,12,40]};

// Variantes que comparten el mismo icono de origen o necesitan dos datos.
// Para las demás se usa directamente la viñeta de entrada del curso.
const detalles={
 'dengue-1':{'Mala perfusión':['globulo','gotas']},
 'fiebre-amarilla':{
  'Recaída':['fiebre','higado'],'Primeros síntomas':['picadura','fiebre'],
  'Casos locales':['mosquito','cabeza'],'Fiebre reciente':['fiebre']
 },
 zika:{
  'Artralgias':['articulacion'],'ARN indetectable':['reloj','pcr']
 },
 'virus-andes':{
  'Salpicadura ocular':['gotas','ojo'],'Disnea e hipoxemia':['pulmon','gotas'],
  'Hematocrito en alza':['globulo'],'Hipotensión':['vasos','gotas'],'Dos sueros':['muestra','muestra']
 },
 'influenza-a':{
  'Dos inviernos':['mutacion','anticuerpo'],'Primeros casos':['antigeno','alerta'],'Pico de consultas':['calendario','cabeza'],
  'Salida del epitelio':['salida'],'Nueva partícula':['proteina','envoltura'],'Síntesis de NP':['proteina','arn']
 },
 'influenza-b':{
  'Reinfección':['anticuerpo','mutacion'],'Árboles distintos':['arn','arn'],
  'Comparación con A':['antigeno','alerta']
 },
 'influenza-c':{
  'Informe histórico':['calendario','arn'],'Boletín de invierno':['antigeno','arn'],
  'Partícula liberada':['proteina','receptor'],'Después de la unión':['envoltura','receptor']
 },
 'virus-sincicial-respiratorio':{
  'Primer episodio':['bebe','pulmon'],'Recién nacido':['bebe','anticuerpo'],
  'Gestante':['embarazo','vacuna']
 },
 'parainfluenza-1':{
  'Primer episodio':['pulmon'],'Brote en el jardín':['cabeza','garganta'],
  'Sala de lactantes':['bebe','pulmon'],'Tras la adhesión':['fusion']
 },
 'metapneumovirus-humano':{
  'Informe B':['envoltura','arn'],'Informe C':['arn','proteina'],
  'Primera lectura':['celula','arn'],'Fluorescencia':['proteina','anticuerpo']
 },
 rinovirus:{
  'Irritabilidad':['oido'],'Hebra intermedia':['arn','arn']
 },
 adenovirus:{
  'Pileta compartida':['agua','ojo'],'Guardia pediátrica':['orina','globulo'],
  'Distribución':['capsula'],'Etapa B':['nucleo','capsula']
 },
 'sars-cov-2':{
  'Compromiso pulmonar':['pulmon','gotas'],'Hallazgo vascular':['trombo'],
  'Control serológico':['igg','antigeno']
 },
 'hepatitis-a':{'Primera consulta':['orina','ojo']},
 'hepatitis-b':{'Intermediario':['arn','adn']},
 'hepatitis-c':{
  'Piel y riñón':['piel','rinon'],'Hígado':['higado'],
  'Partícula madura':['arn','capsula'],'Primer contacto':['envoltura','anticuerpo']
 },
 'vih-1':{
  'Consulta pediátrica':['bebe','anticuerpo'],'Control de ingreso':['cabeza'],
  'Tamizaje precoz':['test','capsula'],'Reconocimiento':['receptor','fusion'],
  'Primera etapa':['arn','adn'],'Persistencia':['nucleo','adn']
 },
 'herpes-simple-1':{
  'Intervalo':['nervio','adn'],'Primoinfección':['boca','nervio'],
  'Recidiva':['nervio','piel'],'Brote focal':['boca','erupcion'],
  'Infancia':['fiebre','boca']
 },
 'herpes-simple-2':{
  'Final del embarazo':['embarazo','calendario'],'Nuevo brote':['embarazo','reloj'],
  'Entrevista':['embarazo']
 },
 'varicela-zoster':{
  'Dolor facial':['nervio','ojo'],'Trasplante':['linfocito','erupcion']
 },
 citomegalovirus:{'Episodio A':['calendario','igg'],'Informe sin título':['globulo','antigeno']},
 'herpesvirus-humano-6':{
  'Curso de la fiebre':['fiebre','erupcion'],'Virus A':['linfocito','receptor'],
  'Dos generaciones':['cabeza','adn'],'Cuadro neurológico':['cerebro','adn']
 },
 'herpesvirus-humano-7':{
  'Conviviente sano':['boca','gotas'],'Caso A':['erupcion'],
  'Caso B':['boca','piel'],'Sin lesiones':['boca','pcr']
 },
 'herpesvirus-humano-8':{
  'Lesiones mucosas':['piel','boca'],'Fiebre recurrente':['ganglio','bazo'],
  'División celular':['nucleo','adn'],'Histología':['piel','vasos'],
  'Hallazgo A':['tejido','lupa'],'Hallazgo B':['piel','ojo'],'Hallazgo C':['boca','pcr']
 }
};

export function detalleVirus(id,caso){
 if(!caso?.origen||caso.oral||!caso.entrada)return;
 const nombre=caso.entrada,registro=paneles[id]?.[nombre];
 if(registro)return {panel:registro};
 const calendario=dias[id],dia=calendario&&nombre.match(/(?:^| )día (\d+)$/iu);
 if(dia){
  const indice=calendario.indexOf(Number(dia[1]));
  if(indice>=0)return {dias:calendario,indice};
 }
 if(id==='metapneumovirus-humano'&&nombre==='Informe A')return {genes:8};
 return {iconos:detalles[id]?.[nombre]||[caso.origen]};
}

function pieza(c,x,y,k,pintar){
 if(k<=0)return;
 c.save();c.translate(x,y);c.scale(k,k);pintar();c.restore();
}
function circulo(c,x,y,r,color,marco,grosor=2.5){
 c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill();
 if(marco){c.strokeStyle=marco;c.lineWidth=grosor;c.stroke()}
}
function tarjeta(c,x,y,w,h,color,marco){
 const r=Math.min(12,w/2,h/2);
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
 c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
 c.fillStyle=color;c.fill();
 if(marco){c.strokeStyle=marco;c.lineWidth=2.5;c.stroke()}
}
function texto(c,s,x,y,size,color,w){
 c.font='700 '+size+'px system-ui, sans-serif';
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
 c.fillText(s,x,y,w);
}
function linea(c,x,y,u,v,color,w){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
 c.lineWidth=w;c.strokeStyle=color;c.stroke();
}

// La fila en foco tiene además un contorno, para que el color sea opcional.
function perfil(c,t,{rotulos,signos,foco}){
 const n=rotulos.length;
 for(const [i,nombre] of rotulos.entries()){
  const p=paso(t,.23+i*.09,.65+i*.09),y=52-(n-1-i)*34;
  const signo=signos[i],actual=i===foco;
  pieza(c,0,y+5*(1-p),p,()=>{
   tarjeta(c,-79,-15,158,30,actual?'#274469':noche,actual?oro:borde);
   if(actual){
    linea(c,-85,-7,-78,0,oro,4);
    linea(c,-85,7,-78,0,oro,4);
   }
   texto(c,nombre,-17,0,19,actual?oro:tiza,112);
   const color=signo==='+'?aqua:signo==='-'?'#d9e6ff':oro;
   circulo(c,58,0,12,color);
   if(signo==='?')texto(c,'?',58,0,18,noche,18);
   else{
    linea(c,51,0,65,0,noche,3.5);
    if(signo==='+')linea(c,58,-7,58,7,noche,3.5);
   }
  });
 }
}
function cronologia(c,t,{dias,indice}){
 // Son tres hitos de estudio, con sus valores originales.
 const p=paso(t,.27,.94),x=-54+54*indice;
 texto(c,'DÍA',43,-56,19,tiza,47);
 texto(c,''+dias[indice],43,-22,43,oro,55);
 tarjeta(c,-80,5,160,61,noche,borde);
 linea(c,-56,23,56,23,borde,5);
 const posicion=-61+(x+61)*p;
 linea(c,-61,23,posicion,23,aqua,5);
 for(const [j,d] of dias.entries()){
  const u=-54+54*j;
  circulo(c,u,23,5,tiza);
  texto(c,''+d,u,48,22,j===indice?oro:tiza,35);
 }
 circulo(c,posicion,23,10,oro,noche,3);
 linea(c,posicion,11,posicion,16,oro,5);
}
// Los bloques ocupan una única hebra. El barrido muestra los ocho genes
// incluso con el reproductor detenido y sin escribir una respuesta.
function hebra(c,t,n){
 const dx=140/n;
 for(let fila=0;fila<2;fila++){
  const y=8+fila*38;
  linea(c,-69,y,69,y,borde,5);
  if(fila===0){
   c.beginPath();c.arc(69,y+19,19,-Math.PI/2,Math.PI/2);
   c.strokeStyle=borde;c.lineWidth=5;c.stroke();
  }
  for(let j=0;j<n/2;j++){
   const i=j+fila*n/2,p=paso(t,.29+i*.05,.51+i*.05);
   const x=(fila?-1:1)*(-70+(2*j+1)*dx);
   pieza(c,x,y,p,()=>tarjeta(c,-dx+2,-12,dx*2-4,24,i%2?oro:aqua,noche));
  }
 }
}
function dato(c,t,iconos,id){
 const par=iconos.length===2,r=par?39:49;
 for(const [j,tipo] of iconos.entries()){
  const p=paso(t,.25+.11*j,.7+.11*j),x=par?j===0?-42:42:35,y=par?38:35;
  pieza(c,x,y+12*(1-p),p,()=>{
   const g=c.createRadialGradient(-11,-14,2,0,0,r);
   g.addColorStop(0,'#39537d');g.addColorStop(1,noche);
   circulo(c,0,0,r+2,noche);
   circulo(c,0,0,r,g,borde);
   const k=r*.0185;
   pieza(c,-50*k,-50*k,k,()=>ilustrar(c,tipo,paso(t,.32+.11*j,.87+.11*j),null,id));
  });
 }
}

// La vista amplia ya representa la entrada a la izquierda. En la miniatura
// la misma información se integra al dibujo, sin una segunda ventana o reloj.
export function conPista(c,id,t,caso,miniatura,motivo){
 const detalle=detalleVirus(id,caso);
 if(!detalle||detalle.iconos&&!miniatura){motivo();return}
 dibujarPista(c,id,t,detalle,motivo);
}

export function dibujarPista(c,id,t,detalle,motivo){
 const {panel,dias,genes,iconos}=detalle;
 const mover=paso(t,.08,.58);
 let x=0,y=-41,k=.54;
 if(panel){
  const n=panel.rotulos.length;
  y=18-25*n;k=.83-.145*n;
 }else if(dias){x=-31;y=-39;k=.48}
 else if(genes){y=-49;k=.48}
 else if(iconos.length===1){x=-23;y=-23;k=.7}
 c.save();c.lineCap=c.lineJoin='round';
 pieza(c,x*mover,y*mover,1-(1-k)*mover,motivo);
 if(panel)perfil(c,t,panel);
 else if(dias)pieza(c,0,0,paso(t,.19,.55),()=>cronologia(c,t,detalle));
 else if(genes)pieza(c,0,0,paso(t,.19,.55),()=>hebra(c,t,genes));
 else dato(c,t,iconos,id);
 c.restore();
}
