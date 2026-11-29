// Gesto visual do disparo normal. O evento e a origem física continuam
// no clipe de ataque da arena, sem mudar o alcance ou o raio do projétil.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const pontoPadrao = [28, -4];

export function poseTiroNormalOocisto(pose, loc, passo, ponto = pontoPadrao) {
  const carga = clamp(-pose.guarda);
  const soltura = clamp(pose.guarda);
  const gesto = { carga, soltura };
  if (loc?.reduzido) return {...passo, tiroNormal: gesto};
  const frente = Math.abs(loc?.olharX ?? 1);
  const eixo = loc?.olharY ?? 0;
  const recuo = -4.4*soltura - 2.8*carga;
  const nova = {
    ...pose, x: passo.x + recuo*frente, y: passo.y + recuo*eixo + 1.5*carga,
    giro: passo.giro + (-.115*carga + .075*soltura)*frente,
    sx: passo.sx*(1-.10*carga+.11*soltura),
    sy: passo.sy*(1+.10*carga-.09*soltura),
    guarda: passo.guarda + pose.guarda*.72, piscar: passo.piscar,
    tiroNormal: gesto
  };
  // No quadro da soltura, a boca pintada coincide com o ponto original
  // de jogo, mesmo com a passada somada. A correção desvanece no recuo.
  const inclinar=eixo*.17;
  function origem(p) {
    const g=p.giro+inclinar,c=Math.cos(g),s=Math.sin(g);
    return [p.x+ponto[0]*p.sx*c-ponto[1]*p.sy*s, p.y+ponto[0]*p.sx*s+ponto[1]*p.sy*c];
  }
  if(soltura>0){
    const antes=origem(pose), depois=origem(nova), peso=soltura**4;
    nova.x+=(antes[0]-depois[0])*peso;
    nova.y+=(antes[1]-depois[1])*peso;
  }
  return nova;
}

function forma(ctx,cor,coords){
  ctx.fillStyle=cor;ctx.beginPath();ctx.moveTo(coords[0],coords[1]);
  for(let i=2;i<coords.length;i+=2)ctx.lineTo(coords[i],coords[i+1]);
  ctx.closePath();ctx.fill();
}

export function desenharBocaTiroNormalOocisto(ctx, gesto, ponto = pontoPadrao, reduzir = false, angulo=0) {
  const {carga,soltura} = gesto;
  if(Math.max(carga,soltura)<.06)return;
  const [x,y]=ponto;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angulo);
  if(carga>0){
    const r=1.4+2.4*carga;
    ctx.globalAlpha*=(reduzir ? .55 : .82)*carga;
    forma(ctx,'#2c574d',[-r*1.6,0,0,-r,r,0,0,r]);
    forma(ctx,'#bbf1ab',[-r*.92,0,0,-r*.54,r*.76,0,0,r*.45]);
  }else{
    const r=(reduzir?4.8:9)*soltura;
    ctx.globalAlpha*=soltura*(reduzir ? .69 : .94);
    forma(ctx,'#86cda1',[-r*.7,0,-r*.33,-r*.47,r*.87,-r*.19,r*1.16,0,r*.87,r*.19,-r*.33,r*.47]);
    forma(ctx,'#f4ffcf',[-r*.37,0,-r*.18,-r*.21,r*.86,0,-r*.18,r*.21]);
  }
  ctx.restore();
}

export function desenharPeloteOocisto(ctx, {x,y,dx,dy,percorrido}, reduzir = false) {
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
  if(!reduzir){
    const cauda=Math.min(15,Math.max(0,percorrido));
    if(cauda>0)forma(ctx,'#8bd2ab77',[-cauda,0,-cauda*.29,-2.4,1,-2.75,2,0,1,2.75,-cauda*.29,2.4]);
  }
  forma(ctx,'#234544',[-5.3,0,-2.4,-3.5,1.1,-4.5,5.5,-2.7,7,0,4.7,3.2,-.6,4.3,-4.4,2.6]);
  forma(ctx,'#95df9a',[-4,0,-1.1,-2.75,2.2,-3.05,5.5,-1.55,6,0,3.75,2.45,.4,2.9,-2.61,1.5]);
  forma(ctx,'#efffc4',[-1.04,-1.2,1.8,-2.29,4.42,-1.3,2.63,-.4,.26,-.3]);
  ctx.restore();
}
