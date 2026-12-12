const arenaArt = (() => {
 const turn = Math.PI * 2;
 const ink = '#301e39';

 function paint(g, fill, outline, width = 2) {
  g.fillStyle = fill;
  g.fill();
  if (outline) {
   g.strokeStyle = outline;
   g.lineWidth = width;
   g.stroke();
  }
 }

 function oval(g, x, y, rx, ry, fill, outline, width = 2, rotation = 0) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, rotation, 0, turn);
  if(fill)paint(g,fill,outline,width);
  else if(outline){g.strokeStyle=outline;g.lineWidth=width;g.stroke();}
 }

 function polygon(g, points, fill, outline, width) {
  g.beginPath();
  g.moveTo(...points[0]);
  for (const point of points.slice(1)) g.lineTo(...point);
  g.closePath();
  paint(g, fill, outline, width);
 }

 const crests = {
  orbit: [[15,31,5],[23,20,5],[37,16,5],[52,21,5],[57,34,4]],
  tuft: [[21,23,6],[30,17,7],[41,16,8],[50,24,5]],
  gem: [[36,17,8],[17,38,5],[56,38,5]],
  wing: [[25,23,5],[45,23,5]],
  drop: [[46,21,6]],
  scallop: [[16,37,6],[23,27,8],[33,23,8],[45,23,8],[54,31,7],[57,40,5]],
  shell: [[23,26,6],[31,22,6],[40,18,6],[48,22,6]],
  reed: [[29,20,5],[36,16,6],[46,17,6]],
  spark: [[15,34,6],[22,23,6],[41,17,7],[52,25,7]],
  twins: [[24,25,10],[48,24,9]],
  box: [[17,29,5],[22,21,5],[49,22,5],[55,31,5]],
  crown: [[16,30,6],[24,20,6],[37,15,7],[51,22,6],[56,35,5]]
 };

 function body(g, look, fill, outline) {
  if (look === 'gem' || look === 'box') {
   const points = look === 'gem'
    ? [[36,16],[53,25],[59,41],[49,54],[37,57],[22,53],[14,40],[22,26]]
    : [[25,21],[48,21],[57,30],[57,48],[46,55],[24,54],[15,46],[15,32]];
   polygon(g, points, fill, outline, 2.7);
   return;
  }
  if (look === 'drop') {
   g.beginPath();
   g.moveTo(38, 18);
   g.bezierCurveTo(42, 29, 57, 30, 56, 43);
   g.bezierCurveTo(54, 62, 17, 62, 16, 43);
   g.bezierCurveTo(16, 33, 31, 23, 38, 18);
   g.closePath();
   paint(g, fill, outline, 2.7);
   return;
  }
  oval(g, 36, 39, look === 'shell' ? 24 : 21, 17, fill, outline, 2.7);
 }

 function costume(g, rank) {
  if (rank >= 1) {
   polygon(g, [[16,49],[24,54],[48,54],[56,49],[51,57],[22,58]], '#43867b', ink, 2);
   polygon(g, [[47,55],[53,54],[55,63],[48,61]], '#68ad98', ink, 2);
  }
  if (rank >= 2) {
   polygon(g, [[34,51],[40,55],[35,61],[30,55]], '#ffd588', '#775136', 1.8);
  }
  if (rank >= 3) {
   polygon(g, [[23,22],[21,12],[30,16],[36,8],[42,16],[51,12],[48,22]],
    '#f6c670', '#77433b', 2.2);
  }
 }

 const auxiliares = {
  hbv:  {arte:'07-1', passo:'apoio', look:'orbit', passada:32, impulso:.074},
  hmpv: {arte:'07-2', passo:'apoio', look:'tuft', passada:38, impulso:.086},
  hiv:  {arte:'07-3', passo:'apoio', look:'gem', passada:42, impulso:.065},
  denv: {arte:'07-4', passo:'voo', look:'wing', passada:47, impulso:.16, juntas:[.36,.64]},
  hav:  {arte:'07-5', passo:'salto', look:'drop', passada:45, impulso:.36},
  hcv:  {arte:'07-6', passo:'apoio', look:'scallop', passada:40, impulso:.081},
  hdv:  {arte:'08-1', passo:'apoio', look:'shell', passada:35, impulso:.065},
  hev:  {arte:'08-2', passo:'balanco', look:'reed', passada:46, impulso:.074, juntas:[.37,.63]},
  flu:  {arte:'08-3', passo:'deslize', look:'spark', passada:57, impulso:.083, juntas:[.34,.66]},
  rsv:  {arte:'08-4', passo:'balanco', look:'twins', passada:34, impulso:.073},
  adeno:{arte:'08-5', passo:'apoio', look:'box', passada:43, impulso:.061},
  cov:  {arte:'08-6', passo:'salto', look:'crown', passada:52, impulso:.29}
 };

 // Altura das articulações e intervalo entre os pés na pintura da espécie.
 const pesAuxiliares = {
  hbv:[.85,.54], hmpv:[.80,.49], hiv:[.86,.54], hcv:[.85,.53],
  hdv:[.85,.53], rsv:[.82,.51], adeno:[.8,.52]
 };
 const idsVirada=['02-3','02-4','02-5',...Array.from({length:7},(_,i)=>'06-'+(i+1)),
  ...['07','08'].flatMap(familia=>Array.from({length:6},(_,i)=>familia+'-'+(i+1)))];
 const folhaViradas=typeof Image==='function'?new Image():null;
 let vistasProntas=false;
 const figurasProntas=new Promise(resolve=>{
  if (!folhaViradas) {resolve(false);return;}
  folhaViradas.onload=()=>{vistasProntas=true;resolve(true);};
  folhaViradas.onerror=()=>resolve(false);
  const script=globalThis.document?.currentScript?.src;
  const arquivo='figuras-viradas.webp?v=hd';
  folhaViradas.src=script?new URL(arquivo,script).href:arquivo;
 });
 const folhaDane=typeof Image==='function' ? new Image() : null;
 let danePronto=false;
 const viradasDane=new Promise(resolve=>{
  if (!folhaDane) {resolve(false);return;}
  folhaDane.onload=()=>{danePronto=true;resolve(true);};
  folhaDane.onerror=()=>resolve(false);
  const script=globalThis.document?.currentScript?.src;
  const arquivo='dane-viradas.webp?v=256';
  folhaDane.src=script ? new URL(arquivo,script).href : arquivo;
 });
 const viradasProntas=Promise.all([figurasProntas,viradasDane]).then(([figuras])=>figuras);

 function patente(g, rank, id) {
  if (!rank) return;
  // O broche acompanha o flanco até nos corpos mais estreitos e nos que flutuam.
  const encaixes = {denv:[7,-8], hav:[6,-1], hev:[15,-2], flu:[8,-5], rsv:[3,-4]};
  const [dx,dy] = encaixes[id] ?? [2,0];
  g.save();
  g.translate(21+dx,52+dy);
  g.scale(.88,.88);
  g.translate(-21,-49);
  polygon(g, [[13,48],[21,45],[26,48],[22,57],[19,54],[14,58]],
   '#70c3a3', ink, 1.8);
  if (rank >= 2) polygon(g, [[18,49],[21,45],[25,48],[22,52]], '#ffdc86', ink, 1.4);
  if (rank >= 3) polygon(g, [[13,46],[11,40],[16,42],[19,37],[22,42],[27,40],[24,46]],
   '#f7bd59', ink, 1.5);
  g.restore();
 }

 function creature(species, rank = 0) {
  const c = document.createElement('canvas');
  c.width = c.height = 144;
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.lineJoin = g.lineCap = 'round';
  const auxiliar = auxiliares[species.id];
  if (auxiliar && globalThis.AtlasElenco?.desenhar(g, auxiliar.arte, 36, 35, 63, 58)) {
   const apoio = pesAuxiliares[species.id];
   if (apoio) {
    const quadro = globalThis.AtlasElenco.obter(auxiliar.arte);
    if (quadro) {
     const escala = Math.min(63/quadro.w,58/quadro.h);
     const h = quadro.h*escala, w = quadro.w*escala;
     c.apoios = {joelho:(35+(apoio[0]-.5)*h)/72,
      cortes:[0,(36+(apoio[1]-.5)*w)/72,1], fases:[0,.5]};
    }
   }
   c.idVirada = auxiliar.arte;
   c.juntas = auxiliar.juntas;
   if (rank) {
    // O distintivo acompanha o flanco. Ele permanece uma única peça durante a virada.
    c.corpo = document.createElement('canvas');
    c.corpo.width = c.corpo.height = c.width;
    c.corpo.apoios = c.apoios;
    c.corpo.getContext('2d').drawImage(c,0,0);
    c.distintivo = document.createElement('canvas');
    c.distintivo.width = c.distintivo.height = c.width;
    const insignia = c.distintivo.getContext('2d');
    insignia.scale(2,2);
    patente(insignia,rank,species.id);
    patente(g,rank,species.id);
   }
   return c;
  }
  const [base, shade, light] = species.colors ?? ['#82c9b6','#4f8f82','#d5efd6'];
  const look = species.look ?? auxiliar.look;

  for (const x of [25, 47]) oval(g, x, 55, 9, 5, shade, ink, 2.5);
  for (const [x,y,r] of crests[look]) {
   oval(g, x, y, r, r * .92, shade, ink, 2.3);
   oval(g, x - r * .22, y - r * .25, r * .55, r * .42, light);
  }
  if (look === 'wing') {
   polygon(g, [[21,34],[5,23],[8,38],[20,49],[28,44]], light, ink, 2.4);
   polygon(g, [[51,34],[67,23],[64,38],[52,49],[44,44]], light, ink, 2.4);
  }
  const coat = g.createLinearGradient(0, 22, 0, 57);
  coat.addColorStop(0, light);
  coat.addColorStop(.43, base);
  coat.addColorStop(1, shade);
  body(g, look, coat, ink);
  oval(g, 27, 29, 6, 2.8, light, null, 0, -.38);
  oval(g, 18, 46, 6, 5, base, ink, 2);
  oval(g, 54, 46, 6, 5, base, ink, 2);
  for (const x of [29, 44]) {
   oval(g, x, 39, 5.1, 6.4, '#fff5db', ink, 1.8);
   oval(g, x + .8, 39.5, 2.6, 3.6, ink);
   oval(g, x, 38, 1, 1.1, '#fffbe6');
  }
  g.beginPath();
  g.moveTo(33, 46);
  g.quadraticCurveTo(36.5, 51, 40, 46);
  g.strokeStyle = ink; g.lineWidth = 1.6; g.stroke();
  costume(g, rank);
  return c;
 }

 const intensidadeColeta = (tempo, inicio) => Math.max(0, Math.min(1, 1-(tempo-inicio)/.38));

 // Dane apoia os pés no chão. A respiração, a transferência de peso e o
 // recolhimento após a coleta agem no tronco sem arrastar o pé de apoio.
 function poseDane(tempo, lado, reduzir, l, coleta, esquiva) {
  const side=l?.ladoVisual ?? lado;
  const setor=l?.setorVisual ?? (side<0 ? 12 : 0);
  const olhar=Number.isFinite(l?.olharX) && Number.isFinite(l?.olharY)
   ? Math.atan2(l.olharY,l.olharX) : setor*turn/24;
  const direcao=(Math.round(48*olhar/turn)+48)%48;
  const intensidade=l?.intensidade ?? 0;
  const fase=l?.faseAssinada ?? 0;
  const peso=reduzir ? .22 : 1;
  const curso=intensidade*peso;
  const apoio=Math.sin(fase*turn);
  const passagem=apoio*apoio;
  const respiracao=reduzir ? 0 : Math.sin(tempo*2.8)*(1-intensidade);
  const giro=(l?.giro ?? 0)*peso;
  const pose={side,setor,direcaoDane:direcao,profundidade:l?.olharY ?? 0,coleta,reduzido:reduzir,
   sx:1-respiracao*.014+curso*(.026-.049*passagem),
   sy:1+respiracao*.026+curso*(.080*passagem-.039),
   angle:peso*(respiracao*.016+giro*.065)+curso*apoio*.070,
   shift:curso*apoio*.065, lift:curso*passagem*.09};
  if (l && intensidade>.015) {
   pose.apoios=l;
   pose.faseApoios=fase;
  }
  if (coleta>0) {
   const t=1-coleta;
   const preparo=t<.25 ? Math.sin(t/.25*Math.PI) : 0;
   const alcance=t>.14 && t<.68 ? Math.sin((t-.14)/.54*Math.PI)**2 : 0;
   const retorno=t>.62 ? Math.sin((t-.62)/.38*Math.PI)**2 : 0;
   pose.sx+=peso*(.003*coleta+.115*preparo-.079*alcance+.034*retorno);
   pose.sy+=peso*(-.11*preparo+.14*alcance-.037*retorno);
   pose.angle+=peso*(.088*preparo-.12*alcance+.035*retorno);
   pose.shift+=peso*(-.13*preparo+.16*alcance);
   pose.lift+=peso*(.25*alcance-.07*preparo);
  }
  if (esquiva>0) {
   const impulso=Math.sin(Math.PI*Math.min(1,esquiva))*peso;
   pose.sx+=.18*impulso; pose.sy-=.14*impulso;
   pose.angle+=.11*impulso; pose.lift+=.24*impulso;
   pose.recolherPes=impulso;
  }
  return pose;
 }

 function poseAuxiliar(id, tempo, movimento = 0, lado = 1, reduzir = false, locomocao = null, {coleta=0, esquiva=0}={}) {
  if (id==='hbv') return poseDane(tempo,lado,reduzir,locomocao,coleta,esquiva);
  const {passo, impulso} = auxiliares[id];
  const pose = {side:locomocao?.ladoVisual ?? lado, coleta, reduzido:reduzir, sx:1, sy:1};
  if (locomocao) {
   pose.setor=locomocao.setorVisual;
   pose.profundidade=locomocao.olharY;
  }
  const avance = locomocao?.intensidade ?? (reduzir ? 0 : Math.max(0,movimento));
  const andando = locomocao && avance > .015;
  const ritmo = andando ? Math.sin(locomocao.faseAssinada*turn) : Math.sin(tempo*3.7);
  const forca = reduzir ? .32 : 1;
  const respiracao = (reduzir ? 0 : ritmo) * (andando ? avance : .25);
  const inclina = passo === 'voo' || passo === 'deslize' ? .17 : .08;
  const curva = (locomocao?.giro ?? 0) * forca;
  pose.angle = (locomocao?.direcaoY ?? 0)*inclina*avance*forca + curva*.09;
  if (andando && pesAuxiliares[id]) {
   pose.apoios = locomocao;
   pose.faseApoios = locomocao.faseAssinada;
   pose.amplitudeApoios = impulso;
   pose.lift = Math.abs(ritmo) * .045 * avance * forca;
   pose.sy -= ritmo**2 * .023 * avance * forca;
  }
  if (passo === 'voo') {
   const asa = reduzir ? 0 : impulso * Math.sin(tempo*10);
   pose.lift = .24 + respiracao * .22;
   pose.left = asa + curva*.07;
   pose.right = asa - curva*.07;
   pose.angle += forca * .08 * avance;
  } else if (passo === 'deslize') {
   pose.lift = .15 + respiracao * .13;
   pose.left = impulso * respiracao;
   pose.right = -impulso * respiracao * .58;
   pose.angle += forca * .13 * avance + respiracao*.05;
  } else if (passo === 'salto') {
   const arco = Math.max(0, ritmo), pouso = Math.max(0, -ritmo);
   const peso = (andando ? avance : reduzir ? 0 : .12) * forca;
   pose.lift = arco * impulso * peso;
   pose.sx += (pouso*.11-arco*.05) * peso;
   pose.sy += (arco*.10-pouso*.12) * peso;
  } else if (passo === 'balanco') {
   pose.angle += .12 * respiracao;
   pose.left = -impulso * respiracao;
   pose.right = impulso * respiracao;
  } else {
   pose.angle += .07 * respiracao;
   pose.sy += respiracao * .025;
  }
  if (coleta > 0) {
   pose.sx += .065 * coleta * forca;
   pose.sy += .085 * coleta * forca;
   pose.lift = (pose.lift ?? 0) + .075 * coleta * forca;
  }
  if (esquiva > 0) {
   const esticar = Math.sin(Math.PI*esquiva) * forca;
   pose.sx += esticar*.23;
   pose.sy -= esticar*.15;
   pose.angle += esticar*.17;
   pose.lift = (pose.lift ?? 0) + esticar*.19;
  }
  return pose;
 }

 // Cada célula tem o mesmo apoio e a orientação do mundo. O desenho local
 // compensa o espelho para que patas e distintivo ainda sigam o flanco certo.
 const vistas=new Map();
 function vistaDirecional(imagem,setor,lado) {
  const fonte=imagem.corpo ?? imagem;
  if (!vistasProntas || setor==null || !imagem.idVirada || setor===0 || setor===12) return fonte;
  let cache=vistas.get(imagem.idVirada);
  if (!cache) {cache=new Map();vistas.set(imagem.idVirada,cache);}
  const chave=2*setor+Number(lado<0);
  if (cache.has(chave)) return cache.get(chave);
  const linha=idsVirada.indexOf(imagem.idVirada);
  if (linha<0) return fonte;
  const tela=document.createElement('canvas');
  const celula=116;
  tela.width=tela.height=celula;
  const g=tela.getContext('2d');
  if (lado<0) {g.translate(tela.width,0);g.scale(-1,1);}
  g.drawImage(folhaViradas,setor*celula,linha*celula,celula,celula,
   0,0,tela.width,tela.height);
  cache.set(chave,tela);
  return tela;
 }

 function desenharPes(g,image,size,pose,{joelho,cortes,fases}) {
  const l=pose.apoios;
  const amplitude=size*(pose.amplitudeApoios ?? .091)*(pose.reduzido ? .4 : 1)*(pose.forcaApoios ?? l.intensidade);
  const x=-size/2, y=-size;
  const largura=image.width, altura=image.height;
  g.drawImage(image,0,0,largura,altura*joelho,x,y,size,size*joelho);
  const perna=size*(1-joelho);
  for(let i=0;i<fases.length;i++){
   const u=cortes[i], w=cortes[i+1]-u;
   const fase=((pose.faseApoios ?? l.fase)+(fases[i] ?? 0))*turn;
   const impulso=fases[i]===null ? 0 : amplitude;
   const apoio=Math.cos(fase)*impulso;
   const levantar=Math.max(0,-Math.sin(fase))*impulso*.54;
   const sinal=pose.side??1;
   g.save();
   g.translate(x+u*size,y+joelho*size);
   g.transform(1,0,apoio*l.direcaoX*sinal/perna,1+(apoio*l.direcaoY*.45-levantar)/perna,0,0);
   g.drawImage(image,u*largura,joelho*altura,w*largura,(1-joelho)*altura,0,0,w*size,perna);
   g.restore();
  }
 }

 function desenharDane(g,imagem,x,y,raio,pose) {
  const tamanho=raio*3.15;
  const celula=256, alturaCorpo=208, inicioPes=144, alturaPes=80;
  const setor=pose.direcaoDane, escala=tamanho/celula;
  const cx=(setor%8)*celula, cy=Math.floor(setor/8)*(alturaCorpo+alturaPes);
  const topo=y+tamanho*(.32-1);
  const l=pose.apoios;
  const curso=(l?.intensidade ?? 0)*(pose.reduzido ? .25 : 1);
  // A fase assinada já inverte no recuo. O eixo local conserva o sentido da passada.
  const sentido=l?.recuando ? -1 : 1;
  const direcaoX=sentido*(l?.direcaoX ?? 0), direcaoY=sentido*(l?.direcaoY ?? 0);
  for (let pe=0;pe<2;pe++) {
   const t=((pose.faseApoios ?? 0)+pe*.5)*turn;
   const alcance=Math.cos(t)*curso*.105;
   const levantar=Math.max(0,-Math.sin(t))**2*curso*.092+(pose.recolherPes ?? 0)*.07;
   const px=x+(pe*.5-.5+alcance*direcaoX)*tamanho;
   const py=topo+(alcance*direcaoY*.46-levantar)*tamanho;
   g.drawImage(folhaDane,cx+pe*celula/2,cy+alturaCorpo,celula/2,alturaPes,
    px,py+inicioPes*escala,tamanho/2,alturaPes*escala);
  }
  g.save();
  // O pivô fica na união do tronco com os pés. O aro acompanha a mesma pintura do rosto.
  const apoio=.79*tamanho;
  g.translate(x+pose.shift*raio*pose.side,topo+apoio-raio*pose.lift);
  g.rotate(pose.angle*pose.side);
  g.scale(pose.sx,pose.sy);
  g.drawImage(folhaDane,cx,cy,celula,alturaCorpo,-tamanho/2,-apoio,tamanho,alturaCorpo*escala);
  if (imagem.distintivo) {
   g.scale(pose.side,1);
   const volta=Math.abs(pose.profundidade)*tamanho*.08;
   g.drawImage(imagem.distintivo,-tamanho/2+volta,-apoio,tamanho,tamanho);
  }
  g.restore();
 }

 function drawActor(g, image, x, y, radius, pose = {}, flash = false, anticipation = 0) {
  if (typeof pose === 'number') {
   pose = {lift:pose / radius, flash, sx:1 + .16 * anticipation, sy:1 - .18 * anticipation};
  }
  const size = radius * 3.15;
  const lift = pose.lift ?? 0;
  oval(g, x, y + radius * .63, radius * (1.01 - lift * .22), radius * .29,
   pose.flash ? 'rgba(255,230,184,.62)' : 'rgba(66,24,51,.31)');
  if (pose.coleta > 0) {
   g.save();
   g.globalAlpha *= Math.min(1, pose.coleta*1.4);
   const alcance = pose.reduzido ? 1.50 : 1.1+(1-pose.coleta)*1.2;
   oval(g, x, y+radius*.65, radius*alcance, radius*.39*alcance, null, '#c9f4d7', 1.5);
   g.restore();
  }
  if (danePronto && image.idVirada==='07-1' && pose.direcaoDane!=null) {
   desenharDane(g,image,x,y,radius,pose);
   return;
  }
  g.save();
  g.translate(x, y + size * .32 - radius * lift);
  g.scale(pose.side ?? 1, 1);
  g.translate((pose.shift ?? 0) * radius, 0);
  g.rotate(pose.angle ?? 0);
  g.scale(pose.sx ?? 1,(pose.sy ?? 1)*(1+.045*(pose.profundidade ?? 0)));

  // O terço central põe o peso nos pés. As laterais giram ao redor da união com o
  // centro: uma asa pode bater ou uma barbatana pode ondular enquanto a mira fica firme.
  const left = pose.left ?? 0, right = pose.right ?? 0;
  const vista = vistaDirecional(image,pose.setor,pose.side);
  const recorteApoios = pose.recorteApoios ?? image.apoios;
  if (pose.apoios && recorteApoios) {
   desenharPes(g,vista,size,pose,recorteApoios);
  } else if (Math.abs(left) + Math.abs(right) < .002) {
   g.drawImage(vista, -size / 2, -size, size, size);
  } else {
   const cortes = [0,...(image.juntas ?? [1/3,2/3]),1];
   for (let i = 0; i < 3; i++) {
    const inicio = cortes[i], largura = cortes[i+1]-inicio;
    const slope = i === 0 ? -left/largura : i === 2 ? right/largura : 0;
    const start = (inicio-.5)*size;
    g.save();
    g.translate(start, i === 0 ? left * size : 0);
    g.transform(1, slope, 0, 1, 0, 0);
    g.drawImage(vista, inicio*vista.width, 0, largura*vista.width, vista.height,
     0, -size, largura*size, size);
    g.restore();
   }
  }
  if (image.distintivo) {
   const volta=Math.abs(pose.profundidade ?? 0)*size*.08;
   g.drawImage(image.distintivo, -size/2+volta,-size,size,size);
  }
  pose.decorar?.(g,image,size,pose);
  g.restore();
  if (pose.flash) {
   g.save();
   g.translate(x + radius * .8, y - radius * .55);
   g.lineCap = 'round';
   g.beginPath();
   g.moveTo(0, -radius * .18); g.lineTo(radius * .13, -radius * .43);
   g.moveTo(radius * .12, 0); g.lineTo(radius * .35, -radius * .12);
   g.strokeStyle = '#4e3348'; g.lineWidth = 3.4; g.stroke();
   g.strokeStyle = '#ffe3a2'; g.lineWidth = 1.7; g.stroke();
   g.restore();
  }
 }

 const estudos = new Map();
 function transformarEstudo(g, pose) {
  g.translate(pose.x,pose.y);
  g.scale(pose.lado,1);
  g.rotate(pose.giro);
  g.scale(pose.sx,pose.sy);
 }

 function sinalEstudoAuli(g,esferico,tamanho,pose,preparo,soltura) {
  if (preparo <= 0 && soltura <= 0) return;
  const [u,v] = pose.vistaAuli.ponta;
  g.translate((u-.5)*tamanho*pose.lado,(v-.5)*tamanho);
  g.globalAlpha *= Math.min(1,.62*preparo + soltura);
  if (esferico) {
   g.beginPath();
   const raio = tamanho*(.34+.12*soltura);
   const arco = -Math.PI/2;
   g.arc(0,0,raio,arco,arco+turn*(soltura > 0 ? 1 : preparo));
   g.strokeStyle=soltura > 0 ? '#ffeaaf' : '#d9b178';
   g.lineWidth=Math.max(1,tamanho*.028);
   g.stroke();
   return;
  }
  const raio=tamanho*(.033+.05*soltura);
  polygon(g, [[0,-raio*1.6],[raio,0],[0,raio*1.6],[-raio,0]],
   soltura > 0 ? '#fff3ca' : '#dfad78', '#6f3a49', Math.max(.65,tamanho*.012));
 }

 function desenharEstudo(g,id,tamanho,pose,preparo=0,soltura=0,pintarAuli) {
  const esferico=id==='02-3';
  if (pose.vistaAuli && pintarAuli) {
   g.save();
   transformarEstudo(g,pose);
   g.imageSmoothingQuality='high';
   const pintou=pintarAuli(g,id,tamanho,pose);
   if (pintou) sinalEstudoAuli(g,esferico,tamanho,pose,preparo,soltura);
   g.restore();
   if (pintou) return;
  }
  let pintura=estudos.get(id);
  if (!pintura) {
   pintura=document.createElement('canvas');
   pintura.width=pintura.height=128;
   const ctx=pintura.getContext('2d');
   if (!globalThis.AtlasElenco?.desenhar(ctx,id,64,64,128,128)) return;
   pintura.idVirada=id;
   estudos.set(id,pintura);
  }
  g.save();
  transformarEstudo(g,pose);
  const vista=vistaDirecional(pintura,pose.setor,pose.lado);
  g.drawImage(vista,-tamanho/2,-tamanho/2,tamanho,tamanho);
  // O brilho na parte ativa também informa o contato com movimento reduzido.
  // Cada luz apaga antes da segunda estocada, que ocorre 180 ms depois.
  const contato=Math.max(0,1-(1-soltura)*3.2);
  const brilho=Math.max(preparo*.3,contato*.9);
  if (brilho>0) {
   g.save();
   g.beginPath();
   if (esferico) {
    g.arc(0,0,tamanho*.55,0,turn);
    g.arc(0,0,tamanho*.36,0,turn,true);
   } else g.rect(-tamanho/2,-tamanho/2,tamanho,tamanho*.41);
   g.clip();
   g.globalCompositeOperation='screen';
   g.globalAlpha=brilho;
   g.drawImage(vista,-tamanho/2,-tamanho/2,tamanho,tamanho);
   g.restore();
  }
  g.restore();
 }

 function drawFragment(g, orb, reducedMotion) {
  const lift = reducedMotion ? 0 : Math.sin(orb.t) * 2.2;
  const {x} = orb, y = orb.y - lift;
  oval(g, x, orb.y + 4, 5, 1.8, 'rgba(56,22,49,.30)');
  polygon(g, [[x,y-6],[x+4.5,y],[x,y+6],[x-4.5,y]], '#b48ae0', '#613779', 1.3);
  polygon(g, [[x,y-5],[x+1,y],[x-3,y]], '#f4d8ff');
 }

 // Os perfis e as manchas usam a mesma silhueta em todos os tamanhos de desenho.
 const shells = {
  round: new Path2D('M-23 -4 C-24 -15 -16 -24 -4 -25 C6 -28 20 -19 23 -8 C28 3 19 17 8 20 C-5 25 -19 17 -22 8Z'),
  facets: new Path2D('M-22 -9 L-15 -21 L3 -26 L19 -17 L24 -1 L17 16 L-3 21 L-20 12Z'),
  filament: new Path2D('M-16 -5 C-19 -14 -14 -26 -4 -29 C4 -32 13 -27 17 -19 C22 -10 12 -6 18 4 C25 18 14 27 4 26 C-7 26 -16 18 -15 9Z')
 };
 const shellShadow = new Path2D('M-27 0 Q-15 15 1 13 Q17 12 19 -12 L30 -16 L33 32 L-30 33Z');
 const shellLight = new Path2D('M-20 -7 Q-18 -22 0 -22 L5 -19 Q-10 -19 -16 -9Z');
 const shellRim = new Path2D('M-15 11 Q-2 23 12 14 M14 12 L17 8');
 const nucleusWindow = new Path2D('M-13 5 Q-10 0 -3 0 L6 1 Q13 1 14 7 Q13 13 5 15 L-4 14 Q-11 13 -13 9Z');

 function outlineBody(g, body, fill, rim) {
  const shell=shells[body];
  g.fillStyle=fill;g.fill(shell);
  g.save();g.clip(shell);
  g.fillStyle='rgba(35,47,85,.31)';g.fill(shellShadow);
  g.fillStyle='rgba(238,255,241,.75)';g.fill(shellLight);
  g.strokeStyle='rgba(219,252,244,.76)';g.lineWidth=1.5;g.stroke(shellRim);
  g.restore();
  g.strokeStyle=rim;g.lineWidth=3.1;g.stroke(shell);
 }

 const fiberAngles=[.43,1.07,1.97,2.66,3.34,4.02,4.95,5.67];
 function surfaceFibers(g,body,long,clock,color) {
  const rx=body==='filament'?17:21,ry=body==='filament'?25:20;
  for(const [i,angle] of fiberAngles.entries()){
   const x=Math.cos(angle),y=Math.sin(angle),span=long?11:6;
   const bend=Math.sin(clock*2.7+i)*.9;
   g.beginPath();g.moveTo(x*rx,y*ry-2);
   g.quadraticCurveTo(x*(rx+span*.7)-y*bend,y*(ry+span*.7)-2,x*(rx+span),y*(ry+span)-2);
   g.lineWidth=3.1;g.strokeStyle=ink;g.stroke();
   g.lineWidth=1.65;g.strokeStyle=color;g.stroke();
   oval(g,x*(rx+span),y*(ry+span)-2,1.7,1.7,color,ink,.75);
  }
 }

 function neuraminidase(g,clock,rank,fused) {
  const angles=[.27,2.88,3.82,5.65].slice(0,rank>=2?4:3);
  for(const [i,angle] of angles.entries()){
   const bend=Math.sin(clock*3.1+i)*2.4;
   g.save();g.rotate(angle);
   for(const [width,color] of [[5,ink],[2.8,fused?'#dba8ff':'#a2f7eb']]){
    g.beginPath();
    g.moveTo(19,-1);g.quadraticCurveTo(28,-5,31,bend);
    g.quadraticCurveTo(32,4,36,bend+5);
    g.moveTo(31,bend);g.quadraticCurveTo(33,-4,36,bend-4);
    g.lineWidth=width;g.strokeStyle=color;g.stroke();
   }
   g.restore();
  }
 }

 function hemagglutinin(g,rank) {
  for(const x of (rank>1?[-14,-5,5,14]:[-10,2,13])){
   const base=-20+Math.abs(x)*.24;
   g.beginPath();g.moveTo(x,base+2);g.lineTo(x*1.16,base-6);
   g.strokeStyle=ink;g.lineWidth=4.6;g.stroke();
   g.strokeStyle='#df974c';g.lineWidth=2.2;g.stroke();
   oval(g,x*1.16,base-6,3.7,3.4,'#ffd99b',ink,1.7);
  }
 }

 function spiralAntenna(g,clock,lit) {
  const x=Math.sin(clock*4)*1.5;
  if(lit)oval(g,x+4,-32,10,7,'rgba(255,176,146,.32)');
  for(const [width,color] of [[5,ink],[2.7,lit?'#ffd3a9':'#ed8b89']]){
   g.beginPath();g.moveTo(-2,-21);
   g.bezierCurveTo(-2,-31,x-4,-37,x+3,-38);
   g.bezierCurveTo(x+(lit?13:10),-39,x+12,-28,x+5,-29);
   g.quadraticCurveTo(x+1,-30,x+5,-34);
   g.lineWidth=width;g.strokeStyle=color;g.stroke();
  }
  if(lit)polygon(g,[[x+15,-39],[x+17,-36],[x+15,-33],[x+13,-36]],'#fff0b4',ink,1);
 }

 function nucleocapsid(g,genome,rank,clock) {
  if(rank)polygon(g,[[-10,2],[-5,-2],[5,-2],[10,3],[7,12],[-7,12]],'#454263','#222542',1.8);
  else {
   g.fillStyle='#44415e';g.fill(nucleusWindow);
   g.strokeStyle='#b9d7db';g.lineWidth=1.5;g.stroke(nucleusWindow);
  }
  for(let i=0;i<genome.strands;i++){
   const y=4+i*3;
   g.beginPath();g.moveTo(-7,y);
   g.bezierCurveTo(-3,y-3,1,y+3,7,y);
   g.lineWidth=1.7;g.strokeStyle=genome.color;g.stroke();
  }
  if(genome.polarity){
   g.fillStyle=genome.color;g.textAlign='left';g.textBaseline='middle';
   g.font='800 7px system-ui, sans-serif';g.fillText(genome.polarity,6,8);
  }
  if(rank>1)oval(g,0,11,2.4+Math.sin(clock)*.5,1.7,'#dec8ff');
 }

 function segmentedNucleocapsid(g,shape,rank) {
  const edge=shape.accent??'#8d86ad';
  if(rank)polygon(g,[[-12,1],[-7,-1],[8,-1],[13,4],[11,12],[6,15],[-8,15],[-14,9]],'#31293f',edge,1.3);
  else oval(g,0,7,13.5,8,'#31293f',edge,1.3);
  for(const [row,count] of [4,shape.segments-4].entries()){
   for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*5.25,y=4+row*5.65+(i%2)*.35;
    g.beginPath();g.moveTo(x-1.1,y+1.25);g.quadraticCurveTo(x-1.6,y-.3,x+1.05,y-1.5);
    g.strokeStyle=shape.color;g.lineWidth=1.8;g.stroke();
   }
  }
  if(shape.accent){
   for(const x of [-15.8,15.8]){
    polygon(g,[[x,2],[x+1.9,5],[x,8],[x-1.9,5]],shape.accent,ink,.9);
   }
  }
 }

 function expression(g,value,gaze) {
  for(const side of [-1,1]){
   const x=side*7.2;
   g.save();g.translate(x,-9);g.rotate(side*(value===2?-.3:-.12));
   oval(g,0,0,5.6,value===2?4.6:6.0,'#fff3c9',ink,1.65);
   oval(g,gaze*1.3,.4,2.8,3.6,'#29304a');
   oval(g,gaze*1.3-.7,-1.2,1,1.1,'#fff9df');
   if(value){
    g.beginPath();g.moveTo(side*5,-6.6);g.quadraticCurveTo(0,-5.8,-side*4.6,-4.6+value);
    g.lineWidth=value===2?2.9:2.2;g.strokeStyle=ink;g.stroke();
   }
   g.restore();
  }
  g.beginPath();g.moveTo(-3.8,-1.8);g.quadraticCurveTo(0,value===2?-4:.8,3.6,-2.4);
  g.lineWidth=1.65;g.strokeStyle=ink;g.stroke();
 }

 const sacoHepatico = new Path2D('M-3 -8 Q0 -8 2.1 -5.8 C5.7 -3.2 8.2 .7 6.1 4.3 C4.4 8.1 -1.8 7.9 -3.8 4.1 C-5.1 1.5 -3.1 -1.6 -3.6 -4.3 Q-4.6 -7.4 -3 -8Z');
 const luzSaco = new Path2D('M-1.5 -4.9 C2.1 -4.5 5.3 -.3 4.1 2.3 Q2.9 4.4 .2 3.8 Q1.5 1.5 -1 -1.3Z');

 function bolsasSecretoras(g, corpo, clock, pulso, frente) {
  const largura=corpo==='filament'?17:23;
  const arrasto=pulso?.arrasto??0, pressao=pulso?.pressao??0;
  for(const lado of [-1,1]){
   const rise=Math.sin(clock*3.5+lado)*.9;
   const volume=1+(pulso?.bolsa??0)*(lado===1?1:.82);
   if(!frente){
    oval(g,lado*(largura-3),-15.4-rise-lado*arrasto,3.8*volume,4.9,
     '#e8a3c2',ink,1.4,lado*.35+arrasto*.18);
    continue;
   }
   // O pé da bolsa cruza a borda da membrana; só a ponta avança para fora.
   g.save();
   g.translate(lado*(largura-1.3+(volume-1)*2.1),-2.8+rise+lado*arrasto*2.7);
   g.scale(lado,1);g.rotate(arrasto*lado*.38);
   g.scale(volume,1+(volume-1)*.63);
   g.fillStyle='#d57ba5';g.fill(sacoHepatico);
   g.strokeStyle=ink;g.lineWidth=1.6;g.stroke(sacoHepatico);
   g.fillStyle='#f6b2ca';g.fill(luzSaco);
   if(pressao>0){
    g.globalAlpha*=pressao;
    oval(g,2.3,-.95,1.55,2.4,'#fff0db',null,0,-.62);
   }
   g.restore();
  }
 }

 function drawVirus(g,x,y,r,appearance,pose={}) {
  const {morph,ha=0,na=0,core=0,defense=false,defenseColor='#e0fff2',secretion=false,rupture=false,magnet=false,reserve=false,fused=false,segmented,variation,antenna=false,vsr=false,confluence=false}=appearance;
  const {clock=0,stride=0,lift=0,facing=1,streak=0,flash=false,antennaLit=false,temper=viralMorphology.faces[morph.face].intensity}=pose;
  const unit=r/24;
  g.save();g.translate(x,y);g.scale(unit,unit);g.lineCap=g.lineJoin='round';
  if(!pose.corpoVsr)oval(g,0,19,23,7,flash?'rgba(255,219,172,.60)':'rgba(38,19,43,.32)');
  if(fused){
   const aura=g.createRadialGradient(0,4,10,0,4,35);
   aura.addColorStop(0,'rgba(154,62,197,.12)');aura.addColorStop(.62,'rgba(189,87,224,.42)');
   aura.addColorStop(1,'rgba(229,171,255,0)');
   oval(g,0,1,36,32,aura);
   oval(g,0,18,27,8,null,'#e8b9ff',1.6);
  }
  const hover=pose.corpoVsr?0:4+Math.sin(clock*2.7)*1.5;
  g.translate(0,-lift-hover);g.scale(facing*(1+streak),1-streak*.55);g.rotate(stride*.022);
  const pulso=pose.pulso;
  if(secretion&&pulso){
   g.translate(0,pulso.altura);
   g.rotate(pulso.torcao);
   g.scale(1+pulso.compressao,1-pulso.compressao);
  }
  if(morph.surface&&morph.surface!=='float'){
   surfaceFibers(g,morph.body,morph.surface==='long',clock,vsr?'#bdf7d6':'#c2eef1');
  }
  if(secretion)bolsasSecretoras(g,morph.body,clock,pulso,false);
  if(rupture)polygon(g,[[0,-30],[5,-24],[0,-18],[-5,-24]],'#d9acff',ink,1.5);
  if(na)neuraminidase(g,clock,na,fused);
  if(ha)hemagglutinin(g,ha);
  if(antenna)spiralAntenna(g,clock,antennaLit);
  const ilustrado=Boolean(vsr&&pose.corpoVsr?.(g));
  if(ilustrado){
   if(defense||flash){
    g.beginPath();g.ellipse(0,0,26,18,-.12,.48,2.75);
    g.strokeStyle=flash?'#ffe3ac':'#e0fff2';g.lineWidth=1.7;g.stroke();
   }
  }else{
   const coat=g.createLinearGradient(-14,-22,12,23);
   coat.addColorStop(0,vsr?'#dbf9e7':fused?'#8973b8':'#d1f6fb');
   coat.addColorStop(.47,vsr?'#6cc9b8':fused?'rgba(91,66,146,.88)':'rgba(100,202,230,.84)');
   coat.addColorStop(1,vsr?'#3b7985':fused?'#533f87':'#407ea7');
   outlineBody(g,morph.body,coat,fused?'#302044':'#232d4d');
   if(defense){
    g.save();g.scale(.86,.86);g.lineWidth=2.4;g.strokeStyle=defenseColor;g.stroke(shells[morph.body]);g.restore();
   }
   oval(g,-14,-12,3.2,1.5,'#effff8',null,0,-.62);
   oval(g,14,2,2.8,1.6,'rgba(44,70,104,.38)',null,0,-.54);
   oval(g,16,-1,1.1,1.2,'#d6faf0');
  }
  if(secretion)bolsasSecretoras(g,morph.body,clock,pulso,true);
  if(variation?.attackOffset){
   for(const side of [-1,1]){
    polygon(g,[[side*17,-14],[side*22,-20],[side*24,-14],[side*20,-10]],variation.color,ink,1.4);
   }
  }
  if(variation?.cooldownFactor)oval(g,0,19,13,3,null,variation.color,1.7);
  const janelaVsr=vsr&&pose.corpoVsr;
  const escalaNucleo=pose.escalaNucleoVsr??[.61,.57];
  if(!janelaVsr || (escalaNucleo[0]>0 && escalaNucleo[1]>0)){
   g.save();
   if(janelaVsr){g.translate(...(pose.origemNucleoVsr??[-7,3.2]));g.scale(...escalaNucleo);}
   if(segmented)segmentedNucleocapsid(g,segmented,core);
   else nucleocapsid(g,viralMorphology.genomes[morph.genome],core,clock);
   g.restore();
  }
  if(!ilustrado)expression(g,temper,.4);
  if(magnet)oval(g,-17,9,3.2,3.2,'#ffda94',ink,1.3);
  if(reserve)oval(g,17,9,3.2,3.2,'#ffadc8',ink,1.3);
  if(confluence&&!ilustrado){
   oval(g,-13,13,4.5,3.4,'#b9f7e2',ink,1.2);
   oval(g,-8,15,4.5,3.4,'#e1b8f6',ink,1.2);
  }
  g.restore();
 }

 const landmarkArt={
  base:new Path2D('M-22 1 L-11 -7 L12 -7 L22 0 L21 7 L9 13 L-12 11 L-22 6Z'),
  baseTop:new Path2D('M-22 1 L-10 -7 L12 -7 L22 0 L9 6 L-10 6Z'),
  crystal:new Path2D('M0 -30 L12 -16 L9 -4 L0 3 L-11 -5 L-13 -16Z'),
  facet:new Path2D('M0 -28 L-2 -14 L-11 -15Z M-1 -12 L8 -5 L0 1Z'),
  book:new Path2D('M-18 -22 Q-9 -24 0 -17 Q7 -24 18 -22 L19 -5 Q9 -7 0 0 Q-8 -7 -20 -4Z'),
  page:new Path2D('M0 -17 L0 -2 M-14 -16 Q-8 -17 -4 -13 M4 -12 Q9 -17 15 -16'),
  wind:new Path2D('M-19 -8 Q-13 -21 2 -17 Q14 -14 14 -22 Q14 -29 7 -26 M-10 -3 Q-2 -10 8 -7 Q19 -3 22 -11')
 };
 function landmarkLayer(g,path,fill,edge,width=2.4){
  if(fill){g.fillStyle=fill;g.fill(path);}
  if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(path);}
 }
 function marker(g,area,title,ready,clock,reduced,kind='checkpoint') {
  const pulse=reduced?0:Math.sin(clock*3.2)*2;
  const ink='#382a40';
  g.save();g.translate(area.x,area.y);g.lineJoin=g.lineCap='round';
  g.beginPath();g.ellipse(1,8,26,8,0,0,Math.PI*2);g.fillStyle='rgba(60,29,48,.35)';g.fill();
  if(ready){
   g.beginPath();g.ellipse(0,5,29+pulse,12+pulse*.45,0,0,Math.PI*2);
   g.strokeStyle=area.tone;g.lineWidth=2.2;g.stroke();
  }
  landmarkLayer(g,landmarkArt.base,'#8e665d',ink);
  landmarkLayer(g,landmarkArt.baseTop,'#b89a78',ink,1.6);
  if(kind==='study'){
   landmarkLayer(g,landmarkArt.book,'#ffdfa3',ink);
   landmarkLayer(g,landmarkArt.page,null,'#876140',1.6);
  }else if(kind==='wind'){
   g.translate(0,pulse);
   landmarkLayer(g,landmarkArt.wind,null,ink,7);
   landmarkLayer(g,landmarkArt.wind,null,'#c1fff0',3.5);
  }else{
   g.translate(0,ready?pulse-2:0);
   landmarkLayer(g,landmarkArt.crystal,ready?area.tone:'#a97d7d',ink);
   landmarkLayer(g,landmarkArt.facet,ready?'#fff3cc':'#d0aaa0');
  }
  g.restore();
  g.save();
  g.textBaseline='middle';g.textAlign='center';g.lineJoin='round';
  g.font='800 16px system-ui, sans-serif';g.lineWidth=4;
  g.strokeStyle=ink;g.strokeText(title,area.x,area.y+28);
  g.fillStyle='#fff4d9';g.fillText(title,area.x,area.y+28);g.restore();
 }

 return {creature, auxiliares, poseAuxiliar, intensidadeColeta, drawActor, desenharEstudo, viradasProntas, drawFragment, drawVirus, marker};
})();
