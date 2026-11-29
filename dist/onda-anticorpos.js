// Poses 2D coerentes de uma onda fictícia. Os seis Ys são sinais do
// macrófago, não inimigos com colisão ou ataques individuais.
const TAU = Math.PI * 2;
const clamp = t => Math.max(0, Math.min(1, t));
const ease = t => t * t * (3 - 2 * t);

export function posesAnticorpos(x, y, raio, fase, estado = 'preparo', reduzido = false) {
 const t = clamp(fase);
 const soltura = estado === 'soltura';
 const progresso = reduzido ? 1 : ease(t);
 const distancia = reduzido ? raio : raio * (soltura ? 1 - .08 * progresso : .73 + .27 * progresso);
 const desvio = reduzido ? 0 : soltura ? .065 * progresso : -.24 * (1 - progresso);
 const abertura = soltura || reduzido ? 1 : .54 + .46 * progresso;
 const opacidade = soltura ? 1 - t : .66 + .34 * t;
 return Array.from({length:6}, (_, i) => {
  const angulo = i * TAU / 6 + Math.PI / 6 + desvio;
  return {x:x + Math.cos(angulo) * distancia, y:y + Math.sin(angulo) * distancia, angulo, abertura, opacidade};
 });
}

export function desenharOndaAnticorpos(ctx, x, y, raio, fase, estado = 'preparo', reduzido = false) {
 const t = clamp(fase);
 const soltura = estado === 'soltura';
 const opacidadeBase = ctx.globalAlpha;
 ctx.save();
 ctx.lineCap = ctx.lineJoin = 'round';
 // O limite de perigo não acompanha as figuras: marca o alcance real.
 ctx.beginPath();ctx.arc(x,y,raio,0,TAU);
 if (!soltura) {ctx.fillStyle='rgba(190,124,251,.12)';ctx.fill();}
 ctx.strokeStyle=soltura?'#efe3ff':'#d8b4ff';
 ctx.lineWidth=soltura?4-t*2:2.2;
 ctx.globalAlpha*=soltura?1-t:1;
 ctx.stroke();
 if (!soltura && t > 0) {
  ctx.beginPath();ctx.arc(x,y,raio,-Math.PI/2,-Math.PI/2+TAU*t);
  ctx.lineWidth=3.4;ctx.strokeStyle='#fff2fd';ctx.stroke();
 }
 for (const pose of posesAnticorpos(x,y,raio,t,estado,reduzido)) {
  ctx.save();
  ctx.globalAlpha=opacidadeBase*pose.opacidade;
  ctx.translate(pose.x,pose.y);
  ctx.rotate(pose.angulo+Math.PI/2);
  ctx.beginPath();
  ctx.moveTo(0,6);ctx.lineTo(0,0);ctx.lineTo(-5.1*pose.abertura,-6);
  ctx.moveTo(0,0);ctx.lineTo(5.1*pose.abertura,-6);
  ctx.strokeStyle='#462761';ctx.lineWidth=5;ctx.stroke();
  ctx.strokeStyle=soltura?'#fff4fb':'#edccff';ctx.lineWidth=2.65;ctx.stroke();
  ctx.restore();
 }
 ctx.restore();
}
