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
const accesorias=['Gen VIH-1','Gen VIH-2'];
// Los signos son los del enunciado de mapa-casos-*. Se deja en interrogación
// un resultado pendiente. No se dibuja la interpretación del perfil.
const paneles={
 'hepatitis-a':{
  'Ictericia reciente':panel(vha,'++',1),
  'Control de rutina':panel(vha,'+-',0),
  'Sin antecedentes':panel(vha,'--')
 },
 'hepatitis-b':{
  'Personal de salud':panel(vhb,'-+-',1),
  'Dos anticuerpos':panel(vhb,'-++',2),
  'Panel negativo':panel(vhb,'---'),
  'Primer episodio':panel(faseB,'++',1),
  'En recuperación':panel(faseB,'-+',0),
  'Control a los 7 meses':panel(faseB,'+-',0)
 },
 'hepatitis-c':{
  'ARN indetectable':panel(vhc,'+-',1),
  'ARN detectable':panel(vhc,'++',1),
  'ARN pendiente':panel(vhc,'+?',1)
 },
 'vih-2':{
  'Solo se buscó VIH-1':panel(['ARN VIH-1'],'-'),
  'Pruebas discordantes':panel(['Dif. VIH-2','ARN VIH-2'],'+-',1),
  'Pruebas concordantes':panel(['Dif. VIH-1','ARN VIH-1'],'++',1),
  'Accesoria del VIH-1':panel(accesorias,'+-',0),
  'Accesoria del VIH-2':panel(accesorias,'-+',1)
 },
 'epstein-barr':{
  'Perfil A':panel(vca,'++-',0),
  'Perfil B':panel(vca,'-++',2),
  'Perfil C':panel(vca,'---')
 }
};
const dias={
 'dengue-1':{valores:[2,5,7],entradas:['Día 2','Día 5','Día 7']},
 citomegalovirus:{valores:[8,12,40],entradas:['Saliva · día 8','Orina · día 12','Orina · día 40']}
};

// Variantes que comparten el mismo icono de origen o necesitan dos datos.
// Para las demás se usa directamente la viñeta de entrada del curso.
const detalles={
 'dengue-1':{
  'Mala perfusión':['globulo','gotas']
 },
 'fiebre-amarilla':{
  'Recaída':['fiebre','higado'],'Primeros síntomas':['picadura','fiebre'],
  'Zona urbana':['mosquito','cabeza'],'Fiebre reciente':['fiebre']
 },
 zika:{
  'Artralgias':['articulacion'],'ARN indetectable':['reloj','pcr']
 },
 'virus-andes':{
  'Salpicadura ocular':['gotas','ojo'],'Disnea e hipoxemia':['pulmon','gotas'],
  'Hematocrito en alza':['globulo'],'Hipotensión':['vasos','gotas'],'Dos sueros':['muestra','muestra']
 },
 'influenza-a':{
  'Entre temporadas':['mutacion','anticuerpo'],'Subtipo nuevo':['antigeno','alerta'],'Más consultas':['calendario','cabeza'],
  'Brotación':['salida'],'Nueva partícula':['proteina','envoltura'],'Síntesis de NP':['nucleo','arn']
 },
 'influenza-b':{
  'Anticuerpos previos':['anticuerpo','mutacion'],'Árboles distintos':['arn','arn'],
  'Comparación con A':['antigeno','alerta']
 },
 'influenza-c':{
  'Registro de linajes':['calendario','arn'],'Registro de subtipos':['antigeno','arn'],
  'Separación':['proteina','receptor'],'Entrada':['fusion']
 },
 'virus-sincicial-respiratorio':{
  'Vía aérea pequeña':['bebe','pulmon'],'Recién nacido':['bebe','anticuerpo'],
  'Gestante vacunada':['embarazo','vacuna']
 },
 'parainfluenza-1':{
  'Bronquiolos':['pulmon'],'Crup infantil':['cabeza','garganta'],
  'Vía baja en bebés':['bebe','pulmon'],'Paso de membranas':['fusion']
 },
 'metapneumovirus-humano':{
  'Una hebra':['envoltura','arn'],'Mensajero listo':['celula','arn'],
  'Inmunofluorescencia':['proteina','anticuerpo']
 },
 rinovirus:{
  'Dolor localizado':['oido'],'Molde negativo':['arn','arn']
 },
 adenovirus:{
  'Pileta compartida':['agua','ojo'],'Vejiga':['orina','globulo'],
  'Caras del icosaedro':['capsula'],'ADN ya copiado':['nucleo','capsula']
 },
 'sars-cov-2':{
  'Inflamación pulmonar':['pulmon','gotas'],'Microcirculación':['trombo'],
  'IgG frente a S':['igg','antigeno']
 },
 'hepatitis-a':{'Adulto sintomático':['orina','ojo']},
 'hepatitis-b':{'Copia del genoma':['arn','adn']},
 'hepatitis-c':{
  'Piel y riñón':['piel','rinon'],'Hígado':['higado'],
  'Empaquetar el ARN':['arn','capsula'],'Entrar al hepatocito':['envoltura','higado']
 },
 'vih-1':{
  'Lactante expuesto':['bebe','anticuerpo'],'Adulto sin estudios':['cabeza'],
  'Matriz y cápside':['envoltura','capsula'],'Unión y fusión':['receptor','fusion'],
  'Tras la entrada':['arn','adn'],'En el núcleo':['nucleo','adn']
 },
 'herpes-simple-1':{
  'Entre brotes':['latencia'],'Desde el labio':['boca','nervio'],
  'Hacia la piel':['nervio','piel'],'Pródromo focal':['boca','erupcion'],
  'Primer episodio':['fiebre','boca']
 },
 'herpes-simple-2':{
  'Primoinfección':['embarazo','calendario'],'Historia de años':['embarazo','reloj'],
  'Sin antecedentes':['embarazo']
 },
 'varicela-zoster':{
  'Frente y párpado':['nervio','ojo'],'Inmunodepresión':['linfocito','erupcion']
 },
 citomegalovirus:{'Dos consultas':['calendario','igg'],'Proteína viral':['globulo','antigeno']},
 'herpesvirus-humano-6':{
  'Cae la fiebre':['fiebre','erupcion'],'VHH-6B':['linfocito','receptor'],
  'Patrón familiar':['cabeza','adn'],'Cuadro neurológico':['cerebro','adn']
 },
 'herpesvirus-humano-7':{
  'Glándula salival':['boca','gotas'],'Máculas en tronco':['erupcion'],
  'Ardor localizado':['boca','piel'],'PCR en saliva':['boca','pcr']
 },
 'herpesvirus-humano-8':{
  'Piel y paladar':['piel','boca'],'Ganglios y bazo':['ganglio','bazo'],
  'Núcleo infectado':['nucleo','adn'],'Lesión cutánea':['piel','vasos'],
  'Biopsia':['tejido','lupa'],'Inspección':['piel','ojo'],'Saliva':['boca','pcr']
 }
};

export function detalleVirus(id,caso){
 if(!caso?.origen||caso.oral||!caso.entrada)return;
 const nombre=caso.entrada,registro=paneles[id]?.[nombre];
 if(registro)return {panel:registro};
 const calendario=dias[id],indice=calendario?.entradas.indexOf(nombre);
 if(indice>=0)return {dias:calendario.valores,indice};
 if(id==='metapneumovirus-humano'&&['Ocho genes','Diez genes'].includes(nombre))
  return {genes:nombre==='Ocho genes'?8:10};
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
// Los bloques ocupan una única hebra. El barrido distingue ocho y diez genes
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
