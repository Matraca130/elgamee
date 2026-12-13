import {ilustrar,paso} from './mapa-curso-iconos.js';

// Animación sin reloj propio. Tanto la barra de tiempo como el reproductor
// usan exactamente el mismo dibujo. Los tiempos cortos aparecen antes de 0,95.
const tau=Math.PI*2;
const acento={Helmintos:'#ffd288',Protozoos:'#72efd5',Virus:'#9edbff',Vectores:'#dac1ff','Ectoparásitos':'#dac1ff'};
const etiquetas={
 personaje:'Agente',intestino:'Intestino',higado:'Hígado',pulmon:'Pulmón',musculo:'Músculo',cerebro:'Encéfalo',
 corazon:'Corazón',piel:'Piel',ojo:'Ojo',sangre:'Sangre',celula:'Célula',ganglio:'Ganglio',placenta:'Placenta',
 bebe:'Recién nacido',boca:'Vía oral',nariz:'Nariz',garganta:'Vía aérea',agua:'Agua',carne:'Carne',verduras:'Verduras',chacinados:'Chacinados',
 cerdo:'Cerdo',gato:'Gato',perro:'Perro',roedor:'Roedor',suelo:'Suelo',mano:'Contacto',picadura:'Picadura',
 mosquito:'Mosquito',garrapata:'Garrapata',pelo:'Pelo',ropa:'Ropa',huevo:'Huevo',larva:'Larva',quiste:'Quiste',
 adulto:'Adulto',heces:'Heces',orina:'Orina',cinta:'Cinta adhesiva',lupa:'Observación',muestra:'Muestra',
 pcr:'Prueba molecular',anticuerpo:'Anticuerpos',igg:'IgG',igm:'IgM',antigeno:'Antígeno',vacuna:'Vacuna',fiebre:'Fiebre',
 diarrea:'Diarrea',erupcion:'Erupción',gotas:'Gotículas',aire:'Aire',adn:'ADN',arn:'ARN',nucleo:'Núcleo',
 envoltura:'Envoltura',fusion:'Fusión',receptor:'Receptor',capsula:'Cápside',proteina:'Proteínas',
 latencia:'Latencia',replicacion:'Replicación',mutacion:'Variación',salida:'Liberación',barrera:'Barrera',
 reloj:'Tiempo',alerta:'Precaución',calendario:'Cronología',condon:'Prevención',articulacion:'Articulación',
 rinon:'Riñón',nervio:'Neurona',globulo:'Glóbulos rojos',plaqueta:'Plaquetas',linfocito:'Linfocito',
 bazo:'Bazo',oido:'Audición',ulcera:'Úlcera',test:'Prueba',embarazo:'Embarazo',tejido:'Tejido',
 manoBoca:'Mano y boca',analisis:'Análisis',memoria:'Memoria inmune',medula:'Médula',vasos:'Vasos',
 trombo:'Trombo',inflamacion:'Inflamación',cabeza:'Cabeza',vector:'Vector',protozoo:'Protozoo',
 helminto:'Helminto',virus:'Virus'
};
function circulo(c,x,y,r,f,b=null,w=2,arco=1){
 if(r<=0||arco<=0)return;
 c.beginPath();c.arc(x,y,r,-Math.PI/2,tau*arco-Math.PI/2);
 if(f){c.fillStyle=f;c.fill()}
 if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}
}
function letra(c,txt,x,y,max,tam,color,ancho=700){
 c.save();c.textAlign='center';c.textBaseline='middle';
 const fuente=n=>{c.font=ancho+' '+n+'px system-ui, sans-serif'};
 fuente(tam);
 let lineas=[txt];
 if(c.measureText(txt).width>max){
  let largo=Infinity;
  for(let i=1;i<txt.length;i++){
   if(txt[i]!==' ')continue;
   const a=txt.slice(0,i),b=txt.slice(i+1),an=Math.max(c.measureText(a).width,c.measureText(b).width);
   if(an<largo){lineas=[a,b];largo=an}
  }
  while(tam>16&&lineas.some(s=>c.measureText(s).width>max))fuente(--tam);
 }
 c.fillStyle=color;
 lineas.forEach((s,j)=>c.fillText(s,x,y+(j-(lineas.length-1)/2)*tam*1.14,max));
 c.restore();
}
function disco(c,x,y,r,col){
 const g=c.createRadialGradient(x-r*.27,y-r*.5,0,x,y,r);
 g.addColorStop(0,'#354c71');g.addColorStop(1,'#14203b');
 circulo(c,x,y,r,g,col+'67',2);
 circulo(c,x,y,r-5,null,col+'22',1.4);
}
function estela(c,x,y,x1,y1,avance,col,signo){
 const dx=x1-x,dy=y1-y,curva=-16*signo;
 function punto(k){return [x+dx*k,y+dy*k+curva*4*k*(1-k)]}
 function linea(k,color,w){
  c.beginPath();c.moveTo(x,y);
  c.quadraticCurveTo(x+dx*k*.5,y+dy*k*.5+curva*2*k,...punto(k));
  c.strokeStyle=color;c.lineWidth=w;c.stroke();
 }
 linea(1,'#43557c',3);
 if(!avance)return;
 linea(avance,col,3.4);
 if(avance<1){
  const [xx,yy]=punto(avance);
  circulo(c,xx,yy,11,col+'33');circulo(c,xx,yy,5.2,'#fffeec');
 }else{
  const a=Math.atan2(dy-curva*4,dx);
  c.save();c.translate(x1,y1);c.rotate(a);c.strokeStyle=col;c.lineWidth=3.8;
  c.beginPath();c.moveTo(-11,-7);c.lineTo(0,0);c.lineTo(-11,7);c.stroke();c.restore();
 }
}
// Sólo se usa el retrato original cuando coincide con el estadio de la viñeta.
function retrato(d,k,imgs){
 if(d.tema==='triatoma-infestans'&&k.endsWith('mastigota'))return imgs['trypanosoma-cruzi-'+k];
 if(k==='quiste')return imgs[d.imagenes.find(id=>id.includes('-quiste-')||id.endsWith('-quiste')||id.endsWith('-cisticerco'))];
 if(k==='huevo')return imgs[d.imagenes.find(id=>id.endsWith('-huevo'))];
 if(['adulto','personaje'].includes(k)||k==='protozoo'&&d.grupo==='Protozoos'||
   k==='vector'&&(d.grupo==='Vectores'||d.tema==='pediculus-humanus')||k==='mosquito'&&d.tema==='aedes-aegypti')return imgs[d.portada];
}
function icono(c,tipo,x,y,r,t,d,imgs){
 c.save();c.translate(x,y);c.scale(r/50,r/50);c.translate(-50,-50);
 ilustrar(c,tipo,t,retrato(d,tipo,imgs),d.tema);
 c.restore();
}
function fondo(c,col){
 const g=c.createRadialGradient(399,142,15,395,165,490);
 g.addColorStop(0,'#293b63');g.addColorStop(.64,'#14203a');g.addColorStop(1,'#0c1528');
 c.fillStyle=g;c.fillRect(0,0,800,380);
 for(let i=0;i<84;i++){
  circulo(c,(i*643)%799,(i*257+65)%380,1+i%3*.47,i%4?col+'23':'#d0efff46');
 }
}
export function cuadro(c,tema,i,t,imgs,clave,d){
 const caso=d.grupos[i]?.casos.find(x=>x.clave===clave)||d.escenas[i].caso;
 const col=acento[d.grupo]||'#91fce4',dest='#87f2cb';
 c.save();c.lineCap=c.lineJoin='round';c.beginPath();c.rect(0,0,800,380);c.clip();fondo(c,col);
 const izq=paso(t,0,.19),centro=paso(t,.12,.28),der=paso(t,.64,.8);
 const escena=paso(t,.13,.73);
 const nombre=tema==='epstein-barr'?'Virus de Epstein-Barr':d.titulo;
 letra(c,nombre,400,33,670,27,col,700);
 const via=caso.oral?0:1;
 estela(c,194,167,272,162,paso(t,.035,.24),col,via);
 estela(c,528,162,606,167,paso(t,.53,.76),dest,-via);
 disco(c,400,170,117,col);
 circulo(c,400,170,117,null,col+'bc',3,paso(t,.15,.69));
 c.save();c.globalAlpha=.64+.36*centro;c.translate(400,170);
 const zoom=.94+.16*centro;c.scale(zoom,zoom);
 d.firma(c,tema,escena,caso,imgs);
 c.restore();
 for(const [x,k,avance,local,color] of [[111,caso.origen,izq,paso(t,0,.26),col],[689,caso.destino,der,paso(t,.67,.945),dest]]){
  c.save();
  c.globalAlpha=.28+.72*avance;disco(c,x,167,74,color);circulo(c,x,167,74,null,color,2.9,avance);
  c.globalAlpha=.1+.9*avance;
  icono(c,k,x,167,50+17*avance,local,d,imgs);c.restore();
 }
 c.globalAlpha=.7+.3*izq;
 letra(c,caso.oral?etiquetas[caso.origen]:caso.entrada,112,290,207,25,'#f4f8ff');
 c.globalAlpha=.4+.6*centro;
 letra(c,caso.oral?caso.entrada:caso.medio,400,329,330,26,col);
 c.globalAlpha=.11+.89*der;
 letra(c,caso.oral?etiquetas[caso.destino]:caso.salida,688,290,209,25,dest);
 c.restore();
}
export function dibujarEntrada(canvas,caso,datos,animar,portada){
 const c=canvas.getContext('2d');if(!c)return;
 const col=acento[datos.grupo]||'#75dfcf',id=datos.portada;
 const inicio=performance.now();let frame=0;
 function pintar(ahora){
  const t=animar?Math.min(1,(ahora-inicio)/1600):1;
  c.setTransform(canvas.width/280,0,0,canvas.height/210,0,0);
  c.clearRect(0,0,280,210);c.save();c.lineCap=c.lineJoin='round';
  const v=paso(t,0,.8);
  circulo(c,136,103,94,col+'0d',col+'30',1.4);
  circulo(c,136,103,94,null,col+'ab',2.7,paso(t,.04,.93)*.75);
  circulo(c,136,9,4,col);
  const img=portada.complete&&portada.naturalWidth?portada:null;
  icono(c,caso.origen,136,103,78+15*v,t,datos,{[id]:img});
  if(img&&!['adulto','personaje','vector','mosquito'].includes(caso.origen)){
   const s=60+10*paso(t,.25,.85);
   disco(c,216,164,38,col);
   c.drawImage(img,216-s/2,164-s/2,s,s);
  }
  c.restore();
  if(animar&&t<1&&canvas.isConnected&&!document.hidden)frame=requestAnimationFrame(pintar);
 }
 function terminar(){cancelAnimationFrame(frame);portada.removeEventListener('load',alCargar)}
 function alCargar(){if(canvas.isConnected&&(!animar||performance.now()-inicio>=1600))pintar(inicio+1800)}
 if(!portada.complete)portada.addEventListener('load',alCargar,{once:true});
 pintar(inicio);
 return terminar;
}
