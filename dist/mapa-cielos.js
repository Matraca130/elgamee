// La distribución es efímera. Ninguna semilla procede del texto del mapa.
export function generador(semilla){
 return ()=>((semilla=(Math.imul(1664525,semilla)+1013904223)>>>0)/4294967296);
}
const formas=[
 // forma, brazos, giro, inclinación mínima, neblina, gas, núcleo
 ['espiral',2,5.4,.46,'#536eb6','#9bbdff','#ffe0b1'],
 ['barrada',2,3.2,.62,'#a45848','#ffbb77','#ffe2ad'],
 ['anular',2,3.5,.55,'#5169c1','#8bd2ff','#ffcc9e'],
 ['irregular',3,2.7,.74,'#24537b','#75f2d6','#e1e4ff'],
 ['pareja',3,3.6,.68,'#6659a6','#99d2ff','#ffdfb9'],
 ['lente',2,4.2,.47,'#914546','#ffc396','#fff2dc'],
 ['remolino',1,4.4,.67,'#315ca1','#80e3ff','#fff6dc'],
 ['sombrero',2,2,.52,'#943e35','#ffb687','#fff1d9'],
 ['floculenta',5,3.6,.70,'#803e86','#ed9bce','#ffe5c1'],
 ['polar',2,1.8,.71,'#385392','#8fddff','#ffddac'],
 ['abanico',5,1.5,.72,'#703675','#ffa1cf','#fff4dc'],
 ['capas',4,1.9,.69,'#995442','#ffc19a','#fff2ce'],
 ['cuatro',4,2.85,.74,'#3852ae','#94baff','#ffe4b6'],
 ['rueda',10,1.25,.72,'#18736c','#82f9d5','#fff1be'],
 ['collar',7,2.2,.71,'#784c9e','#dfadff','#ffefcb']
];
function barajar(valores,azar){
 const elegidos=valores.slice();
 for(let n=elegidos.length;n>1;n--){
  const i=Math.floor(azar()*n);
  [elegidos[i],elegidos[n-1]]=[elegidos[n-1],elegidos[i]];
 }
 return elegidos;
}

// Agotar cada repertorio en orden aleatorio. Si se acaba en mitad de una
// página (15 formas en grupos de 4), completar sin duplicar las de esa
// página ni repetir las cuatro de la apertura anterior.
function repartir(total,cantidad,estado,azar){
 const lista=Array.from({length:total},(_,i)=>i);
 const validar=valores=>Array.isArray(valores)&&valores.length<=total&&new Set(valores).size===valores.length&&
  valores.every(n=>Number.isInteger(n)&&n>=0&&n<total)?valores:[];
 const previos=validar(estado?.turno);
 let usados=validar(estado?.usados);
 const turno=[];
 for(let i=0;i<cantidad;i++){
  if(usados.length===total)usados=[];
  const libres=lista.filter(n=>!usados.includes(n)&&!turno.includes(n));
  const nuevas=libres.filter(n=>!previos.includes(n));
  // En grupos que ocupan la mitad del repertorio, variar también las
  // parejas al comenzar otro ciclo. Cada sector recibe un efecto distinto.
  const distintas=libres.filter(n=>n!==previos[i]);
  const opciones=total===cantidad*2?(distintas.length?distintas:libres):(nuevas.length?nuevas:libres);
  const n=opciones[Math.floor(azar()*opciones.length)];
  turno.push(n);
  usados=[...usados,n];
 }
 return {usados,turno};
}

export function sortearCielo(anterior,semilla=Math.floor(Math.random()*4294967296)){
 const azar=generador(semilla);
 const entre=(a,b)=>a+(b-a)*azar();
 const signo=()=>azar()<.5?-1:1;
 const historial={};
 function tomar(clave,total,cantidad=1){
  const grupo=repartir(total,cantidad,anterior?.historial?.[clave],azar);
  historial[clave]=grupo;
  return grupo.turno;
 }
 const [esquina]=tomar('esquinas',4);
 const derecha=!!(esquina&1),abajo=!!(esquina&2);
 // Dos franjas, cada una con dos galaxias, un sistema y dos huecos para
 // sus futuras hijas. Los extremos opuestos equilibran las masas grandes.
 const sitios=[],orbitas=[];
 for(let fila=0;fila<2;fila++){
  const inferior=fila?!abajo:abajo,espejo=fila?!derecha:derecha;
  const punto=(x,y)=>({x:espejo?1-x:x,y:inferior?1-y:y});
  const i=fila?3:0,j=fila?2:1;
  sitios[i]=punto(entre(.09,.145),entre(.153,.195));
  sitios[j]=punto(entre(.449,.511),inferior?entre(.177,.218):entre(.135,.18));
  sitios[i+4]=punto(entre(.303,.34),entre(.13,.201));
  sitios[j+4]=punto(entre(.623,.658),entre(.14,.203));
  const margen=inferior&&espejo?entre(.218,.232):entre(.19,.228);
  orbitas.push(punto(1-margen,inferior?entre(.182,.202):entre(.145,.167)));
 }
 const indices=tomar('galaxias',formas.length,4);
 const opciones=indices.map(i=>formas[i]);
 // Las hijas se reservan entre las once restantes. Aún no se han visto.
 const principal=opciones.findIndex(([forma])=>forma!=='lente'&&forma!=='irregular');
 opciones.unshift(...opciones.splice(principal,1));
 opciones.push(...barajar(formas.filter((_,i)=>!indices.includes(i)),azar).slice(0,4));
 const discos=sitios.map((p,i)=>{
  const [forma,bracos,giro,inicio,nevoa,gas,centro]=opciones[i];
  const inclinacion=inicio+entre(0,forma==='sombrero'?.13:.2);
  const angulo=signo()*entre(.21,forma==='sombrero'?.5:.78);
  const diametro=i===0?entre(.76,.9):i===3?entre(.84,1):entre(.94,1.05);
  return {...p,forma,bracos,volta:signo()*giro*entre(.91,1.09),nevoa,gas,centro,
   semente:Math.floor(azar()*4294967296),angulo,inclinacion,diametro};
 });
 const [variante,segunda]=tomar('planetas',8,2);
 const [a,b]=azar()<.5?[0,1]:[1,0];
 const [estrella]=tomar('soles',8);
 const giro=estrella>=4?entre(-.38,-.20):[signo()*entre(.19,.38),entre(-.53,-.35),entre(-.1,.24),entre(-.51,.12)][estrella];
 const sol={...orbitas[a],variante:estrella,giro,semilla};
 const gigante={...orbitas[b],variante};
 const izquierda=azar()<.5;
 const vecino={x:izquierda?entre(.055,.086):entre(.914,.945),y:entre(.456,.507),variante:segunda};
 const [gas]=tomar('nubes',8);
 const nube={semilla,variante:gas};
 return {semilla,esquina,discos,sol,gigante,vecino,nube,ondas:tomar('ondas',8,4),historial};
}

// Sólo índices visuales de la pestaña. El mapa guardado, la cuenta y la
// sincronización son independientes del historial de los sorteos.
const clave='atlas-cielos-2';
export function abrirUniverso(anterior){
 if(!anterior){
  try{anterior={historial:JSON.parse(sessionStorage.getItem(clave))}}catch{}
 }
 const plan=sortearCielo(anterior);
 try{sessionStorage.setItem(clave,JSON.stringify(plan.historial))}catch{}
 return plan;
}
