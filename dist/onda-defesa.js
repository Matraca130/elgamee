// A borda marca a área de impacto desde o quadro de soltura. Apenas a
// reverberação interna se desloca, para não parecer que o dano vem depois.
export function desenharSolturaDefesa(ctx, x, y, raio, fase, cor, reduzido = false) {
 const t = Math.min(1, Math.max(0, fase));
 const opacidade = ctx.globalAlpha * (1 - t);
 ctx.save();
 ctx.globalAlpha = opacidade;
 ctx.beginPath();ctx.arc(x,y,raio,0,Math.PI*2);
 ctx.fillStyle = 'rgba(255,128,109,.12)';ctx.fill();
 ctx.strokeStyle=cor;ctx.lineWidth=4-2*t;ctx.stroke();
 if (!reduzido && t < .95) {
  ctx.globalAlpha = opacidade * .52;
  ctx.beginPath();ctx.arc(x,y,raio*(.53+.35*t),0,Math.PI*2);
  ctx.strokeStyle=cor;ctx.lineWidth=2;ctx.stroke();
 }
 ctx.restore();
}
