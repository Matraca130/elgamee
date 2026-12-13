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
 ['floculenta',5,3.6,.70,'#803e86','#ed9bce','#ffe5c1']
];
function barajar(valores,azar){
 const elegidos=valores.slice();
 for(let n=elegidos.length;n>1;n--){
  const i=Math.floor(azar()*n);
  [elegidos[i],elegidos[n-1]]=[elegidos[n-1],elegidos[i]];
 }
 return elegidos;
}

export function sortearCielo(anterior,semilla=Math.floor(Math.random()*4294967296)){
 const azar=generador(semilla);
 const entre=(a,b)=>a+(b-a)*azar();
 const signo=()=>azar()<.5?-1:1;
 const otras=previa=>Math.floor(azar()*3+1+(previa??Math.floor(azar()*4)))%4;
 const esquina=otras(anterior?.esquina);
 const derecha=!!(esquina&1),abajo=!!(esquina&2);
 // Dos franjas, cada una con dos galaxias, un sistema y dos huecos para
 // sus futuras hijas. Los extremos opuestos equilibran las masas grandes.
 const sitios=[],orbitas=[];
 for(let fila=0;fila<2;fila++){
  const inferior=fila?!abajo:abajo,espejo=fila?!derecha:derecha;
  const punto=(x,y)=>({x:espejo?1-x:x,y:inferior?1-y:y});
  const i=fila?3:0,j=fila?2:1;
  sitios[i]=punto(entre(.09,.145),entre(.153,.195));
  sitios[j]=punto(entre(.457,.534),inferior?entre(.177,.218):entre(.135,.18));
  sitios[i+4]=punto(entre(.303,.34),entre(.13,.201));
  sitios[j+4]=punto(entre(.623,.658),entre(.14,.203));
  const margen=inferior&&espejo?entre(.218,.232):entre(.19,.228);
  orbitas.push(punto(1-margen,inferior?entre(.182,.202):entre(.145,.167)));
 }
 const opciones=barajar(formas,azar);
 // Dar prioridad a un disco amplio y nítido en primer plano.
 const principal=opciones.findIndex(([forma])=>!['lente','irregular',anterior?.discos[0].forma].includes(forma));
 opciones.unshift(...opciones.splice(principal,1));
 const discos=sitios.map((p,i)=>{
  const [forma,bracos,giro,inicio,nevoa,gas,centro]=opciones[i];
  const inclinacion=inicio+entre(0,forma==='sombrero'?.13:.2);
  const angulo=signo()*entre(.21,forma==='sombrero'?.5:.78);
  const diametro=i===0?entre(.76,.9):i===3?entre(.84,1):entre(.94,1.05);
  return {...p,forma,bracos,volta:signo()*giro*entre(.91,1.09),nevoa,gas,centro,
   semente:Math.floor(azar()*4294967296),angulo,inclinacion,diametro};
 });
 const variante=otras(anterior?.gigante.variante);
 const [a,b]=azar()<.5?[0,1]:[1,0];
 const estrella=otras(anterior?.sol.variante);
 const giro=[signo()*entre(.19,.38),entre(-.53,-.35),entre(-.1,.24),entre(-.51,.12)][estrella];
 const sol={...orbitas[a],variante:estrella,giro,semilla};
 const gigante={...orbitas[b],variante};
 const izquierda=azar()<.5;
 const vecino={x:izquierda?entre(.055,.086):entre(.914,.945),y:entre(.456,.507),variante:otras(variante)};
 const nube={semilla,variante:otras(anterior?.nube.variante)};
 return {semilla,esquina,discos,sol,gigante,vecino,nube,ondas:barajar([0,1,2,3],azar)};
}
