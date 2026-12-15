// Una esfera de puntos proyectados en perspectiva. La textura se calcula
// una sola vez por vista. El zoom sólo transforma el plano del diagrama.
export function nucleo(){
 const lienzo=document.createElement('canvas');
 lienzo.width=lienzo.height=800;
 const ctx=lienzo.getContext('2d');
 lienzo.setAttribute('aria-hidden','true');
 ctx.translate(400,400);ctx.scale(4,4);
 const pi=Math.PI;
 function punto(x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.fill();
 }
 function aro(r,color,w=1){
  ctx.beginPath();ctx.arc(0,0,r,0,pi*2);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
 }
 function luz(x,y,r,c){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,c);g.addColorStop(1,'transparent');punto(x,y,r,g);
 }
 const fondo=ctx.createRadialGradient(-22,-32,4,0,0,85);
 ['#354087','#202955','#0c1430','#172147'].forEach((c,i)=>fondo.addColorStop(i/3,c));
 punto(0,0,85,fondo);aro(85,'#97b7ff',1.3);aro(87.5,'#9a92ff66',1.2);
 aro(94,'#6c8bc05e',.8);ctx.setLineDash([1,5]);aro(99,'#adbcf5a8',1);ctx.setLineDash([]);
 for(const [a,c] of [[-1.12,'#9aa4ff'],[.35,'#68e2ff'],[2.18,'#cfadff'],[3.47,'#73edd8']]){
  const x=Math.cos(a)*94,y=Math.sin(a)*94;
  luz(x,y,9,c);punto(x,y,2.3,c);punto(x,y,1.3,'#fff');
 }
 ctx.translate(0,-23);
 luz(0,0,51,'#685cfc90');
 ctx.globalCompositeOperation='lighter';
 for(let i=0;i<28;i++){
  const t=i*pi/28,lat=Math.cos(t);
  let previo=null;
  for(let j=0;j<=80;j++){
   const a=j*pi/40+lat*.93;
   const radio=30+Math.sin(a*3+t*4)*3+Math.cos(t*6-a*2)*1.8;
   const x=radio*Math.sin(t)*Math.cos(a),y=radio*lat,z=radio*Math.sin(t)*Math.sin(a);
   const k=1/(1-z/145),u=k*(x*.84-y*.54),v=k*(x*.54+y*.84);
   const tinta=u>4?'180,127,255':u<-12?'78,227,249':'103,147,255';
   if(previo){
    ctx.strokeStyle='rgba('+tinta+','+(z>0?.24:.08)+')';ctx.lineWidth=.45;
    ctx.beginPath();ctx.moveTo(...previo);ctx.lineTo(u,v);ctx.stroke();
   }
   punto(u,v,.61*k,'rgba('+tinta+','+(z>0?.88:.23)+')');previo=[u,v];
  }
 }
 for(let i=0;i<26;i++){
  const a=i*2.4,r=34+8*Math.cos(i*15),x=r*Math.cos(a),y=r*Math.sin(a);
  punto(x,y,i%3===1?1:.55,i%2?'#7dddfd':'#af94ff');
 }
 return lienzo;
}

const trazos=[
 'M3 21h18M4 17h9m-6 0v4M12 10a5.5 5.5 0 1 1 3.2 10.1M5 5l5-2.5 4.8 9.7-5 2.5zM7 3.8l-.7-1.5M12 13.5l.7 1.5',
 'm15 3 6 6m-3-3-4 4M9 6l9 9m-7-7-7 7 5 5 7-7M6 18l-4 4M8.5 11l1.8 1.8M6 13.5l1.8 1.8',
 'M20.6 9A9 9 0 0 0 5 6.1L3 9m0-5v5h5m-4.6 6A9 9 0 0 0 19 17.9l2-2.9m0 5v-5h-5',
 'M3 21c-2-6 2-11 9-9s11-3 9-9M3 3c6-2 11 2 9 9s3 11 9 9M7 3l-4 4m7-2-4 4m11 12 4-4m-7 2 4-4'
];
export const simbolo=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+trazos[i]+'"/></svg>';
export const tonos=['#55e4c6','#bc98ff','#ffb373','#69c4ff'];
