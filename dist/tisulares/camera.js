const limitar = (v,a,b) => Math.max(a,Math.min(v,b));

export function cameraArena(m, proporcao, aproximada = false) {
  const fita = m.forma.id === 'taenia';
  const base = aproximada ? Math.max(fita ? 214 : 176,(fita ? 504 : 307) / proporcao) : 526;
  const h = Math.min(m.altura,base,m.largura / proporcao);
  const w = h * proporcao;
  const j = m.jogador;
  const cx = aproximada ? (fita ? 422 : 472) : j.x + j.mira.x * 35;
  const cy = aproximada ? 277 : j.y + j.mira.y * 18;
  return {x:limitar(cx-w/2,0,m.largura-w),y:limitar(cy-h/2,0,m.altura-h),w,h};
}
