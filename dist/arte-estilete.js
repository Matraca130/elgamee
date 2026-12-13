// Cada célula é uma pintura completa. A mira continua independente da pose.
export const etapasEstilete = Object.freeze({ base:0, jade:1, expansao:2, coral:3 });
const W=192,H=176;

export function vistaEstilete(loc) {
  const horizontal=Math.min(1,Math.abs(loc?.olharX??.6));
  const vertical=loc?.olharY??.8;
  const rumo=Math.atan2(horizontal,vertical)*180/Math.PI;
  if(rumo<24)return {linha:0,rumo,central:0};
  if(rumo<68)return {linha:1,rumo,central:45};
  if(rumo<123)return {linha:2,rumo,central:90};
  return {linha:3,rumo,central:180};
}

export async function carregarEstilete() {
  const atlas=new Image();
  atlas.src=new URL('./influenza-estilete.webp',import.meta.url);
  try {await atlas.decode();} catch {return null;}
  return atlas.naturalWidth===4*W && atlas.naturalHeight===4*H ? atlas : null;
}

export function desenharEstilete(ctx,atlas,forma,loc,pose) {
  if(!atlas)return false;
  const etapa=etapasEstilete[forma]??0;
  const {linha,rumo,central}=vistaEstilete(loc);
  const desvio=(rumo-central)*Math.PI/180;
  // O mesmo apoio e uma pequena inclinação acompanham o impulso.
  // Não desenhar duas vistas no mesmo quadro; os olhos fazem parte da pintura.
  const reduzido=loc?.reduzido;
  const carga=reduzido?0:pose.nadadeiras??0;
  const encolher=reduzido?0:pose.recolhimento??0;
  const escala=.655;
  ctx.save();
  ctx.translate(0,40);
  ctx.transform(1-.10*Math.abs(Math.sin(desvio))-.08*encolher,0,
    (linha===3?-.26:.18)*Math.sin(desvio)+.075*carga,1-.13*encolher,0,0);
  ctx.drawImage(atlas,etapa*W,linha*H,W,H,-W*escala/2,-155*escala,W*escala,H*escala);
  ctx.restore();
  return true;
}
