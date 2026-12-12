const vuelta=2*Math.PI;
// Semieje, fase, radio y colores del hemisferio iluminado, medio y en sombra.
const mundos=[
 [29,2.82,3.3,'#fff0b2','#ff9061','#612648'],
 [48,-1.12,4.8,'#dafdff','#32c5dc','#16347c'],
 [70,.52,6.2,'#f6dcff','#b18bfa','#382279'],
 [94,3.62,8.5,'#fff5cd','#f2ae73','#70364d'],
 [123,1.91,5,'#d9faff','#5eacff','#273178']
];

function disco(ctx,x,y,r,color){
 ctx.beginPath();ctx.arc(x,y,r,0,vuelta);
 ctx.fillStyle=color;ctx.fill();
}

function sol(ctx,azar){
 const halo=ctx.createRadialGradient(0,0,5,0,0,44);
 halo.addColorStop(0,'#ffec99');halo.addColorStop(.12,'#ffa23eb0');
 halo.addColorStop(.37,'#ff693836');halo.addColorStop(1,'#ff4a2600');
 disco(ctx,0,0,44,halo);
 // Filamentos del limbo y rayos más largos de luz difusa.
 const corona=ctx.createRadialGradient(0,0,8,0,0,21);
 corona.addColorStop(0,'#fff6b2c9');corona.addColorStop(.4,'#ffb9556b');corona.addColorStop(1,'#ffac4500');
 ctx.beginPath();
 for(let i=0;i<144;i++){
  const a=vuelta*i/144,d=i%2?9:10+8*azar(i)+(i%12===0?4:0);
  ctx.lineTo(d*Math.cos(a),d*Math.sin(a));
 }
 ctx.closePath();ctx.fillStyle=corona;ctx.fill();
 const luz=ctx.createRadialGradient(-1.5,-2,0,0,0,9.3);
 luz.addColorStop(0,'#fffef1');luz.addColorStop(.69,'#fff3a6');
 luz.addColorStop(.92,'#ffbf56');luz.addColorStop(1,'#fff3b0');
 disco(ctx,0,0,9.3,luz);
}

function anillo(ctx,delante){
 const inicio=delante?0:Math.PI;
 for(const [radio,ancho,color] of [[15,2.25,'#ffe1adc4'],[17.5,.8,'#fff1c2dc']]){
  ctx.beginPath();
  ctx.ellipse(0,0,radio,radio*.31,-.32,inicio,inicio+Math.PI);
  ctx.strokeStyle=color;ctx.lineWidth=ancho;ctx.stroke();
 }
}

function planeta(ctx,x,y,[,,r,claro,tono,sombra],gigante){
 ctx.save();ctx.translate(x,y);
 if(gigante)anillo(ctx,false);
 // La luz siempre apunta al sol, aunque cambie la inclinación del sistema.
 const k=-r*.72/Math.hypot(x,y);
 const luz=ctx.createRadialGradient(x*k,y*k,0,x*k,y*k,1.75*r);
 luz.addColorStop(0,claro);luz.addColorStop(.37,tono);
 luz.addColorStop(.72,sombra);luz.addColorStop(1,'#101531');
 disco(ctx,0,0,r,luz);
 ctx.lineWidth=.65;ctx.strokeStyle=tono+'8c';ctx.stroke();
 if(gigante){
  ctx.save();ctx.clip();ctx.rotate(-.32);
  for(const h of [-6,-3.5,1,4]){
   ctx.beginPath();ctx.moveTo(-r,h);ctx.quadraticCurveTo(0,h+3,r,h);
   ctx.strokeStyle=h<0?'#ffefbf57':'#6f30475c';ctx.lineWidth=1.4;ctx.stroke();
  }
  ctx.restore();anillo(ctx,true);
 }
 ctx.restore();
}

export function sistemaSolar(ctx,x,y,r,angulo=0,semilla=0){
 if(!(r>0))return;
 const azar=i=>{
  const n=Math.sin(semilla*29.71+i*87.37)*43758.54;
  return n-Math.floor(n);
 };
 const inclinacion=.38+.09*azar(1);
 ctx.save();ctx.translate(x,y);ctx.rotate(angulo);ctx.scale(r/128,r/128);
 const trazo=ctx.createLinearGradient(0,-55,0,55);
 trazo.addColorStop(0,'#98baff41');trazo.addColorStop(.46,'#c9c1ff65');
 trazo.addColorStop(1,'#a4e4ff98');
 ctx.strokeStyle=trazo;ctx.lineWidth=.85;
 for(const [eje] of mundos){
  ctx.beginPath();ctx.ellipse(0,0,eje,eje*inclinacion,0,0,vuelta);ctx.stroke();
 }
 for(let i=0;i<64;i++){
  const a=i*2.4,eje=78+azar(200+i)*5;
  disco(ctx,eje*Math.cos(a),eje*inclinacion*Math.sin(a),.25+.55*azar(i),'#bad8ff64');
 }
 sol(ctx,azar);
 const giro=azar(3)<.5?0:Math.PI;
 mundos.forEach((m,i)=>{
  const a=m[1]+giro+(azar(150+i)-.5)*.55;
  planeta(ctx,m[0]*Math.cos(a),m[0]*inclinacion*Math.sin(a),m,i===3);
 });
 ctx.restore();
}
