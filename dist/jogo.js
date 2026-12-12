import { poseTiroNormalOocisto } from './oocisto-gesto-tiro.js';
import { permiteOocistoAuli, oocistoAuliCarregado, pontoTiroNormalOocisto } from './oocisto-auli-vistas.js';
import { estadoArteInfluenza } from './estado-arte-influenza.js';
import { varianteEstilete, enquadrarBroto, desenharChaoBroto } from './broto-piloto.js';
import { hepaticGuide } from './guia-hepatica.js';
import { desenharPulsoSecretado, duracaoPulsoSecretado, posePulsoSecretado } from './pulso-secretado.js';
import { hepaticChapter, hepaticLabStage } from './capitulo-hepatico.js';
import { atualizarLancetas, desenharLancetas, desenharViajanteFerido, desenharHepatocito } from './arte-hepatica.js';
import { partidaArena, chegadaArena } from './transicao-arena.js';
import { desenharOndaAnticorpos } from './onda-anticorpos.js';
import { desenharSolturaDefesa } from './onda-defesa.js';
import { carregarInfluenza, criarTrocaCrista, cristasInfluenza, opcoesCrista, poseInfluenza, sobreporTiroAoVoo } from './influenza-2d.js';
import { Personagem2D } from './personagem-2d.js';
import { fitArenaCanvas, observeArenaSize, roomRasterPlan } from './resolucao-arena.js';
import { modeloVsr } from './arte-vsr.js';
import { criarLocomocao, atualizarLocomocao, comprimentosPassada } from './locomocao.js';
import { pontoDirecionalGato, usarPassadaGato } from './gato-passada.js';
import { lerTreinoCampanha, criarAlvosTreino, reporAlvosTreino, desenharAlvoTreino } from './treino-campanha.js';
import { absorverComEscudo, arcoRubraAtinge, atualizarCorteMucosa, criarCorteMucosa,
 estadoVisualFormaRubra, formaRubraPronta, iniciarCorteMucosa, limitesFormaRubra,
 mirarCorteMucosa, pontoMucosaAberto, pontosMucosaTreino, reservasCorteMucosa,
 soltarArcoRubra, temposCorteMucosa } from './corte-mucosa.js';
import { desenharAlimentacaoMucosa, desenharArcoRubra, desenharCorpoCorteMucosa,
 desenharFeridaMucosa, pontoBocaCorteMucosa } from './arte-corte-mucosa.js';
import { toxocaraChapter, evolucoesToxocara } from './toxocara.js';
import { toxoplasmoseChapter, perguntasToxo, sortearDesenvolvimentosToxo } from './toxoplasmose.js';
import { trichurisChapter } from './trichuris.js';
import { modeloOvoTrichuris, pintarCenarioBoca } from './arte-trichuris.js';
import { pesosRaridade, sortearCartas } from './sorteios.js';
import { modeloToxocara, modeloOvoToxocara, modeloLarvaToxocara, desenharCompanheiro, duracaoTransicaoToxocara, poseAtaqueToxocara } from './arte-toxocara.js';
import { oocistoAtlas, modeloOocisto, modeloGato, pontoCrescente, poseDirecionalGato, poseSolturaGato, poseMetamorfoseGato, duracaoMetamorfose,
 poseSolturaOocisto, duracaoMutacao, pontoOlhoGato, desenharMudaOocisto, desenharLaserOcular, desenharPatada,
 desenharTrilhaOocisto, desenharDisparoOocisto, desenharImpactoOocisto, desenharPreviaToxo } from './arte-oocisto.js';
import { criarDisparoOocisto, avancarDisparoOocisto, dispararLaserOocisto, alcancePatada, atingirComPatada } from './combate-oocisto.js';
import { formasOocisto, proximaFormaOocisto, perguntasCrescente, sortearPergunta } from './morfologia-oocisto.js';

{
const root=document.getElementById('lobulo-game');
const $=id=>root.querySelector('#'+id);
const cv=$('cv'), stage=$('stage'), terrain=$('arenaTerrain'), roomAtlas=$('roomAtlas');
const parasiteAtlas=$('parasiteAtlas'), hepaticAtlas=$('hepaticTerrain');
const mouthTerrain=$('mouthTerrain');
const chapters={
 influenza:{
  id:'influenza',title:'Influenza',short:'Influenza',topic:'Influenza',
  lead:'Monte seu vírus e passe por quatro arenas do aparelho respiratório.',
  stages:respiratory.stages,bosses:respiratory.bosses,review:respiratory.review,practice:respiratory.practice,
  mucusQuestions:respiratory.mucusQuestions,
  win:'Você passou pela traqueia e venceu o macrófago alveolar. +25 moedas.'
 },
 vsr:vsrChapter,
 toxoplasmose:toxoplasmoseChapter,
 toxocara:toxocaraChapter,
 trichuris:trichurisChapter,
 hepatites:hepaticChapter
};
const isParasiteChapter=chapter=>chapter===toxocaraChapter||chapter===toxoplasmoseChapter||chapter===trichurisChapter;
const courseLimits=atlasCourseLimits;
const courseChoiceKey='atlas-viral-curso-ativo';
const parametrosTreino=new URLSearchParams(globalThis.location?.search);
const treino=lerTreinoCampanha(parametrosTreino);
const jejunoAtlas=treino?.corte?new Image():null;
if(jejunoAtlas){
 jejunoAtlas.addEventListener('load',()=>{mapDirty=true;});
 jejunoAtlas.src='./arena-jejuno.webp';
}
const oocistoAuli=parametrosTreino.get('oocistoVisual')!=='atual';
const comparacaoBroto=treino?.crista==='base'?parametrosTreino.get('brotoPiloto'):null;
const visualMira=atlasControls.aimStyle(treino?parametrosTreino.get('visualMira'):null);
let selectedChapter=chapters.influenza;
let eggLook='b';
const courseButtons=new Map();
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const animatedPhase=phase=>phase==='play'||phase==='travel'||phase==='crest';
const TAU=Math.PI*2, FRAME_MS=1000/(reduce?30:60);
const BOSS_WINDUP_SECONDS=.85;
const SHOT_ANIMATION_SPEED=1.4;
const SHOT_REACH=175;
const startingMorph={...viralMorphology.defaults};
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

const SLOTS=[
 ['ataque','Envoltório · ataque'],
 ['pulso','Envoltório · pulso'],
 ['defesa','Envoltório · defesa'],
 ['apoio','Envoltório · apoio'],
 ['nucleo','Reforço do nucleocapsídeo'],
 ['movimento','Acessório de movimento'],
 ['status','Status']
];
const RARITIES={
 common:{label:'Comum'},rare:{label:'Super-rara'},
 epic:{label:'Épica'},legendary:{label:'Lendária'},
 special:{label:'Especial'}
};
const UPGRADE_RARITIES={common:['common','rare','epic'],rare:['rare','epic','legendary']};
const SUPER_STATES={empty:'Faça um dash no anel',ready:'Pronto',armed:'No próximo disparo'};
const TRAITS={
 hbs:{slot:'defesa',name:'Manto de superfície',icon:'⬡',color:'#d99759',rarity:'rare',maxRank:1,
  desc:'O manto âmbar reduz em 24% o dano que você recebe.',study:hepaticGuide.genes.surface.note},
 hbc:{slot:'nucleo',name:'Carapaça do núcleo',icon:'◇',color:'#e5be82',rarity:'rare',maxRank:1,
  desc:'O núcleo fica mais firme e cada disparo causa 6 de dano extra.',study:hepaticGuide.genes.core.note},
 hbe:{slot:'pulso',name:'Pulso secretado',icon:'◎',color:'#e996cb',rarity:'epic',maxRank:1,
  desc:'Cada terceiro disparo solta um pulso rosa que atinge as defesas próximas.',study:hepaticGuide.genes.precore.note},
 hbx:{slot:'status',name:'Marca X',icon:'✦',color:'#b289ef',rarity:'special',maxRank:1,
  desc:'A cada quatro acertos diretos, uma ruptura violeta atinge a defesa marcada e espalha o impacto.',
  study:hepaticGuide.genes.x.note},
 ha:{slot:'ataque',name:'Hemaglutinina',icon:'✺',color:'#a45826',rarity:'common',
  desc:'Fortalece os disparos. No nível 2, o golpe alcança até dois alvos.',
  study:'A hemaglutinina (HA) é uma proteína do envoltório. Ela ajuda o influenza a se ligar à célula. Anticorpos contra HA podem neutralizar o vírus.'},
 crescente:{slot:'ataque',name:'Crescente dourado',icon:'☾',color:'#a57831',rarity:'rare',kicker:'Ataque',
  desc:'Equipa uma peça dourada e acrescenta 4 pontos de dano ao disparo.'},
 laser:{slot:'ataque',name:'Olho laser',icon:'◈',color:'#ae5f50',rarity:'rare',kicker:'Ataque · olho',maxRank:1,
  desc:'A lente coral dispara em linha reta até a primeira defesa. Alcance de 210 e +4 de dano.'},
 pulsoDourado:{slot:'pulso',name:'Pulso dourado',icon:'✹',color:'#b47b27',rarity:'legendary',kicker:'Pulso',maxRank:1,
  desc:'Acrescenta uma crista dourada e solta um pulso mais forte a cada três disparos em qualquer arena.'},
 na:{slot:'pulso',name:'Neuraminidase',icon:'◎',color:'#26797b',rarity:'common',
  desc:'Desenha ramos na membrana e solta um pulso em área a cada três ataques.',
  study:'A neuraminidase (NA) também fica no envoltório. Ela ajuda a liberar as novas partículas virais. Anticorpos contra NA podem contribuir para a proteção e reduzir a gravidade.'},
 shell:{slot:'defesa',name:'Membrana firme',icon:'⬡',color:'#396586',rarity:'rare',
  desc:'Amortece parte do dano dos ataques da arena.'},
 veil:{slot:'defesa',name:'Véu cintilante',icon:'✧',color:'#7a4793',rarity:'common',
  desc:'Aumenta a integridade máxima e recupera parte dela ao subir de nível.'},
 magnet:{slot:'apoio',name:'Anel coletor',icon:'∪',color:'#8c621e',rarity:'common',
  desc:'Atrai fragmentos de mais longe e facilita a convocação de ecos.'},
 core:{slot:'nucleo',name:'Núcleo estável',icon:'◇',color:'#705196',rarity:'rare',
  desc:'Aumenta o dano dos disparos e dos pulsos.'},
 dash:{slot:'movimento',name:'Impulso',icon:'»',color:'#3f658a',rarity:'common',
  desc:'Dash curto. As melhorias reduzem a recarga.'},
 reserve:{slot:'status',name:'Reserva de energia',icon:'✦',color:'#a34864',rarity:'common',
  desc:'Recupera integridade lentamente durante a partida.'}
};
const FUSIONS={
 resonancia:{name:'Ressonância violeta',chapter:'influenza',needs:{ha:1,na:1},icon:'✹',color:'#7a43a8',
  desc:'A cada terceiro disparo, o pulso lança também um feixe violeta na direção do ataque.'},
 eco:{name:'Eco inflamatório',chapter:'influenza',needs:{shell:1,dash:2},quiz:'pathogenesis',icon:'↟',color:'#ad5365',kicker:'Patogenia · Super',
  desc:'Use o dash para escapar do impacto de uma onda do chefe. Acione o Super para lançar o próximo disparo em leque, com +30% de dano por alvo.'},
 confluencia:{name:'Confluência',chapter:'vsr',needs:{},quiz:'syncytium',recipe:'Desafio do sincício',icon:'◉',color:'#5c5ba8',kicker:'Patogenia · ecos',
  desc:'A cada três disparos que acertam com a ajuda de um eco, libere um pulso curto em volta do personagem.'}
};
const SLOT_NAMES=Object.fromEntries(SLOTS);
const OPTIONAL=['shell','veil','magnet','core','dash','reserve'];
const TOXO_TRAITS={
 shell:{name:'Manto de proteínas',kicker:'Defesa',desc:'Três placas se fecham no impacto e amortecem 14% do dano por nível.'},
 veil:{kicker:'Defesa',desc:'Marcas violetas acrescentam 12 de integridade máxima e recuperam até 18.'},
 magnet:{kicker:'Apoio',desc:'Um anel âmbar atrai os fragmentos de mais longe.'},
 core:{kicker:'Núcleo',desc:'Um cristal violeta acrescenta 4 de dano ao disparo por nível.'},
 dash:{name:'Asas de impulso',kicker:'Movimento',desc:'As asas abrem na esquiva e a pupila ganha uma faceta. Cada melhoria reduz a recarga em 0,42 s.'},
 reserve:{kicker:'Status',desc:'Três pontos verdes marcam a recuperação gradual de integridade.'}
};
const companionLook={morph:{...viralMorphology.defaults,face:'calm'}};
const bodyCache=new Map();
const mapCache=document.createElement('canvas');
mapCache.width=mapCache.height=1;
let mapDirty=true;

let S=null, ctx=null, frameId=null, stopObservingSize=null;
let influenzaRig=null, influenzaFalhou=false;
const vsrRig=new Personagem2D(modeloVsr);
const toxocaraRig=new Personagem2D(modeloToxocara);
const eggRig=new Personagem2D(modeloOvoToxocara);
const trichurisRig=new Personagem2D(modeloOvoTrichuris);
const larvaRig=new Personagem2D(modeloLarvaToxocara);
const oocistoRig=new Personagem2D(modeloOocisto);
const gatoRig=new Personagem2D(modeloGato);
const pendingPortraits=new Map();
const retratosElenco=new Map();
let aguardandoElenco=Boolean(globalThis.AtlasElenco);
let W=1,H=1,dpr=1,scale=1,ox=0,oy=0,lastFrame=0,lastHud='';
let nextFrameAt=0;
let toastUntil=0;
const controls=atlasControls.create(cv,{
 isActive:()=>S?.phase==='play'&&!crew.isOpen(),
 controlMode:()=>S?.control??startingMorph.control,
 screenPosition:()=>({x:ox+S.p.x*scale,y:oy+S.p.y*scale}),
 onDash:dash,
 onPause:()=>{
  if(crew.isOpen())return false;
  if(S?.phase==='play')pauseGame();
  else if(S?.phase==='pause')resume();
  else return false;
  return true;
 },
 onAimTap:()=>{S.tapUntil=S.clock+atlasControls.TAP_SECONDS;},
 onClear:()=>{if(S)S.tapUntil=-1;}
});

function sprite(type) {
 if(!bodyCache.has(type))bodyCache.set(type,defenseIllustration.render(type));
 return bodyCache.get(type);
}

function traitRank(id) {
 const held=S.slots[TRAITS[id].slot];
 return held?.id===id?held.rank:0;
}

function canEquip(id) {
 const trait=TRAITS[id],held=S.slots[trait.slot];
 return !held||(held.id===id&&held.rank<(trait.maxRank??3));
}

function equip(id) {
 if(!canEquip(id))return false;
 const level=traitRank(id)+1;
 S.slots[TRAITS[id].slot]={id,rank:level};
 if(id==='veil'){
  S.p.max+=12;
  S.p.hp=Math.min(S.p.max,S.p.hp+18);
 }
 return true;
}

function canFuse(id) {
 const fusion=FUSIONS[id];
 return fusion.chapter===S.chapter.id&&!S.fusions.has(id)&&Object.entries(fusion.needs).every(([trait,rank])=>traitRank(trait)>=rank);
}

function equipFusion(id) {
 if(!canFuse(id))return false;
 S.fusions.add(id);
 crew.discoverFusion(id);
 return true;
}

function traitRarity(trait,level) {
 return UPGRADE_RARITIES[trait.rarity]?.[level-1]??trait.rarity;
}

function traitCard(id) {
 const trait=TRAITS[id], level=traitRank(id)+1;
 return {...trait,id,kind:'trait',rarity:traitRarity(trait,level),level};
}

function fusionCard(id) {
 return {...FUSIONS[id],id,kind:'fusion',rarity:'special'};
}

function chooseTraits(ids, count) {
 const pool=ids.filter(canEquip).map(traitCard);
 return sortearCartas(pool,count,card=>pesosRaridade[card.rarity]);
}

function encounterCards(ids,preferred=[]) {
 const fusions=Object.keys(FUSIONS).filter(id=>!FUSIONS[id].quiz&&canFuse(id)).map(fusionCard);
 const featured=preferred.filter(canEquip).map(traitCard);
 const spare=3-fusions.length-featured.length;
 const rest=chooseTraits(ids.filter(id=>!preferred.includes(id)),spare);
 return [...fusions,...featured,...rest];
}

function actor(type,x,y,required=false) {
 const setup=(S?.chapter??selectedChapter).bosses[type];
 const hp=setup?.health??(type==='cell'?28:31);
 return {type,x,y,hp,max:hp,r:setup?.r??(type==='cell'?15:13),
  speed:setup?.speed??(type==='cell'?0:43+Math.random()*12),
  hitAt:-1,required,phase:Math.random()*TAU,charge:1.8,windup:0,waves:0,spottedAt:null,locomocao:criarLocomocao()};
}

function addTargets() {
 const stop=room();
 for(const [x,y] of stop.targets)S.enemies.push(actor('cell',x,y,true));
}

function room() {
 return S.hepatic?.lab?hepaticLabStage:S.chapter.stages[S.step];
}

function chapterMorph(){
 return {...startingMorph,genome:selectedChapter.fixedGenome??startingMorph.genome};
}

function chapterStats(chapter,morph) {
 return chapter.stats??viralMorphology.stats(morph);
}

function createState() {
 const chapter=selectedChapter,morph=chapterMorph(),stats=chapterStats(chapter,morph);
 const first=chapter.stages[0];
 return {
  phase:'play',clock:0,step:0,regions:0,impact:0,cells:0,level:1,xp:0,chapter,morph,stats,control:morph.control,
  p:{...first.spawn,r:15,hp:stats.hp,max:stats.hp,fx:0,fy:1,facing:1,walk:0,locomocao:criarLocomocao(),dash:0,dashAt:-1,
   cooldown:0,hitAt:-2,castAt:-1,shot:null},
  slots:{movimento:{id:'dash',rank:1}},fusions:new Set(),enemies:[],orbs:[],effects:[],projectiles:[],
  hepatic:chapter===hepaticChapter?{enteredAt:0,met:false,revealed:false,ally:null,xHits:0,allyShotAt:-2}:null,
  parasite:isParasiteChapter(chapter)?{
   adaptacao:null,companheiro:null,shield:false,casts:0,ovo:eggLook,
   oocisto:chapter===toxoplasmoseChapter,morfologia:null,mudanca:null,encaixe:null,gato:null,metamorfose:null,crescenteAt:-1
  }:null,
  segmented:null,variation:null,pathogenesisOffered:false,superState:'empty',
  crista:'base',cristaOferecida:-1,trocaCrista:null,
  replication:arenaReplication.create(morph.replication),pressure:null,studySeen:false,
  nextAttack:stats.delay,casts:0,assistedCasts:0,nextPatrol:5.5,encounter:null,round:null,history:[],
  mucus:-1,mucusTime:0,mucusAnswered:false,roomCleared:false,wind:null,arrivedAt:-5,tapUntil:-1
 };
}

function currentBoss() {
 return S.enemies.find(e=>e.hp>0&&Object.hasOwn(S.chapter.bosses,e.type));
}

function announce(message) {
 const toast=$('toast');
 toast.textContent=message;
 toast.classList.add('show');
 toastUntil=S.clock+3.8;
}

function clearInput() {
 controls.clear();
}

function dash() {
 if(S?.phase!=='play'||S.p.cooldown>0||S.parasite?.metamorfose!=null)return;
 S.p.dash=S.stats.dash;
 S.p.dashAt=S.clock;
 if(S.parasite?.oocisto)S.p.shot=null;
 if(S.parasite?.gato){
  const animation=new Personagem2D(modeloGato);
  animation.tocar('dash');
  const ray=controls.movement();
  S.p.saltoGato={animation,ray:unit(ray.x,ray.y)??{x:S.p.fx,y:S.p.fy}};
 }
 const recharge=S.stats.cooldown-(traitRank('dash')-1)*.42;
 S.p.cooldown=recharge*(S.variation?.cooldownFactor??1);
}

function alvoCorteMucosa() {
 const corte=S.treino?.corte;
 return corte?.capsula?mirarCorteMucosa(corte,pontosMucosaTreino,S.p,controls.aim(),S.clock):null;
}

function armSuper() {
 if(S?.phase!=='play'||S.roomCleared)return;
 const corte=S.treino?.corte;
 if(corte?.capsula){
  if(!corte.cortesRestantes||corte.golpe)return;
  const alvo=alvoCorteMucosa();
  if(!alvo){announce('Aproxime-se de um ponto vascularizado marcado no chão.');return;}
  if(iniciarCorteMucosa(corte,S.clock,alvo))S.p.shot=null;
  return;
 }
 if(!S.fusions.has('eco')||S.superState!=='ready')return;
 S.superState='armed';
 announce('Eco armado. Mire para lançar o próximo disparo em leque.');
}

function pressureAtPlayer() {
 const field=S.pressure;
 return field&&field.until>S.clock&&distance(field,S.p)<field.r?field:null;
}

function comprimentoDoJogador() {
 if(!S.parasite)return comprimentosPassada.flutuante;
 if(S.parasite.gato)return comprimentosPassada.gato;
 if(S.parasite.oocisto)return comprimentosPassada.oocisto;
 return S.step===2?comprimentosPassada.larva:comprimentosPassada.ovo;
}

function olharDoJogador() {
 const p=S.p;
 const corte=S.treino?.corte?.golpe;
 if(corte&&S.clock-corte.inicio<temposCorteMucosa.impacto+.035){
  return unit(corte.alvo.x-p.x,corte.alvo.y-p.y)??{x:Math.cos(corte.alvo.angulo),y:Math.sin(corte.alvo.angulo)};
 }
 if(p.dash>0)return {x:p.fx,y:p.fy};
 const manual=controls.aim();
 if(manual)return manual;
 if(p.shot)return p.shot.ray;
 if(!S.roomCleared&&(S.control==='auto'||controls.isAttackHeld())){
  const alvo=attackTargets(p,alcanceAtaque())[0];
  if(alvo)return unit(alvo.x-p.x,alvo.y-p.y);
 }
 return null;
}

function move(dt) {
 const p=S.p;
 const anteriorX=p.x,anteriorY=p.y;
 const {x,y}=controls.movement();
 p.walk=Math.hypot(x,y);
 if(p.walk>.1){p.fx=x/p.walk;p.fy=y/p.walk;}
 if(Math.abs(x)>.08)p.facing=Math.sign(x);
 const surface=S.mucus<0?(pressureAtPlayer()?.speedFactor??1):(room().surface?.speedFactor??.51);
 const speed=S.stats.speed*surface*(evolucoesToxocara[S.parasite?.adaptacao]?.speedFactor??1);
 const dashing=p.dash>0;
 p.x+=(dashing?p.fx*speed*2.85:x*speed)*dt;
 p.y+=(dashing?p.fy*speed*2.85:y*speed)*dt;
 respiratory.confine(p,room());
 atualizarLocomocao(p.locomocao,p.x-anteriorX,p.y-anteriorY,dt,{
  comprimento:comprimentoDoJogador(),velocidade:S.stats.speed,mira:olharDoJogador(),suspenso:dashing,reduzido:reduce
 });
 if(S.chapter===toxocaraChapter&&S.parasite.companheiro)moverCompanheiroToxocara(p,dt);
 p.dash=Math.max(0,p.dash-dt);
 p.cooldown=Math.max(0,p.cooldown-dt);
}

function moverCompanheiroToxocara(p,dt) {
 const rumo=Math.atan2(p.locomocao.direcaoY,p.locomocao.direcaoX);
 const ator=p.escoltaToxocara??={rumo,locomocao:criarLocomocao(),farejoAt:-1,guardaAt:-1};
 // Na inversão, o companheiro contorna o jogador para chegar ao novo lado da escolta.
 const diferenca=Math.atan2(Math.sin(rumo-ator.rumo),Math.cos(rumo-ator.rumo));
 const giro=Math.min(Math.abs(diferenca)*-Math.expm1(-dt*11),4*Math.PI*dt);
 ator.rumo+=Math.sign(diferenca)*giro;
 const x=p.x-Math.cos(ator.rumo)*44,y=p.y+5-Math.sin(ator.rumo)*44;
 const dx=x-(ator.x??x),dy=y-(ator.y??y);
 ator.x=x;ator.y=y;
 atualizarLocomocao(ator.locomocao,dx,dy,dt,{
  comprimento:S.parasite.companheiro==='farejo'?29:40,velocidade:S.stats.speed,reduzido:reduce
 });
}

function harm(amount) {
 const p=S.p;
 if(S.clock-p.hitAt<.78||p.dash>0)return;
 if(S.parasite?.oocisto)p.shot=null;
 if(S.parasite?.shield){
  S.parasite.shield=false;
  if(p.escoltaToxocara)p.escoltaToxocara.guardaAt=S.clock;
  p.hitAt=S.clock;lastHud='';
  announce('Broto do jardim absorveu o impacto.');
  return;
 }
 const forma=formasOocisto[S.parasite?.morfologia];
 const damage=amount*S.stats.damageTaken*(forma?.defense??1)*(1-traitRank('shell')*.14-traitRank('hbs')*.24);
 const corte=S.treino?.corte;
 p.hp=Math.max(0,p.hp-(corte?absorverComEscudo(corte,damage):damage));
 p.hitAt=S.clock;
 if(S.hepatic?.lab)S.hepatic.lab.received=damage;
}

function addEffect(effect) {
 if(S.effects.length>=32)S.effects.shift();
 S.effects.push({...effect,born:S.clock});
}

function hit(enemy,damage) {
 if(enemy.hp<=0)return;
 enemy.hp-=damage;enemy.hitAt=S.clock;
 const lab=S.hepatic?.lab;
 if(lab){
  lab.hitCount++;lab.damage=damage;
  if(enemy.hp<=0)enemy.retornaEm=S.clock+.9;
  return;
 }
 if(S.treino){
  S.treino.acertos++;
  S.treino.dano=damage;
  if(enemy.hp<=0){
   S.treino.alvos++;enemy.retornaEm=S.clock+.9;
   if(S.orbs.length<24)S.orbs.push({x:enemy.x,y:enemy.y,t:enemy.phase});
  }
  addEffect({type:'dano-treino',x:enemy.x,y:enemy.y-20,damage,life:.65});
  return;
 }
 if(enemy.type==='patrol')enemy.spottedAt??=S.clock;
 if(enemy.hp>0)return;
 const total=enemy.required?3:2;
 for(let i=0;i<total;i++) {
  S.orbs.push({x:enemy.x+(i-1)*10,y:enemy.y+(i%2?7:-3),t:Math.random()*TAU});
 }
 if(enemy.type==='cell'){S.cells++;S.impact=Math.min(96,S.impact+9);}
}

function unit(x,y,min=0) {
 const length=Math.hypot(x,y);
 if(length<=min)return null;
 return {x:x/length,y:y/length};
}

function aimedAt(enemy,p,aim,reach,width) {
 const x=enemy.x-p.x,y=enemy.y-p.y;
 const along=x*aim.x+y*aim.y;
 return along>=-enemy.r&&along<=reach+enemy.r&&Math.abs(x*aim.y-y*aim.x)<width+enemy.r+Math.max(0,along)*.07;
}

function fireLine(p,aim,reach,color,type='strike',life=.18,origin=p) {
 addEffect({type,x:origin.x,y:origin.y,x2:p.x+aim.x*reach,y2:p.y+aim.y*reach,color,life});
}

function fireEcho(p,aim,nearby,reach,damage,origin) {
 const rays=[-.32,0,.32].map(angle=>{
  const c=Math.cos(angle),s=Math.sin(angle);
  return {x:aim.x*c-aim.y*s,y:aim.x*s+aim.y*c};
 });
 for(const ray of rays)fireLine(p,ray,reach,'#ffb09d','echo',.3,origin);
 const bonusDamage=Math.round(damage*1.3);
 for(const enemy of nearby){
  if(rays.some(ray=>aimedAt(enemy,p,ray,reach,14)))hit(enemy,bonusDamage);
 }
 S.superState='empty';
 if(treino?.eco)S.treino.recargaSuperEm=S.clock+1;
}

function assistShots(nearby,aim) {
 let assisted=false;
 for(const ally of S.replication.allies){
  const target=nearby.find(enemy=>enemy.hp>0&&distance(enemy,ally)<=142+enemy.r&&aimedAt(enemy,ally,aim,142,17));
  if(!target)continue;
  addEffect({type:'assist',x:ally.x,y:ally.y,x2:target.x,y2:target.y,
   color:ally.study?'#ffdc9c':'#aef7eb',life:.21});
  hit(target,ally.study?6:4);
  assisted=true;
 }
 if(assisted&&S.fusions.has('confluencia')&&++S.assistedCasts%3===0){
  const {x,y}=S.p,r=96;
  addEffect({type:'pulse',x,y,r,color:'#c7f9e6',life:.34});
  for(const enemy of nearby)if(distance(enemy,S.p)<r+enemy.r)hit(enemy,10);
 }
}

function attackTargets(p,reach) {
 return S.enemies.filter(enemy=>enemy.hp>0&&distance(p,enemy)<reach+enemy.r)
  .sort((a,b)=>distance(p,a)-distance(p,b));
}

function oocistoAimPoint(p,ray,reach) {
 const mouseDistance=controls.mouseAimDistance();
 const length=mouseDistance===null?reach:Math.max(40,mouseDistance/scale);
 return {x:p.x+ray.x*length,y:p.y+ray.y*length};
}

function progressoFaseToxocara() {
 if(reduce||S.step===0||S.arrivedAt<0)return 1;
 return Math.max(0,Math.min(1,(S.clock-S.arrivedAt)/duracaoTransicaoToxocara));
}

function pontoAtaque(rig,local,pose,auli=false) {
 let nome='disparo';
 if(S.parasite?.oocisto&&traitRank('laser')){
  nome=S.parasite.gato?'olho':'olho'+(formasOocisto[S.parasite.morfologia]?.level??0);
 }else if(S.parasite?.gato&&!traitRank('crescente'))nome='pata';
 const loc={...S.p.locomocao,lado:local.lado,acao:'shoot',laser:Boolean(traitRank('laser')),reduzido:reduce};
 if(auli)loc.tempoTiro=rig.modelo.clipes.shoot.eventos[0].tempo;
 if(rig===larvaRig)loc.transicaoFase=progressoFaseToxocara();
 const direcional=rig===gatoRig&&usarPassadaGato(loc,{laser:loc.laser,crescente:traitRank('crescente')});
 const corpo=playerPose(rig,pose,S.morph.body,rig!==gatoRig||direcional?loc:null,auli);
 let ponto;
 if(auli)ponto=pontoTiroNormalOocisto(loc);
 else if(S.parasite?.oocisto&&traitRank('crescente'))ponto=pontoCrescente(corpo,loc,direcional);
 else if(rig===gatoRig&&nome==='olho')ponto=pontoOlhoGato(corpo,loc,S.parasite.gato==='final');
 else if(direcional)ponto=pontoDirecionalGato(nome,loc,S.parasite.gato==='final');
 return rig.ponto(nome,local,corpo,ponto,loc);
}

function alcanceAtaque() {
 if(formaRubraPronta(S.treino?.corte,S.clock))return limitesFormaRubra.alcance;
 if(S.parasite?.oocisto&&traitRank('laser'))return 210;
 return S.parasite?.gato&&!traitRank('crescente')?alcancePatada:SHOT_REACH+traitRank('ha')*14;
}

function patada(p,ray,damage) {
 atingirComPatada(p,ray,S.enemies,damage,hit);
 addEffect({type:'patada',x:p.x,y:p.y,angle:Math.atan2(ray.y,ray.x),life:.21});
}

function poseCapsulaCorte(p) {
 const golpe=S.treino?.corte?.golpe;
 return {
  locomocao:p.locomocao,tempo:S.clock,reduzido:reduce,
  idadeGolpe:golpe?S.clock-golpe.inicio:null,
  alvo:golpe?{x:golpe.alvo.x-p.x,y:golpe.alvo.y-p.y}:null
 };
}

function origemArcoRubra(p) {
 const boca=pontoBocaCorteMucosa(poseCapsulaCorte(p));
 return {x:p.x+boca.x,y:p.y+boca.y};
}

function releaseAttack(shot,releasePose,nearby=attackTargets(S.p,shot.reach)) {
 const p=S.p,{reach,ha,na,core}=shot;
 const aim=shot.manual?(controls.aim()??shot.ray):null;
 const primary=nearby[0];
 const ray=aim??(primary&&unit(primary.x-p.x,primary.y-p.y))??shot.ray;
 if(Math.abs(ray.x)>.08)shot.side=Math.sign(ray.x);
 const targets=aim?nearby.filter(enemy=>aimedAt(enemy,p,aim,reach,14)):nearby;
 const rig=shot.rig;
 const auli=rig===oocistoRig&&permiteOocistoAuli(appearance());
 const origin=releasePose?pontoAtaque(rig,playerPosition(rig,p.x,p.y,24,p.locomocao.ladoVisual),releasePose,auli):p;
 S.casts++;
 p.castAt=S.clock;
 if(S.treino&&visualMira!=='atual')S.treino.marcaDisparo={origin:{x:origin.x,y:origin.y},ray,clock:S.clock};
 if(p.walk<.18)p.facing=shot.side;
 const crescent=traitRank('crescente');
 const color=ha||S.parasite?'#ffe5a5':'#b8f8fd';
 const effectType=releasePose?'pellet':'strike';
 const shapeDamage=influenzaCore.stats(S.segmented).attackOffset+(S.variation?.attackOffset??0);
 const damage=S.stats.attack+ha*4+core*4+crescent*4+traitRank('hbc')*6+shapeDamage;
 const corte=S.treino?.corte;
 if(formaRubraPronta(corte,S.clock)){
  const arco=soltarArcoRubra(corte,S.clock,origemArcoRubra(p),ray);
  if(arco){
   const danoRubra=Math.round(damage*limitesFormaRubra.multiplicador);
   for(const enemy of S.enemies)if(enemy.hp>0&&arcoRubraAtinge(arco,enemy))hit(enemy,danoRubra);
   S.treino.marcaDisparo=null;
   announce('Arco Rubro.');
   return;
  }
 }
 if(S.parasite?.oocisto){
  const target=shot.manual?oocistoAimPoint(p,ray,reach):primary??oocistoAimPoint(p,ray,reach);
  if(traitRank('laser')){
   const beam=dispararLaserOocisto(origin,p,target,ray,reach,damage+4,S.enemies,hit);
   addEffect({...beam,type:'laser-ocular',life:.16});
  }else if(S.parasite.gato&&!crescent)patada(p,ray,damage+4);
  else {
   const projetil=criarDisparoOocisto(origin,p,target,ray,{alcance:reach,dano:damage,dourado:Boolean(crescent)});
   projetil.auli=auli;
   S.projectiles.push(projetil);
  }
 }else if(S.superState==='armed'){
  fireEcho(p,ray,nearby,reach,damage,origin);
 }else{
  if(aim||!primary)fireLine(p,ray,reach,color,effectType,.18,origin);
  for(const target of targets.slice(0,ha>=2?2:1)){
   if(!aim)addEffect({type:effectType,x:origin.x,y:origin.y,x2:target.x,y2:target.y,color,life:.18});
   hit(target,damage);
  }
 }
 if(na&&S.casts%3===0) {
  const range=96+na*15;
  addEffect({type:'pulse',x:p.x,y:p.y,r:range,color:'#a3f7de',life:.34});
  for(const enemy of nearby)if(distance(enemy,p)<range+enemy.r)hit(enemy,9+na*4+core*4);
  if(S.fusions.has('resonancia')){
   const length=reach+66;
   fireLine(p,ray,length,'#eeb8ff','beam',.35,origin);
   for(const enemy of S.enemies)if(aimedAt(enemy,p,ray,length,24))hit(enemy,17+na*3);
  }
 }
 const pulsoDourado=traitRank('pulsoDourado');
 if(S.parasite&&(room().escapePulse||pulsoDourado)&&++S.parasite.casts%3===0){
  const r=pulsoDourado?140:112;
  addEffect({type:'pulse',x:p.x,y:p.y,r,color:pulsoDourado?'#ffcc63':'#ffe7a7',life:.34});
  for(const enemy of S.enemies)if(distance(enemy,p)<r+enemy.r)hit(enemy,pulsoDourado?18:11);
 }
 if(S.hepatic)hepaticAttack(p,targets[0],ray);
 if(!S.parasite&&!S.hepatic?.lab)assistShots(nearby,ray);
}

function hepaticAttack(p,target,ray){
 if(traitRank('hbe')&&S.casts%3===0){
  const r=103;
  S.hepatic.pulsoEm=S.clock;
  addEffect({type:'pulso-secretado',x:p.x,y:p.y,r,angle:Math.atan2(ray.y,ray.x),life:duracaoPulsoSecretado});
  for(const enemy of S.enemies)if(distance(enemy,p)<r+enemy.r)hit(enemy,20);
 }
 if(!traitRank('hbx')||!target||++S.hepatic.xHits%4)return;
 const r=80;
 addEffect({type:'pulse',x:target.x,y:target.y,r,color:'#d9acff',life:.46,ondaDefesa:true});
 for(const enemy of S.enemies)if(distance(enemy,target)<r+enemy.r)hit(enemy,24);
}

function attack(dt) {
 const p=S.p;
 S.nextAttack-=dt;
 if(S.roomCleared)return;
 if(p.shot){
  const shot=p.shot;
  const speed=S.parasite?.oocisto?1:SHOT_ANIMATION_SPEED;
  if(shot.animation.avancar(dt*speed,(event,pose)=>{
   if(event==='disparo')releaseAttack(shot,pose);
  }))p.shot=null;
 }
 if(S.nextAttack>0||p.shot)return;
 const rubra=S.treino?.corte?.formaRubra;
 if(rubra?.inicio!=null&&S.clock<rubra.inicio+limitesFormaRubra.entrada&&S.clock<rubra.ate)return;
 const rig=activePlayerRig();
 if(S.parasite?.oocisto&&(p.dash>0||S.clock-p.hitAt<rig.modelo.clipes.hurt.duracao))return;
 const aim=controls.aim();
 const auto=S.control==='auto'||controls.isAttackHeld()||S.tapUntil>=S.clock;
 if(!aim&&!auto)return;
 const ha=traitRank('ha'),reach=alcanceAtaque();
 const nearby=attackTargets(p,reach);
 const primary=nearby[0];
 if(!aim&&!primary&&!(treino&&(controls.isAttackHeld()||S.tapUntil>=S.clock)))return;
 const ray=aim??(primary&&unit(primary.x-p.x,primary.y-p.y))??{x:p.fx,y:p.fy};
 const shot={manual:Boolean(aim),ray,side:Math.abs(ray.x)>.08?Math.sign(ray.x):p.facing,
  reach,ha,na:traitRank('na'),core:traitRank('core')};
 S.nextAttack=S.stats.interval-ha*.025;
 S.tapUntil=-1;
 if(rig){
  shot.rig=rig;
  shot.animation=new Personagem2D(rig.modelo);
  shot.animation.tocar('shoot');
  p.shot=shot;
 }else releaseAttack(shot,undefined,nearby);
}

function pressurePattern(enemy) {
 return enemy.waves%2===1?S.chapter.bosses[enemy.type]?.pressure:null;
}

function moveDefenses(dt) {
 const p=S.p;
 const {patrolRange}=influenzaCore.stats(S.segmented);
 S.nextPatrol-=dt;
 if(S.nextPatrol<=0){
  S.nextPatrol=4.7-S.step*.46;
  if(S.enemies.length<13){
   const sign=Math.abs(p.x)>125?-Math.sign(p.x):Math.random()<.5?-1:1;
   const enemy=actor('patrol',p.x+sign*(145+Math.random()*70),p.y+55);
   respiratory.confine(enemy,room());
   S.enemies.push(enemy);
  }
 }
 for(const enemy of S.enemies) {
  if(enemy.hp<=0)continue;
  const x=enemy.x,y=enemy.y;
  if(enemy.type!=='cell')moverUmaDefesa(enemy,p,patrolRange,dt);
  const mira=enemy.type==='patrol'&&enemy.spottedAt===null ? null : {x:p.x-enemy.x,y:p.y-enemy.y};
  atualizarLocomocao(enemy.locomocao,enemy.x-x,enemy.y-y,dt,{
   comprimento:36,velocidade:enemy.speed,reduzido:reduce,mira
  });
 }
}

function moverUmaDefesa(enemy,p,patrolRange,dt) {
 const boss=S.chapter.bosses[enemy.type], d=distance(p,enemy);
 if(enemy.type==='patrol'&&enemy.spottedAt===null){
  if(d>patrolRange){
   const direction=enemy.phase+S.clock*.65;
   enemy.x+=Math.cos(direction)*enemy.speed*.35*dt;
   enemy.y+=Math.sin(direction)*enemy.speed*.35*dt;
   respiratory.confine(enemy,room());
   return;
  }
  enemy.spottedAt=S.clock;
 }
 if(enemy.windup>0) {
  enemy.windup=Math.max(0,enemy.windup-dt);
  if(enemy.windup===0) {
   const pressure=pressurePattern(enemy),antibody=(boss.antibody||enemy.type==='lungs')&&!pressure;
   enemy.waves++;
   enemy.waveAt=S.clock;
   enemy.waveKind=pressure?'campo':'pulso';
   if(pressure){
    S.pressure={x:enemy.x,y:enemy.y,r:boss.wave,until:S.clock+pressure.duration,speedFactor:pressure.speedFactor};
    announce('Campo dourado · saia do círculo para recuperar a velocidade.');
   }else{
    addEffect({type:'pulse',x:enemy.x,y:enemy.y,r:boss.wave,
     color:antibody?'#e2c4ff':'#ffc4b2',antibody,ondaDefesa:true,life:.36});
    if(d<boss.wave+p.r){
     if(p.dash>0&&S.fusions.has('eco')&&S.superState==='empty'){
      S.superState='ready';
      announce('Eco inflamatório carregado. Toque em Super ou pressione E.');
     }
     harm(S.step===0?14:19);
    }
   }
   enemy.charge=2.65;
  }
  return;
 }
 if(boss&&d<boss.wave+90) {
  enemy.charge-=dt;
  if(enemy.charge<=0){enemy.windup=BOSS_WINDUP_SECONDS;return;}
 }
 if(d>.01) {
  enemy.x+=(p.x-enemy.x)/d*enemy.speed*dt;
  enemy.y+=(p.y-enemy.y)/d*enemy.speed*dt;
  respiratory.confine(enemy,room());
 }
 if(d<enemy.r+p.r)harm(boss?13:8);
}

function collect(dt) {
 const p=S.p, escortReach=crew.extraReach(), baseReach=65+traitRank('magnet')*27+escortReach;
 const reach=baseReach+(evolucoesToxocara[S.parasite?.companheiro]?.reach??0);
 for(let i=S.orbs.length-1;i>=0;i--) {
  const orb=S.orbs[i],d=distance(orb,p);
  if(d>reach)continue;
  if(d>baseReach&&p.escoltaToxocara)p.escoltaToxocara.farejoAt=S.clock;
  if(d>reach-escortReach&&!orb.auxilio){
   orb.auxilio=true;
   crew.signalEscort();
  }
  if(d<20){S.orbs.splice(i,1);S.xp++;if(!S.parasite)arenaReplication.fragment(S.replication);continue;}
  const move=Math.min(1,(78+(1-d/reach)*185)*dt/d);
  orb.x+=(p.x-orb.x)*move;orb.y+=(p.y-orb.y)*move;
 }
}

function spawnBoss(id) {
 const {x,y,name}=S.chapter.bosses[id];
 S.enemies.push(actor(id,x,y,true));
 S.encounter=id;
 const cue=S.chapter.bosses[id].cue??(id==='lungs'?'Pulmões · desvie do pulso violeta e saia do campo dourado.':
  name+' entrou na arena. Saia do anel quando ele se acender.');
 announce(cue);
}

function levelAfterArena() {
 let threshold=4+S.level*2;
 while(S.xp>=threshold){
  S.xp-=threshold;S.level++;
  threshold=4+S.level*2;
 }
}

function parasiteCard(id) {
 const {kind,description,...choice}=evolucoesToxocara[id];
 const desc=S.parasite.oocisto&&id==='farejo'?'Um companheiro que atrai fragmentos de mais longe.':description;
 return {...choice,id,kind:'parasite',kicker:kind,desc,rarity:'common'};
}

function cartaToxo(id) {
 return {...traitCard(id),...TOXO_TRAITS[id]};
}

function mostrarEncaixesToxo() {
 const cards=['dash','shell','laser'].filter(id=>canEquip(id)&&
  (id==='dash'?traitRank(id)===1:!traitRank(id))).map(cartaToxo);
 if(!cards.length){resumeAfterChallenge();return;}
 showDraft(cards,'Escolha um traço para a sua forma',room().name+' · encaixe opcional',
  'Compare o resultado ou siga com as peças atuais. Cada traço usa a sua vaga.',null,
  card=>sortearPergunta(perguntasToxo[card.id==='laser'?'tecidos':room().banco],S.history),
  {kind:'encaixe-toxo',skip:'Manter a combinação atual'});
}

function showToxoDevelopments(area) {
 const cards=[...OPTIONAL,'pulsoDourado'].filter(canEquip).map(cartaToxo);
 for(const id of Object.keys(evolucoesToxocara)){
  const card=parasiteCard(id);
  if(!S.parasite[card.slot])cards.push(card);
 }
 const nextForm=proximaFormaOocisto(S.parasite.morfologia);
 if(nextForm)cards.push(nextForm);
 showDraft(sortearDesenvolvimentosToxo(cards),'Escolha um desenvolvimento',area.name+' · arena concluída',
  'Escolha uma das ofertas do sorteio e acerte a pergunta para equipá-la.',null,
  card=>sortearPergunta(card.questions??perguntasToxo[card.id==='pulsoDourado'?'tecidos':area.banco],S.history),
  {depoisDaPergunta:mostrarEncaixesToxo});
}

const hepaticTraits={hbs:'surface',hbc:'core',hbe:'precore'};

function hepaticDialogue(title,line,onContinue,label='Travessia do Estige'){
 S.round={kind:'dialogue',returnTo:()=>{
  S.round=null;
  onContinue();
 }};
 setupChoice(title,label,line);
 $('contBtn').hidden=false;
 $('contBtn').focus({preventScroll:true});
}

function hepaticDevelopments(){
 const cards=Object.keys(hepaticTraits).filter(canEquip).map(traitCard);
 showDraft(cards,'Escolha uma evolução',room().name+' · rotas do HBV',
  'Escolha superfície, capsídeo ou secreção. A pergunta liga o poder da arena à proteína que o inspirou.',
  null,card=>hepaticGuide.genes[hepaticTraits[card.id]],{
   choose:card=>openQuiz(hepaticGuide.genes[hepaticTraits[card.id]],'development',correct=>{
    if(correct){equip(card.id);hepaticX();}
    else hepaticDevelopments();
   },'Acerte para equipar '+card.name+'.'),
   skip:'Seguir com o equipamento atual'
  });
}

function hepaticX(){
 const card=traitCard('hbx');
 showChallenge(card,'Desafio do gene X','O quarto acerto direto pode romper a armadura da defesa marcada.',
  resumeAfterChallenge,{question:hepaticGuide.genes.x,unlock:()=>equip('hbx')});
}

function hepaticEncounter(){
 const state=S.hepatic, area=room();
 if(!state?.ally||distance(S.p,state.ally)>52)return false;
 if(!S.step&&!state.met){
  state.met=true;
  hepaticDialogue(area.ally.label,area.ally.line,resumeAfterChallenge);
  return true;
 }
 if(!area.reveal||state.revealed)return false;
 openQuiz(hepaticGuide.reveal,'story',correct=>{
  if(!correct){
   hepaticDialogue('Leia o arquivo novamente','Compare o antígeno de superfície com o anticorpo da fase aguda.',resumeAfterChallenge);
   return;
  }
  state.revealed=true;
  hepaticDialogue(area.reveal.speaker,area.reveal.line,hepaticDevelopments,'Identidade revelada');
 },'Identifique o viajante pelo registro do fígado.');
 return true;
}

function updateHepaticAlly(dt){
 const state=S.hepatic;
 if(!state?.ally||!state.met||(!state.revealed&&S.step>0))return;
 const ally=state.ally,p=S.p,d=distance(ally,p);
 const {x,y}=ally;
 if(d>49){
  const travel=Math.min(d-49,88*dt)/d;
  ally.x+=(p.x-ally.x)*travel;
  ally.y+=(p.y-ally.y)*travel;
 }
 atualizarLocomocao(ally.locomocao,ally.x-x,ally.y-y,dt,{
  comprimento:arenaArt.auxiliares.hbv.passada,velocidade:88,reduzido:reduce
 });
 if(!state.revealed||S.roomCleared||S.clock-state.allyShotAt<1.7)return;
 const enemy=attackTargets(ally,140)[0];
 if(!enemy)return;
 state.allyShotAt=S.clock;
 addEffect({type:'assist',x:ally.x,y:ally.y-4,x2:enemy.x,y2:enemy.y,color:'#ffd98c',life:.23});
 hit(enemy,8);
}

const passageName=()=>S.chapter.passage??(S.parasite?'Passagem':'Corrente de ar');

function arenaReward() {
 const area=room(), reward=area.reward;
 S.roomCleared=true;
 S.regions=S.step+1;
 saveCourseProgress();
 S.enemies.length=0;S.effects.length=0;S.projectiles.length=0;
 S.mucus=-1;S.p.dash=0;S.pressure=null;
 S.impact=Math.min(96,S.impact+12);
 S.p.hp=Math.min(S.p.max,S.p.hp+14);
 if(reward)equip(reward);
 levelAfterArena();
 if(S.hepatic){
  const pool=S.step?Object.values(hepaticGuide.profiles):[hepaticGuide.entry];
  openQuiz(atlasQuiz.nextQuestion(pool,S.history),'cycle',correct=>{
   if(correct)S.p.hp=Math.min(S.p.max,S.p.hp+12);
   resumeAfterChallenge();
  },'Acerte para recuperar 12 pontos de integridade.');
  return;
 }
 if(S.parasite){
  const question=S.parasite.oocisto?sortearPergunta(perguntasToxo[area.banco],S.history):area.question;
  openQuiz(question,'cycle',correct=>{
   if(correct)S.p.hp=Math.min(S.p.max,S.p.hp+12);
   if(S.parasite.oocisto&&area.exit)showToxoDevelopments(area);
   else if(area.choices){
    showDraft(area.choices.map(parasiteCard),'Escolha uma evolução',area.name+' · arena concluída',
     'A escolha acompanha o personagem nas próximas arenas.');
   }else{
    S.round=null;
    continueRun();
   }
  },'Acerte para recuperar 12 pontos de integridade.');
  return;
 }
 const available=[...OPTIONAL,...['ha','na'].filter(traitRank)];
 const featured=reward==='na'?['na',...(traitRank('shell')?['dash']:[])]:[];
 const cards=reward==='ha'?['shell','core','reserve'].filter(canEquip).map(traitCard):
  encounterCards(available,featured);
 const title=reward?TRAITS[reward].name+' entrou no envoltório':'Escolha uma evolução';
 const note=reward?TRAITS[reward].study:'As habilidades evoluem no próprio espaço.';
 const draft={cards,title,label:area.name+' · arena concluída',note,topic:reward};
 if(S.step===0&&S.chapter.id==='influenza')showLayoutChoices(draft);
 else if(area.unlock)showChallenge(fusionCard(area.unlock),'Desafio da lâmina',
  'Interprete o que aconteceu às células para conquistar Confluência.',()=>resumeDraft(draft));
 else resumeDraft(draft);
}

function leaveArena() {
 const next=S.chapter.stages[S.step+1];
 if(!next)return;
 S.phase='travel';
 S.wind={time:0,x:S.p.x,y:S.p.y};
 $('travelNote').textContent=passageName()+' · '+next.name;
 clearInput();setPanel('travel');syncArena();
}

function enterArena(step) {
 S.step=step;S.roomCleared=false;S.encounter=null;
 S.enemies.length=0;S.orbs.length=0;S.effects.length=0;S.projectiles.length=0;
 S.variation=influenzaCore.roll(S.segmented);
 Object.assign(S.p,{...room().spawn,walk:0,dash:0,dashAt:-1,castAt:-1,shot:null,escoltaToxocara:null});
 S.pressure=null;S.studySeen=false;
 if(S.hepatic){
  S.hepatic.enteredAt=S.clock;
  S.hepatic.ally=room().ally?{...room().ally,locomocao:criarLocomocao()}:null;
 }
 if(S.parasite){
  S.parasite.shield=Boolean(evolucoesToxocara[S.parasite.companheiro]?.shield);
  S.parasite.casts=0;
  if(room().escapePulse&&!S.parasite.oocisto)S.p.hp=Math.min(S.p.max,S.p.hp+15);
 }else arenaReplication.update(S.replication,S.p,S.clock,1,false);
 S.mucus=-1;S.mucusTime=0;S.mucusAnswered=false;
 S.nextPatrol=room().patrols===false?Infinity:4.8;S.nextAttack=S.stats.delay;
 addTargets();makeRoom();
}

function travel(dt) {
 const wind=S.wind;
 wind.time+=dt;S.clock+=dt;
 const {deriva,avanço,completa}=partidaArena(wind.time,reduce,Boolean(S.parasite||S.hepatic));
 S.p.x=wind.x+deriva;
 S.p.y=wind.y+avanço;
 if(!S.parasite)arenaReplication.update(S.replication,S.p,S.clock,dt,false);
 if(!completa)return;
 enterArena(S.step+1);
 S.wind=null;S.arrivedAt=S.clock;S.phase='play';
 setPanel('play');lastHud='';cv.focus({preventScroll:true});
 const cue=room().escapePulse&&!S.parasite?.oocisto?' · Bônus do ciclo canino: até 15 de integridade.':'';
 announce(S.variation?room().name+' · '+S.variation.name+'. '+S.variation.desc+'.':room().name+cue);
}

function checkpoint() {
 const area=room();
 if(S.hepatic&&(!S.hepatic.met||(area.reveal&&!S.hepatic.revealed)))return false;
 if(S.enemies.some(enemy=>enemy.required))return false;
 if(!S.encounter&&distance(area,S.p)>(area.checkpointRadius??62))return false;
 if(area.boss&&!S.encounter){spawnBoss(area.boss);return false;}
 arenaReward();return true;
}

function mucusCheck(dt) {
 const index=respiratory.mucusAt(room(),S.p);
 if(index!==S.mucus) {
  S.mucus=index;S.mucusTime=0;S.mucusAnswered=false;
  if(index>=0)announce(room().surface?.label??'Muco espesso: seu movimento ficou mais lento.');
 }
 if(index<0||S.mucusAnswered||room().surface)return false;
 S.mucusTime+=dt;
 if(S.mucusTime<.36)return false;
 S.mucusAnswered=true;
 openQuiz(atlasQuiz.nextQuestion(S.chapter.mucusQuestions,S.history),'mucus');
 return true;
}

function studyPost() {
 if(treino)return null;
 const area=room();
 if(S.parasite?.oocisto)return area.postoFelino??(!S.slots.ataque?area.postoCrescente:null);
 return area.study?.afterReveal&&!S.hepatic?.revealed?null:area.study;
}

function studyCheckpoint() {
 const post=studyPost();
 if(!post||S.studySeen||distance(post,S.p)>34)return false;
 S.studySeen=true;
 if(post===room().postoCrescente){
  const cards=['crescente','laser'].filter(canEquip).map(cartaToxo);
  showDraft(cards,'Escolha seu ataque',room().name+' · marco do Crescente',
   'A lâmina e a lente ocupam a mesma vaga. Escolha o ataque que deseja levar pela partida.',null,
   card=>sortearPergunta(card.id==='crescente'?perguntasCrescente:perguntasToxo.tecidos,S.history),
   {kind:'arma-toxo',skip:'Seguir sem equipar'});
  return true;
 }
 if(post===room().postoFelino){
  const final=S.parasite.morfologia==='oocisto-ii';
  const card={id:'gato',kind:'gato',gato:final?'final':'base',name:final?'Gato · forma final':'Gato',
   icon:'✦',rarity:'special',kicker:'Avatar da arena',color:'#695d9a',
   desc:'Assume a forma felina até o fim da partida. O dash ganha salto e patada. Os traços equipados acompanham o corpo.'};
  showChallenge(card,'Marca do Gato','Desafio opcional desta prévia. A casca II libera o contorno pontiagudo da forma final.',
   resumeAfterChallenge,{question:sortearPergunta(perguntasToxo.felinos,S.history),unlock:()=>{
    S.parasite.gato=card.gato;
    S.parasite.metamorfose=reduce?null:S.clock;
    S.p.shot=null;lastHud='';
   }});
  return true;
 }
 const pool=post.questions??respiratory.prophylaxis;
 const question=atlasQuiz.nextQuestion(pool,S.history);
 openQuiz(question,'study',correct=>{
  if(correct)arenaReplication.studyReward(S.replication,S.p,S.clock);
  S.round=null;
  continueRun();
  if(correct&&S.phase==='play')announce('Aliado de estudo por '+arenaReplication.studyDuration+' s.');
 },'Acerte para ganhar um aliado temporário.');
 return true;
}

function tickHepaticLab(dt){
 atualizarLancetas(room(),S.clock-S.hepatic.enteredAt,S.p,harm);
 if(S.p.hp<=0)S.p.hp=S.p.max;
 attack(dt);
 for(const enemy of S.enemies)if(enemy.hp<=0&&S.clock>=enemy.retornaEm)enemy.hp=enemy.max;
 S.effects=S.effects.filter(effect=>S.clock-effect.born<effect.life);
}

function update(dt) {
 S.clock+=dt;
 if(S.parasite?.metamorfose!=null){
  if(S.clock-S.parasite.metamorfose<duracaoMetamorfose)return;
  S.parasite.metamorfose=null;
 }
 move(dt);
 if(S.hepatic?.lab){tickHepaticLab(dt);return;}
 if(S.p.saltoGato){
  const {animation,ray}=S.p.saltoGato;
  if(animation.avancar(dt,evento=>{
   if(evento==='patada'&&!S.roomCleared)patada(S.p,ray,S.stats.attack);
  }))S.p.saltoGato=null;
 }
 crew.updateEscort(dt);
 collect(dt);
 if(!S.parasite){
  arenaReplication.update(S.replication,S.p,S.clock,dt,!S.roomCleared);
  if(treino?.confluencia&&!S.replication.allies.length)arenaReplication.studyReward(S.replication,S.p,S.clock);
 }
 if(S.roomCleared){
  if(room().exit&&distance(room().exit,S.p)<45)leaveArena();
  return;
 }
 if(!treino&&(hepaticEncounter()||mucusCheck(dt)||studyCheckpoint()))return;
 if(S.hepatic){
  atualizarLancetas(room(),S.clock-S.hepatic.enteredAt,S.p,harm);
  if(S.p.hp<=0){finish(false);return;}
  updateHepaticAlly(dt);
 }
 if(!S.treino?.corte?.golpe)attack(dt);
 if(!treino)moveDefenses(dt);
 if(S.projectiles.length){
  S.projectiles=S.projectiles.filter(shot=>avancarDisparoOocisto(shot,dt,S.enemies,(enemy,impact)=>{
   hit(enemy,impact.dano);
   addEffect({...impact,type:'oocisto-impact',life:impact.dourado?.3:.22});
  }));
 }
 const regeneration=traitRank('reserve')*.76;
 S.p.hp=Math.min(S.p.max,S.p.hp+dt*regeneration);
 S.effects=S.effects.filter(effect=>S.clock-effect.born<effect.life);
 if(treino){
  if(S.treino.corte){
   const corte=S.treino.corte;
   const formaAnterior=corte.formaRubra?.inicio;
   corte.vida=S.p.hp;
   const evento=atualizarCorteMucosa(corte,S.clock,dt,S.p);
   S.p.hp=corte.vida;
   if(evento==='corte')announce('Ferida aberta. Aproxime-se para receber a cura.');
   if(evento==='fora')announce('O ponto saiu de alcance. A carga foi devolvida.');
   if(corte.formaRubra?.inicio!=null&&formaAnterior===null)
    announce('Sangue suficiente. A carapaça rubra está se formando.');
  }
  atualizarDefesaTreino();
  reporAlvosTreino(S.enemies,S.clock);
  if(treino.eco&&S.superState==='empty'&&S.clock>=S.treino.recargaSuperEm)S.superState='ready';
  return;
 }
 S.enemies=S.enemies.filter(enemy=>enemy.hp>0);
 if(S.p.hp<=0){finish(false);return;}
 checkpoint();
}

function rarityBadge(rarity) {
 const badge=document.createElement('span');
 badge.className='rarity-badge';badge.dataset.rarity=rarity;
 badge.textContent=RARITIES[rarity].label;
 return badge;
}

function mostraMontagem(card) {
 if(!card)return false;
 if(S.parasite?.oocisto||card.kind==='parasite'||card.kind==='fusion'||card.segmented)return true;
 if(S.hepatic)return hepaticLabTraits.includes(card.id);
 return S.chapter.id==='influenza'&&['ha','na','shell','veil','magnet','reserve'].includes(card.id);
}

function buttonCard(card, onChoose, renderForm=false) {
 const button=document.createElement('button');
 button.type='button';button.className='build-card';
 if(card.rarity)button.dataset.rarity=card.rarity;
 button.dataset.choice=card.id;
 button.style.setProperty('--ability-color',card.color);
 const icon=document.createElement('span');
 icon.className='build-icon';icon.setAttribute('aria-hidden','true');icon.textContent=card.icon;
 if(renderForm||mostraMontagem(card)){
  const portrait=document.createElement('canvas');
  portrait.width=portrait.height=96;
  paintPortrait(portrait,appearance(card));
  icon.replaceChildren(portrait);
 }
 const content=document.createElement('span');content.className='build-copy';
 const meta=document.createElement('span');meta.className='build-meta';
 const location=document.createElement('span');location.className='build-kicker';
 location.textContent=card.kicker??(card.kind==='fusion'?'Fusão':SLOT_NAMES[card.slot]+' · nível '+card.level);
 if(card.rarity)meta.append(rarityBadge(card.rarity));
 meta.append(location);
 const title=document.createElement('strong');title.textContent=card.name;
 const body=document.createElement('span');body.className='build-desc';body.textContent=card.desc;
 content.append(meta,title,body);button.append(icon,content);
 button.addEventListener('click',onChoose);
 if(card.kind!=='crest'&&S.phase!=='hepatic-lab'){
  button.addEventListener('focus',()=>previewEvolution(card));
  button.addEventListener('pointerenter',()=>previewEvolution(card));
 }
 return button;
}

function setPanel(phase) {
 stage.dataset.phase=phase;
 const testing=Boolean(S?.hepatic?.lab);
 for(const [id,state] of [['intro','intro'],['lv','level'],['pause','pause'],['end','end'],['hepaticLab','hepatic-lab']])$(id).hidden=phase!==state;
 $('hud').hidden=phase==='intro'||phase==='hepatic-lab';
 $('regionTrack').hidden=testing;
 $('crewHud').hidden=testing;
 $('crewPause').hidden=testing;
 $('hepaticLabExit').hidden=!testing;
 $('compararPulso').hidden=S?.hepatic?.lab?.id!=='hbe';
 $('arenaActions').hidden=phase!=='play';
 $('travelNote').hidden=phase!=='travel'&&phase!=='crest';
 $('touchLegend').hidden=phase!=='play'||!controls.hasTouch();
 $('bossBar').hidden=true;
 $('crewHud').disabled=phase==='level'||phase==='travel'||phase==='crest';
 $('pauseBtn').disabled=phase!=='play'&&phase!=='pause';
 if(phase!=='play')$('toast').classList.remove('show');
}

function showIntro() {
 if(treino){iniciarTreino();return;}
 S=null;lastHud='';clearInput();
 setPanel('intro');syncArena();
 $('arenaNotice').hidden=true;
 renderChapter();
}

function renderCourseStatus(){
 const mode=atlasProgress.status();
 const status={connecting:'Consultando o progresso…',saving:'Salvando com ChatGPT…',account:'Progresso salvo com ChatGPT',
  signin:'Progresso neste navegador',local:'Progresso neste navegador'};
 $('courseStatus').textContent=status[mode];
 $('courseSignIn').hidden=mode!=='signin';
 for(const [id,{button,score}] of courseButtons){
  button.setAttribute('aria-pressed',String(id===selectedChapter.id));
  score.textContent=courseScore(id);
 }
}

function courseScore(id){
 const entry=atlasProgress.read(id),max=courseLimits[id],correct=entry?.correct??0;
 const arenaLabel=max===1?' arena':' arenas';
 return (entry?.cleared===max?'Concluído':(entry?.cleared??0)+'/'+max+arenaLabel)+
   ' · '+correct+(correct===1?' acerto':' acertos');
}

function setupCourses(){
 try{
  const requested=new URLSearchParams(location.search).get('curso');
  const last=Object.hasOwn(chapters,requested)?requested:localStorage.getItem(courseChoiceKey);
  if(Object.hasOwn(chapters,last))selectedChapter=chapters[last];
 }catch{}
 for(const chapter of Object.values(chapters)){
  const button=document.createElement('button');
  button.type='button';button.dataset.course=chapter.id;
  const title=document.createElement('strong');title.textContent=chapter.title;
  const score=document.createElement('span');
  button.append(title,score);
  button.addEventListener('click',()=>{
   selectedChapter=chapter;
   try{localStorage.setItem(courseChoiceKey,chapter.id);}catch{}
   renderChapter();
  });
  $('courseChoices').append(button);
  courseButtons.set(chapter.id,{button,score});
 }
 atlasProgress.init(courseLimits,renderCourseStatus);
}

function renderChapter(){
 const chapter=selectedChapter, influenza=chapter.id==='influenza';
 const parasite=isParasiteChapter(chapter),oocisto=chapter===toxoplasmoseChapter,hepatic=chapter===hepaticChapter;
 const tutorial=chapter===trichurisChapter;
 $('chapterTitle').textContent=chapter.title;
 $('chapterLead').textContent=chapter.lead;
 $('chapterGroup').textContent=chapter.group??(parasite?'Atlas Viral · '+(oocisto?'Toxoplasma gondii':'Toxocara canis'):'Atlas Viral · Fase respiratória');
 $('integrityLabel').textContent=parasite?'Integridade':'Integridade viral';
 $('genomeOption').hidden=parasite||Boolean(chapter.fixedGenome);
 for(const id of ['bodySelect','faceSelect','surfaceSelect','replicationSelect'])$(id).closest('label').hidden=parasite;
 for(const id of ['virusFusions','virusGenome','virusGuide','arenaTerrain'])$(id).hidden=parasite||hepatic;
 $('virusSlots').hidden=parasite;
 $('hepaticHelp').hidden=!hepatic;
 $('hepaticLabBtn').hidden=!hepatic;
 hepaticAtlas.hidden=!hepatic;
 $('parasiteHelp').hidden=chapter!==toxocaraChapter;
 $('eggLooks').hidden=chapter!==toxocaraChapter;
 $('toxoplasmoseHelp').hidden=!oocisto;
 $('toxoplasmoseForms').hidden=!oocisto;
 $('toxoplasmoseFormsLink').hidden=!oocisto;
 $('trichurisHelp').hidden=!tutorial;
 mouthTerrain.hidden=!tutorial;
 $('parasiteTerrain').hidden=!parasite||tutorial;
 $('parasiteTerrain').setAttribute('aria-label',oocisto?
  'Solo sombreado, quintal do felino e passagem intestinal':'Solo sombreado, terra do jardim e passagem intestinal');
 $('routeCaption').textContent=tutorial?'Língua, dentes e passagem para a garganta':
  parasite?'Mapa do percurso zoonótico':hepatic?chapter.canto:'Mapa das vias respiratórias';
 $('influenzaDefenses').hidden=!influenza;
 $('influenzaPathogenesis').hidden=!influenza;
 $('influenzaCoreHelp').hidden=!influenza;
 $('influenzaLink').hidden=!influenza;
 $('vsrHelp').hidden=chapter.id!=='vsr';
 $('crestStudioLink').hidden=!influenza;
 $('startBtn').textContent=tutorial?'Começar tutorial':oocisto?'Jogar com Oocisto':'Começar fase';
 $('practiceBtn').textContent=parasite&&!tutorial?(oocisto?'Treinar diagnóstico':'Revisar · '+chapter.practice[0].topic):'Treinar perguntas';
 stage.setAttribute('aria-label','Arena · '+chapter.short);
 cv.setAttribute('aria-label',tutorial?'Arena da boca no Atlas Viral':'Arena do Atlas Viral, com '+chapter.stages.length+' regiões');
 $('campaignRoute').replaceChildren();
 $('regionTrack').replaceChildren();
 for(const area of chapter.stages){
  const entry=document.createElement('li'),name=document.createElement('b'),detail=document.createElement('span');
  name.textContent=area.name;detail.textContent=area.caption??area.task;
  entry.append(name,detail);$('campaignRoute').append(entry);
  const region=document.createElement('li');region.textContent=area.name;$('regionTrack').append(region);
 }
 if(!parasite&&!hepatic){$('guideTopic').value=chapter.topic;renderGuideQuestions();}
 renderCourseStatus();
 updateKit();
 renderIntroduction();
}

function renderIntroduction() {
 const relevant=Object.entries(FUSIONS).filter(([,fusion])=>fusion.chapter===selectedChapter.id);
 const found=crew.fusionsFound();
 $('fusionCount').textContent='Poderes especiais descobertos '+relevant.filter(([id])=>found.includes(id)).length+'/'+relevant.length;
 const list=$('fusionRecipes');
 list.replaceChildren();
 for(const [id,fusion] of relevant){
  const row=document.createElement('li');
  const recipe=fusion.recipe??Object.entries(fusion.needs).map(([key,rank])=>TRAITS[key].name+(rank>1?' nível '+rank:'')).join(' + ');
  row.textContent=found.includes(id)?fusion.name+' · '+recipe:recipe;
  list.append(row);
 }
}

function setupGuide() {
 const select=$('guideTopic');
 const topics=[...new Set(guiaRespiratoria.map(item=>item.topic))];
 for(const topic of ['Todos os temas',...topics]){
  const option=document.createElement('option');
  option.value=topic;option.textContent=topic;select.append(option);
 }
 select.addEventListener('change',renderGuideQuestions);
}

function renderGuideQuestions(){
 const select=$('guideTopic'),list=$('guideQuestions');
 list.replaceChildren();
 for(const entry of guiaRespiratoria){
  if(select.value!=='Todos os temas'&&entry.topic!==select.value)continue;
  const row=document.createElement('li');
  row.value=entry.number;
  const level=document.createElement('strong');level.textContent=entry.level;
  const text=document.createElement('p');text.lang='es';text.textContent=entry.prompt;
  row.append(level,text);list.append(row);
 }
}

function startRun() {
 S=createState();lastHud='';clearInput();
 if(S.chapter.entryQuestions){openEntryQuiz();return;}
 playFirstArena();
}

function openEntryQuiz() {
 const question=atlasQuiz.nextQuestion(S.chapter.entryQuestions,S.history);
 openQuiz(question,'entry',correct=>{
  if(correct)playFirstArena();
  else openEntryQuiz();
 },'Acerte para iniciar com o ovo embrionado de Trichuris.');
}

function playFirstArena() {
 S.round=null;S.phase='play';enterArena(0);
 setPanel('play');syncArena();
 if(S)cv.focus({preventScroll:true});
}

const hepaticLabTraits=[...Object.keys(hepaticTraits),'hbx'];

function showHepaticLab(){
 S=createState();lastHud='';clearInput();
 S.phase='hepatic-lab';
 const list=$('hepaticLabCards');
 list.replaceChildren(...hepaticLabTraits.map(id=>buttonCard(traitCard(id),()=>startHepaticLab(id),true)));
 setPanel(S.phase);syncArena();
 list.firstElementChild?.focus({preventScroll:true});
}

function startHepaticLab(id){
 S=createState();lastHud='';clearInput();
 S.hepatic.lab={id,hitCount:0,damage:0,received:0};
 equip(id);enterArena(0);
 setPanel('play');syncArena();
 cv.focus({preventScroll:true});
}

function pedirGolpeTreino() {
 if(S?.phase!=='play'||S.treino.golpe)return;
 const {x,y}=S.p;
 S.treino.golpe={x,y,r:58,impacto:S.clock+.8,restauro:S.clock+3,atingiu:false};
 $('btnGolpeTreino').disabled=true;
 cv.focus({preventScroll:true});
}

function atualizarDefesaTreino() {
 const golpe=S.treino.golpe;
 if(!golpe)return;
 if(!golpe.atingiu&&S.clock>=golpe.impacto){
  golpe.atingiu=true;
  addEffect({type:'pulse',x:golpe.x,y:golpe.y,r:golpe.r,color:'#ffb69d',life:.32});
  const antes=S.p.hp,protegido=S.parasite?.shield,escudoAntes=S.treino.corte?.escudo??0;
  if(distance(S.p,golpe)<golpe.r+S.p.r)harm(20);
  if(S.p.hp<antes){
   const dano=(antes-S.p.hp).toLocaleString('pt-BR',{maximumFractionDigits:1});
   announce('Impacto recebido · '+dano+' de dano.');
  }else if(escudoAntes>(S.treino.corte?.escudo??0))announce('O escudo absorveu o impacto.');
  else if(!protegido||S.parasite.shield)announce('Impacto evitado.');
 }
 if(S.clock>=golpe.restauro){
  if(!S.treino.corte)S.p.hp=S.p.max;
  if(S.parasite?.companheiro==='broto')S.parasite.shield=true;
  S.treino.golpe=null;$('btnGolpeTreino').disabled=false;
 }
}

function iniciarTreino() {
 selectedChapter=chapters[treino.capitulo];
 S=createState();clearInput();lastHud='';
 S.treino={acertos:0,dano:0,alvos:0,golpe:null,recargaSuperEm:0};
 $('btnGolpeTreino').disabled=false;
 S.control=treino.mira;
 S.step=treino.fase??0;
 Object.assign(S.p,{x:0,y:380,fx:1,fy:0});
 S.nextAttack=0;
 if(treino.corte){
  if(treino.corte.capsula)S.p.hp=Math.round(S.p.max*(treino.corte.protege ? .88 : .64));
  S.treino.corte=criarCorteMucosa({...treino.corte,vida:S.p.hp,vidaMax:S.p.max});
 }
 if(S.parasite){
  Object.assign(S.parasite,{ovo:treino.ovo??'b',gato:treino.gato??null,
   morfologia:treino.forma??null,adaptacao:treino.adaptacao??null,companheiro:treino.companheiro??null,
   shield:Boolean(evolucoesToxocara[treino.companheiro]?.shield)});
  if(treino.arma==='laser'||treino.arma==='crescente')equip(treino.arma);
  if(treino.asas)equip('dash');
  if(treino.manto)equip('shell');
  if(treino.pulso)equip('pulsoDourado');
  const hp=evolucoesToxocara[treino.adaptacao]?.hp??0;
  S.p.max+=hp;S.p.hp+=hp;
 }else{
  S.crista=treino.crista??'base';
  if(treino.ha)equip('ha');
  if(treino.na)equip('na');
  if(treino.ressonancia)S.fusions.add('resonancia');
  if(treino.eco){equip('shell');equip('dash');S.fusions.add('eco');S.superState='ready';}
  if(treino.confluencia){
   S.fusions.add('confluencia');
   arenaReplication.studyReward(S.replication,S.p,S.clock);
  }
 }
 S.enemies=criarAlvosTreino(actor);
 stage.setAttribute('aria-label','Arena de teste · '+treino.nome);
 cv.setAttribute('aria-label','Controlar '+treino.nome+' na arena de teste');
 makeRoom();setPanel('play');syncArena();
 if(S)cv.focus({preventScroll:true});
}

function setupChoice(title,label,note) {
 S.p.shot=null;
 S.phase='level';clearInput();setPanel('level');syncArena();
 $('lv').dataset.kind=S.round.kind;
 $('qText').textContent=title;$('lvTag').textContent=label;
 $('draftHint').hidden=!note;$('draftHint').textContent=note;
 $('opts').replaceChildren();
 $('ups').replaceChildren();$('ups').classList.remove('toxo-offers');$('ups').hidden=true;
 $('contBtn').textContent='Continuar';$('contBtn').classList.remove('ghost');
 $('leavePractice').hidden=true;
 $('equipPreview').hidden=true;
 $('fb').hidden=true;$('contBtn').hidden=true;$('reviewBtn').hidden=true;$('evolutionPreview').hidden=true;
}

function equipDraftCard(card) {
 if(card.kind==='trait'){
  if(!equip(card.id))return false;
  if(S.parasite?.oocisto){
   S.parasite.encaixe={id:card.id,at:S.clock};
   if(card.id==='crescente')S.parasite.crescenteAt=S.clock;
  }
  return true;
 }
 if(card.kind==='parasite-form'){
  const previous=formasOocisto[S.parasite.morfologia]?.level??0;
  S.parasite.mudanca={de:previous,at:S.clock};
  S.parasite.morfologia=card.id;
  return true;
 }
 if(card.kind==='parasite'){
  S.parasite[card.slot]=card.id;
  if(card.hp){S.p.max+=card.hp;S.p.hp+=card.hp;}
  return true;
 }
 return equipFusion(card.id);
}

function showDraft(cards,title,label,note,topic=null,questionFor=null,{kind='draft',choose,skip,depoisDaPergunta=resumeAfterChallenge}={}) {
 const draft={kind,cards,title,label,note,topic};
 S.round=draft;
 setupChoice(title,label,note);
 $('reviewBtn').hidden=!topic;
 $('evolutionPreview').hidden=false;
 if(kind!=='crest')previewEvolution();
 if(skip){
  draft.returnTo=()=>{S.round=null;continueRun();};
  const button=$('contBtn');
  button.textContent=skip;button.hidden=false;button.classList.add('ghost');
 }
 if(!cards.length){$('contBtn').hidden=false;$('contBtn').focus();return;}
 const panel=$('ups');panel.hidden=false;
 if(questionFor)panel.classList.add('toxo-offers');
 for(const card of cards){
  const button=buttonCard(card,()=>{
   if(S?.phase!=='level'||S.round!==draft)return;
   if(choose)choose(card);
   else if(questionFor){
    openQuiz(questionFor(card),'development',correct=>{
     if(correct)equipDraftCard(card);
     depoisDaPergunta();
    },'Acerte para equipar '+card.name+'.');
    $('evolutionPreview').hidden=false;
    previewEvolution(card);
   }else if(equipDraftCard(card))continueRun();
  },Boolean(questionFor));
  panel.append(button);
 }
 panel.firstElementChild?.focus({preventScroll:true});
}

function showCrestOffer() {
 S.cristaOferecida=S.step;
 const cards=opcoesCrista(S.crista).map(card=>({...card,kind:'crest',kicker:'Formas · Aparência'}));
 if(!cards.length){continueRun();return;}
 showDraft(cards,'Escolha a forma da Influenza',room().name+' · arena concluída',
  'Compare as formas da Estilete. A troca é visual.',null,null,{
   kind:'crest',choose:selectCrest,skip:'Manter a forma atual'
  });
 selectCrest(cards[0]);
}

function selectCrest(card) {
 S.round.selected=card;
 previewEvolution(card);
 for(const button of $('ups').children){
  button.setAttribute('aria-pressed',String(button.dataset.choice===card.id));
 }
 $('equipPreview').hidden=false;
}

function equipCrest() {
 if(S?.phase!=='level'||S.round?.kind!=='crest')return;
 const card=S.round.selected;
 S.round=null;
 if(reduce){
  S.crista=card.id;
  continueRun();
  return;
 }
 const pose=poseDeDeslocamento(influenzaRig,S.p.locomocao);
 S.trocaCrista={id:card.id,animation:criarTrocaCrista(influenzaRig.modelo,pose)};
 S.phase='crest';clearInput();
 $('travelNote').textContent='Equipando '+card.name;
 setPanel('crest');syncArena();
}

function advanceCrest(dt) {
 const {id,animation}=S.trocaCrista;
 if(!animation.avancar(dt,event=>{
  if(event==='encaixe-crista')S.crista=id;
 }))return;
 S.trocaCrista=null;
 S.phase='level';
 continueRun();
}

function resumeDraft(draft) {
 showDraft(draft.cards,draft.title,draft.label,draft.note,draft.topic);
}

function coreCard(id,item,segmented,kicker,desc,rarity='rare') {
 return {id,name:item.name,color:item.color,icon:item.icon??String(segmented.segments),
  segmented,kicker,desc,rarity,question:item.question};
}

function coreStatsText(segmented) {
 const {patrolRange,chance,bonusShare,attackOffset}=influenzaCore.stats(segmented);
 const damage=attackOffset?' · '+String(attackOffset).replace('-','−')+' no dano do disparo':'';
 return 'Detectabilidade '+patrolRange+' · Variabilidade '+chance+'% · '+bonusShare+'% das formas são bônus'+damage;
}

function showCoreChoices({title,note,cards,skip,hint},draft,onUnlock) {
 const round={kind:'core-choice',returnTo:()=>resumeDraft(draft)};
 S.round=round;
 setupChoice(title,'Área do núcleo · Orofaringe',note);
 $('evolutionPreview').hidden=false;
 previewEvolution(cards[0]);
 const panel=$('ups');panel.hidden=false;
 for(const card of cards){
  const button=buttonCard(card,()=>{
   if(S?.phase!=='level'||S.round!==round)return;
   openQuiz(card.question,'core',correct=>{
    if(!correct){resumeDraft(draft);return;}
    S.segmented=card.segmented;
    onUnlock(draft);
   },hint);
  });
  panel.append(button);
 }
 const skipButton=$('contBtn');
 skipButton.textContent=skip;skipButton.hidden=false;skipButton.classList.add('ghost');
 panel.firstElementChild.focus({preventScroll:true});
}

function showLayoutChoices(draft) {
 const cards=[8,7].map(segments=>{
  const segmented={segments};
  return coreCard('segments-'+segments,influenzaCore.layouts[segments],segmented,'Morfologia interna',coreStatsText(segmented));
 });
 showCoreChoices({title:'Escolha seu núcleo',note:'Detectabilidade é o alcance de visão das patrulhas. Variabilidade é a chance de sortear uma forma temporária ao entrar em outra arena.',
  cards,skip:'Seguir sem núcleo segmentado',hint:'Acerte para equipar esta morfologia interna.'},draft,showProfileChoices);
}

function showProfileChoices(draft) {
 const layout=influenzaCore.layouts[S.segmented.segments];
 const cards=layout.profiles.map(profile=>{
  const segmented={...S.segmented,profile};
  return coreCard(profile,influenzaCore.profiles[profile],segmented,layout.name,coreStatsText(segmented));
 });
 showCoreChoices({title:'Escolha um perfil de influenza',note:'Seu núcleo de '+layout.name+' está equipado. Uma pergunta bônus libera o perfil escolhido e o acesso ao poder exclusivo.',
  cards,skip:'Manter só os segmentos',hint:'Se errar, você segue com os segmentos que equipou.'},draft,showSignatureChoices);
}

function showSignatureChoices(draft) {
 const profile=influenzaCore.profiles[S.segmented.profile];
 const cards=profile.signatures.map(signature=>{
  const power=influenzaCore.signatures[signature];
  return coreCard(signature,power,{...S.segmented,signature},'Poder exclusivo',power.desc,'special');
 });
 showCoreChoices({title:'Escolha um poder exclusivo',note:'Cada partida tem um espaço para um poder de núcleo. O efeito é passivo e aparece na descrição de cada opção.',
  cards,skip:'Manter o perfil sem poder',hint:'Se errar, você segue com seu perfil de núcleo.'},draft,resumeDraft);
}

function resumeAfterChallenge() {
 S.round=null;
 continueRun();
}

function showPathogenesis() {
 S.pathogenesisOffered=true;
 showChallenge(fusionCard('eco'),'Patogenia respiratória',
  'Membrana firme e Impulso nível 2 abriram um desafio de patogenia.',resumeAfterChallenge);
}

function showChallenge(card,title,note,onContinue,{
 question=S.chapter.review[card.quiz],unlock=()=>equipFusion(card.id)
}={}) {
 const round={kind:'pathogenesis',returnTo:onContinue};
 S.round=round;
 const label=card.rarity==='special'?'recompensa Especial':card.kicker;
 setupChoice(title,room().name+' · '+label,note);
 $('evolutionPreview').hidden=false;
 previewEvolution(card);
 const choice=buttonCard(card,()=>{
  if(S?.phase!=='level'||S.round!==round)return;
  openQuiz(question,'pathogenesis',correct=>{
   if(correct)unlock();
   onContinue();
  },'Acerte para equipar esta evolução.');
 });
 $('ups').append(choice);$('ups').hidden=false;
 $('contBtn').textContent='Seguir com a combinação atual';
 $('contBtn').hidden=false;$('contBtn').classList.add('ghost');
 choice.focus({preventScroll:true});
}

function openQuiz(question,mode,returnTo=null,hint='') {
 const round={kind:'quiz',mode,question,returnTo,answered:false};
 S.round=round;
 const note=mode==='mucus'?'Uma resposta certa protege sua integridade. Um erro custa 26 pontos.':hint;
 const source=question.pagina?' · Study.Orimed, p. '+question.pagina:
  question.guide?' · Taller 14, questão '+question.guide:'';
 setupChoice(question.q,question.level+' · '+question.topic+source,note);
 if(mode==='practice'||mode==='entry'){
  $('hud').hidden=true;
  $('leavePractice').hidden=false;
 }
 const options=$('opts');
 if(question.fields){
  const form=atlasQuiz.writtenForm(question,marks=>answerQuiz(round,marks.every(Boolean),marks));
  options.append(form);
  form.querySelector('input').focus({preventScroll:true});
  return;
 }
 const buttons=question.answers.map((answer,index)=>{
  const option=document.createElement('button');
  option.type='button';option.className='opt';option.textContent=answer;
  option.addEventListener('click',()=>{
   if(S?.round!==round||round.answered)return;
   for(const button of buttons)button.disabled=true;
   buttons[0].classList.add('ok');
   if(index!==0)option.classList.add('no');
   answerQuiz(round,index===0);
  });
  return option;
 });
 options.append(...atlasQuiz.shuffled(buttons));
 options.firstElementChild.focus({preventScroll:true});
}

function answerQuiz(round,correct,marks) {
 if(S?.phase!=='level'||S.round!==round||round.answered)return;
 const {question,mode}=round;
 round.answered=true;round.correct=correct;
 S.history.push({question:question.q,correct});
 if(mode!=='practice')saveCourseProgress();
 if(mode==='mucus') {
  if(correct)crew.rewardAnswer();
  else S.p.hp=Math.max(0,S.p.hp-26);
 }
 const feedback=$('fb');
 feedback.className='fb '+(correct?'good':'bad');
 const headline=document.createElement('p');
 headline.className='fbh';
 headline.textContent=mode==='mucus'?(correct?'Integridade preservada':'Você perdeu 26 pontos de integridade'):
  (correct?'Resposta certa':'Confira a resposta');
 if(marks?.length>1)headline.append(' · '+marks.filter(Boolean).length+' de '+marks.length+' campos corretos');
 feedback.replaceChildren(headline);
 if(question.fields&&!correct){
  const key=document.createElement('p');
  key.textContent=atlasQuiz.solution(question);
  feedback.append(key);
 }
 const explanation=document.createElement('p');explanation.textContent=question.note;
 feedback.append(explanation);feedback.hidden=false;
 const next=$('contBtn');
 if(mode==='practice'){
  const remaining=S.practiceDeck.length;
  next.textContent='Próxima pergunta';
  next.hidden=!remaining;
  if(!remaining){
   const score=document.createElement('p');
   score.textContent='Treino concluído · '+S.history.filter(answer=>answer.correct).length+' de '+S.history.length+' acertos';
   feedback.append(score);
  }
 }else{
  if(mode==='entry')next.textContent=correct?'Entrar como ovo':'Outra pergunta';
  next.hidden=false;
 }
 (next.hidden?$('leavePractice'):next).focus({preventScroll:true});
 hud();
}

function reviewTrait() {
 const draft=S?.round;
 if(draft?.kind==='draft'&&draft.topic)openQuiz(S.chapter.review[draft.topic],'review',draft);
}

function nextPractice() {
 const deck=S.practiceDeck;
 const number=S.chapter.practice.length-deck.length+1;
 openQuiz(deck.pop(),'practice',null,'Treino · '+number+' de '+S.chapter.practice.length);
}

function practice() {
 S=createState();lastHud='';
 S.practiceDeck=atlasQuiz.shuffled(S.chapter.practice);
 nextPractice();
}

function leavePractice() {
 const mode=S?.round?.mode;
 if(mode!=='practice'&&mode!=='entry')return;
 showIntro();
 $(mode==='entry'?'startBtn':'practiceBtn').focus({preventScroll:true});
}

function saveCourseProgress(){
 atlasProgress.record(S.chapter.id,S.regions,S.history.filter(answer=>answer.correct).length);
}

function continueRun() {
 if(S?.phase!=='level')return;
 const round=S.round;
 if(round?.kind==='quiz'&&!round.answered)return;
 if(round?.mode==='practice'){
  if(S.practiceDeck.length)nextPractice();
  return;
 }
 const destination=round?.returnTo;
 if(typeof destination==='function'){destination(round.correct);return;}
 if(destination?.kind==='draft'){
  resumeDraft(destination);
  return;
 }
 if(round?.kind==='draft'&&S.step>0&&room().exit&&!S.pathogenesisOffered&&canFuse('eco')){
  showPathogenesis();
  return;
 }
 S.round=null;
 if(S.p.hp<=0){finish(false);return;}
 if(S.roomCleared&&!room().exit){finish(true);return;}
 if(S.chapter.id==='influenza'&&influenzaRig&&S.roomCleared&&S.cristaOferecida!==S.step){
  showCrestOffer();
  return;
 }
 S.phase='play';clearInput();setPanel('play');syncArena();cv.focus({preventScroll:true});
 if(S.roomCleared)announce('Rota aberta · '+passageName()+'.');
}

function parasiteFormName() {
 if(S.parasite.gato)return S.parasite.gato==='final'?'Gato · forma final':'Gato';
 return S.parasite.oocisto?(formasOocisto[S.parasite.morfologia]?.name??'Corpo-base'):room().form;
}

function describeBuild(list) {
 list.replaceChildren();
 if(S.parasite){
  const skills=['adaptacao','companheiro'].map(slot=>evolucoesToxocara[S.parasite[slot]]?.name);
  const equipped=Object.values(S.slots).map(({id,rank})=>
   (S.parasite.oocisto&&(id!=='dash'||rank>1)?TOXO_TRAITS[id]?.name??TRAITS[id].name:TRAITS[id].name)+(rank>1||id==='dash'?' '+rank:''));
  const notes=[parasiteFormName(),...equipped,...skills].filter(Boolean);
  for(const note of notes){
   const item=document.createElement('li');item.textContent=note;list.append(item);
  }
  return;
 }
 for(const [key,label] of SLOTS) {
  const item=document.createElement('li');item.className='none';
  const held=S.slots[key];
  item.textContent=label+' · '+(held?TRAITS[held.id].name+' '+held.rank:'Livre');
  if(held)item.append(' ',rarityBadge(traitRarity(TRAITS[held.id],held.rank)));
  list.append(item);
 }
 const replication=document.createElement('li');replication.className='none';
 replication.textContent='Replicação · '+S.replication.profile.name;
 list.append(replication);
 if(S.chapter.id==='influenza'){
  const crista=document.createElement('li');crista.className='none';
  crista.textContent='Forma · '+cristasInfluenza[S.crista].name;
  list.append(crista);
 }
 for(const id of S.fusions){
  const item=document.createElement('li');item.className='none';
  item.append((FUSIONS[id].kicker?FUSIONS[id].kicker+' · ':'')+FUSIONS[id].name+' ',rarityBadge('special'));list.append(item);
 }
 if(S.segmented){
  const {segments,profile,signature}=S.segmented;
  const core=document.createElement('li');core.className='none';
  core.textContent='Morfologia interna · '+influenzaCore.layouts[segments].name+(profile?' · '+influenzaCore.profiles[profile].name:'');
  const stats=document.createElement('li');stats.className='none';stats.textContent=coreStatsText(S.segmented);
  list.append(core,stats);
  if(signature){
   const power=document.createElement('li');power.className='none';
   power.append('Poder exclusivo · '+influenzaCore.signatures[signature].name+' ',rarityBadge('special'));list.append(power);
  }
  if(S.variation){
   const variation=document.createElement('li');variation.className='none';
   variation.textContent=S.variation.name+' · '+S.variation.desc;list.append(variation);
  }
 }
}

function pauseGame() {
 if(S?.phase!=='play')return;
 S.phase='pause';clearInput();setPanel('pause');syncArena();
 $('pauseControl').value=S.control;
 describeBuild($('ctr'));$('resumeBtn').focus({preventScroll:true});
}

function resume() {
 if(S?.phase!=='pause')return;
 S.phase='play';clearInput();setPanel('play');syncArena();
 cv.focus({preventScroll:true});
}

function finish(won) {
 S.phase='end';clearInput();
 if(won){
  S.impact=100;S.regions=S.chapter.stages.length;
  const coins=S.chapter.winCoins??25;
  if(coins)crew.rewardCoins(coins);
  saveCourseProgress();
 }
 setPanel('end');syncArena();
 const oocisto=S.parasite?.oocisto;
 $('endH').textContent=won?(oocisto?(S.parasite.gato?'Gato · caminho concluído':'Oocisto · caminho concluído'):S.chapter.short+' · capítulo concluído'):
  S.parasite?'A rota foi interrompida':S.hepatic?S.chapter.loss:'A defesa respiratória conteve o vírus';
 $('endP').textContent=won?S.chapter.win:
  S.hepatic?'Use o dash para sair dos anéis de defesa e do líquido que as lancetas deixam no chão.':
  'Tente outra combinação e use o dash para sair dos anéis de defesa.';
 $('sInf').textContent=S.cells;$('sBoss').textContent=S.regions+'/'+S.chapter.stages.length;
 $('sInf').parentElement.hidden=S.chapter===trichurisChapter;
 $('sDefensesLabel').textContent=S.parasite?'defesas superadas':'células enfrentadas';
 $('sResultLabel').textContent=S.parasite?'respostas certas':'mal-estar no jogo';
 $('sF').textContent=S.parasite?S.history.filter(answer=>answer.correct).length:S.impact+'%';
 describeBuild($('loadoutEnd'));
 $('codex').replaceChildren();
 for(const result of S.history) {
  const row=document.createElement('li');row.className=result.correct?'':'x';
  row.textContent=result.question;$('codex').append(row);
 }
 $('runQuizLog').hidden=!S.history.length;
 $('againBtn').focus({preventScroll:true});
}

function hud() {
 const p=S.p,area=room(),boss=currentBoss();
 const corte=S.treino?.corte;
 const rubra=corte?.formaRubra;
 const rubraPronta=formaRubraPronta(corte,S.clock);
 const cargaRubra=rubra?Math.floor(rubra.carga+.001):0;
 const {profile,charge,allies}=S.replication;
 const underPressure=Boolean(pressureAtPlayer());
 const hp=Math.ceil(p.hp),dashSeconds=Math.ceil(p.cooldown);
 const key=[hp,p.max,S.step,S.level,S.xp,S.impact,S.mucus,boss?.type,boss?.hp,dashSeconds,
  S.roomCleared,S.phase,S.control,controls.hasTouch(),S.segmented?.segments,S.segmented?.profile,S.segmented?.signature,
  S.fusions.has('eco'),S.superState,charge,allies.length,underPressure,S.studySeen,
  S.hepatic?.met,S.hepatic?.revealed,S.parasite?.shield,S.parasite?.morfologia,S.parasite?.gato].join('|');
 const lab=S.hepatic?.lab;
 const chaveCorte=corte?[corte.cortesRestantes,Boolean(corte.golpe),corte.feridas.length,
  Boolean(corte.alimentando),Math.ceil(corte.escudo),cargaRubra,rubraPronta].join('|'):'';
 const hudKey=treino?key+'|'+S.treino.acertos+'|'+chaveCorte:lab?key+'|'+lab.hitCount+'|'+lab.received:key;
 if(hudKey===lastHud)return;
 lastHud=hudKey;
 $('regionNow').textContent=area.name;$('hpt').textContent=hp+'/'+p.max;
 $('hpb').style.width=100*p.hp/p.max+'%';
 $('lvt').textContent='Nível '+S.level;$('fbt').textContent=S.parasite?parasiteFormName():'Mal-estar '+S.impact+'%';
 $('xpb').style.width=Math.min(100,100*S.xp/(4+S.level*2))+'%';
 const guide=$('arenaTissue');
 const exitGuide=area.exit?'Arena concluída · '+passageName()+'.':
  'Arena final concluída.';
 guide.textContent=S.roomCleared?exitGuide:
  S.hepatic&&!S.hepatic.met?'Aproxime-se do viajante ferido.':
  S.hepatic&&area.reveal&&!S.hepatic.revealed?area.reveal.objective:
  boss?'Defesa ativa · '+S.chapter.bosses[boss.type].name:
  S.hepatic&&S.step===0?'Abra caminho até o arquivo sinusoidal.':area.task;
 for(const [index,el] of [...$('regionTrack').children].entries()){
  if(index===S.step)el.setAttribute('aria-current','step');
  else el.removeAttribute('aria-current');
  el.classList.toggle('done',index<S.regions);
 }
 $('mucusStatus').hidden=S.mucus<0||S.roomCleared;
 $('mucusStatus').textContent=area.surface?.label??'Muco · movimento mais lento';
 $('pressureStatus').hidden=!underPressure;
 const companion=evolucoesToxocara[S.parasite?.companheiro];
 $('echoStatus').hidden=Boolean(S.parasite&&!companion);
 $('echoStatus').textContent=companion?companion.name+(S.parasite.shield?' · proteção pronta':''):
  'Ecos '+allies.length+'/'+profile.capacity+' · '+charge+'/'+arenaReplication.cost+' fragmentos';
 const post=studyPost();
 $('studyHint').hidden=!post||S.studySeen||S.roomCleared;
 if(post)$('studyHint').textContent=post.hint??'Posto de profilaxia · à direita da entrada';
 $('coreHud').hidden=!S.segmented;
 if(S.segmented){
  const {segments,profile}=S.segmented, {chance,patrolRange}=influenzaCore.stats(S.segmented);
  $('coreHudTitle').textContent=profile?influenzaCore.profiles[profile].name+' · '+segments+' segmentos':influenzaCore.layouts[segments].name;
  $('coreHudStats').textContent='Variabilidade '+chance+'% · Detectabilidade '+patrolRange;
 }
 const form=$('coreForm');form.hidden=!S.variation;
 if(S.variation){
  form.dataset.effect=S.variation.positive?'bonus':'penalty';
  form.textContent=S.variation.name+' · '+S.variation.desc;
 }
 $('dashBtn').disabled=p.cooldown>0;
 $('dashTime').textContent=dashSeconds?dashSeconds+'s':'Pronto';
 const superButton=$('superBtn');
 superButton.hidden=!S.fusions.has('eco')||S.roomCleared;
 superButton.disabled=S.superState!=='ready';
 superButton.dataset.state=S.superState;
 $('superStatus').textContent=SUPER_STATES[S.superState];
 $('touchLegend').hidden=S.phase!=='play'||!controls.hasTouch();
 $('aimLegend').textContent=S.control==='auto'?'Ataque automático':'Mirar e atacar';
 if(treino){
  $('regionNow').textContent=treino.nome;
  $('btnGolpeTreino').disabled=S.phase!=='play'||Boolean(S.treino.golpe);
  $('lvt').textContent='Acertos '+S.treino.acertos;
  $('fbt').textContent='Último dano '+S.treino.dano;
  $('arenaTissue').textContent='Alvos derrubados '+S.treino.alvos;
  if(corte?.capsula){
   superButton.hidden=false;
   superButton.disabled=Boolean(corte.golpe)||!corte.cortesRestantes;
   superButton.dataset.state=corte.golpe?'armed':corte.cortesRestantes?'ready':'empty';
   $('superStatus').textContent=corte.golpe?'Cortando':corte.cortesRestantes?
    corte.cortesRestantes+'/'+corte.cortesMax+' cargas':'Recarregando';
   $('lvt').textContent='Feridas '+corte.feridas.length;
   $('fbt').textContent='Escudo '+Math.ceil(corte.escudo);
   if(rubra)$('fbt').textContent+=' · Sangue '+cargaRubra+'/'+limitesFormaRubra.meta;
   $('arenaTissue').textContent=rubraPronta?'Forma Rubra · mire e ataque':corte.alimentando?'Alimentação ativa':corte.feridas.some(ferida=>ferida.reserva>0)?
    'Aproxime-se de uma ferida aberta':'Jejuno · use Super perto de um ponto marcado';
  }
 }
 if(lab){
  $('regionNow').textContent=TRAITS[lab.id].name;
  $('lvt').textContent='Acertos '+lab.hitCount;
  $('fbt').textContent='Último dano '+lab.damage;
  $('echoStatus').hidden=true;
  $('arenaTissue').textContent=area.task+(lab.received?' · Último dano recebido '+Math.round(lab.received):'');
 }
 const bossBar=$('bossBar');bossBar.hidden=!boss||S.phase!=='play';
 if(boss){
  $('bossName').textContent=S.chapter.bosses[boss.type].name;
  $('bossFill').style.width=100*boss.hp/boss.max+'%';
 }
}

function makeRoom() {
 mapDirty=true;
}

function drawRoom() {
 const size=respiratory.size;
 const boca=S.chapter===trichurisChapter;
 const atlas=boca?mouthTerrain:S.hepatic?hepaticAtlas:S.parasite?parasiteAtlas:roomAtlas;
 const jejuno=jejunoAtlas?.naturalWidth?Math.min(jejunoAtlas.naturalWidth,jejunoAtlas.naturalHeight):0;
 const sourcePixels=jejuno||(atlas.naturalWidth?(boca||S.hepatic?atlas.naturalWidth:atlas.naturalWidth/2-4):undefined);
 const {displayPixels,rasterPixels:pixels}=roomRasterPlan(size,scale,dpr,sourcePixels);
 if(mapCache.width!==pixels){
  mapCache.width=mapCache.height=pixels;
  mapDirty=true;
 }
 if(mapDirty){
  const g=mapCache.getContext('2d');
  if(!g)return;
  g.imageSmoothingQuality='high';
  g.setTransform(pixels/size,0,0,pixels/size,pixels/2,0);
  if(jejuno){
   g.drawImage(jejunoAtlas,(jejunoAtlas.naturalWidth-jejuno)/2,0,jejuno,jejuno,-size/2,0,size,size);
  }else if(boca&&atlas.naturalWidth)pintarCenarioBoca(g,atlas,size);
  else if(S.hepatic&&hepaticAtlas.complete&&hepaticAtlas.naturalWidth){
   g.drawImage(hepaticAtlas,-size/2,0,size,size);
   if(S.step){
    g.fillStyle='rgba(86,29,87,.16)';
    g.fillRect(-size/2,0,size,size);
   }
  }else respiratory.paintRoom(g,boca?{}:atlas,room());
  if(S.chapter.id==='vsr'){
   g.fillStyle='rgba(35,131,122,.13)';
   g.fillRect(-size/2,0,size,size);
  }
  mapDirty=false;
 }
 // O cache continua na posição do mundo; só o terreno de fonte pequena
 // é reamostrado nos aparelhos 3×. Personagem, mira e efeitos saem nativos.
 const x=Math.round((ox-size*scale/2)*dpr),y=Math.round(oy*dpr);
 if(displayPixels===pixels)ctx.drawImage(mapCache,x,y);
 else ctx.drawImage(mapCache,x,y,displayPixels,displayPixels);
}

function makeRoutePreview() {
 const thumb=$('crewChart'),g=thumb.getContext('2d');
 if(!g||!terrain.complete||!terrain.naturalWidth)return;
 g.clearRect(0,0,thumb.width,thumb.height);
 const ratio=Math.min(thumb.width/respiratory.mapWidth,thumb.height/respiratory.mapHeight)*.94;
 const w=respiratory.mapWidth*ratio,h=respiratory.mapHeight*ratio;
 g.drawImage(terrain,(thumb.width-w)/2,(thumb.height-h)/2,w,h);
}

function makeParasitePreview() {
 const canvas=$('parasiteTerrain'),g=canvas.getContext('2d');
 if(!g||!parasiteAtlas.complete||!parasiteAtlas.naturalWidth)return;
 const tile=parasiteAtlas.naturalWidth/2, height=canvas.height/3;
 for(const {art} of toxocaraChapter.stages){
  g.drawImage(parasiteAtlas,art%2*tile+4,Math.floor(art/2)*tile+tile*.28,tile-8,tile*.44,
   0,art*height,canvas.width,height-3);
 }
}

function resize() {
 const viewport=ctx&&fitArenaCanvas(cv,ctx,stage.getBoundingClientRect());
 if(!viewport)return false;
 ({width:W,height:H,ratio:dpr}=viewport);
 scale=treino?Math.max(.78,Math.min(1.5,W/345,H/345)):Math.max(.57,Math.min(1.16,W/470,H/560));
 if(S?.chapter===trichurisChapter)scale=Math.min(1.5,W/respiratory.size,H/(respiratory.size*2/3));
 return true;
}

function setCamera() {
 const w=W/(2*scale),h=H/(2*scale),half=respiratory.size/2;
 if(S.chapter===trichurisChapter){ox=W/2;oy=H/2-half*scale;return;}
 const x=w>=half?0:clamp(S.p.x,-half+w,half-w);
 const y=h>=half?half:clamp(S.p.y,h,respiratory.size-h);
 ox=W/2-x*scale;oy=H/2-y*scale;
}

function oval(g,x,y,rx,ry,fill,edge) {
 g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);
 if(fill){g.fillStyle=fill;g.fill();}
 if(edge){g.strokeStyle=edge;g.lineWidth=2.4;g.stroke();}
}

function drawPressureRings(x,y,radius,phase) {
 ctx.save();
 ctx.lineCap='round';ctx.lineWidth=2.7;
 for(let i=0;i<3;i++){
  const t=(phase+i/3)%1,r=radius*(.68+.32*t);
  ctx.beginPath();ctx.arc(x,y,r,i*TAU/3+.2,i*TAU/3+TAU-.3);
  ctx.strokeStyle='rgba(255,201,106,'+(.82-.45*t)+')';ctx.stroke();
 }
 ctx.restore();
}

function drawDefense(e) {
 const boss=S.chapter.bosses[e.type];
 const anticipation=e.windup>0?1-e.windup/BOSS_WINDUP_SECONDS:0;
 const pressure=e.windup>0&&Boolean(pressurePattern(e));
 if(boss&&e.windup>0){
  const antibody=(boss.antibody||e.type==='lungs')&&!pressure;
  if(antibody)desenharOndaAnticorpos(ctx,e.x,e.y,boss.wave,anticipation,'preparo',reduce);
  else {
   const fill=pressure?'rgba(255,181,93,.23)':'rgba(252,92,117,.17)';
   const edge=pressure?'#ffe194':'#ffcab7';
   oval(ctx,e.x,e.y,boss.wave,boss.wave,fill,edge);
   ctx.beginPath();ctx.arc(e.x,e.y,boss.wave,-Math.PI/2,-Math.PI/2+TAU*anticipation);
   ctx.strokeStyle='#fff1d0';ctx.lineWidth=4;ctx.stroke();
  }
  if(pressure)drawPressureRings(e.x,e.y,boss.wave,reduce?0:1-anticipation);
 }
 if(S.hepatic&&e.type==='cell')desenharHepatocito(ctx,e,S.clock,reduce);
 else drawStandardDefense(e,anticipation,pressure);
 if(e.required&&!boss&&e.hp<e.max){
  ctx.fillStyle='#522645';ctx.fillRect(e.x-14,e.y+13,28,4);
  ctx.fillStyle='#ffdca3';ctx.fillRect(e.x-14,e.y+13,28*e.hp/e.max,4);
 }
}

function drawStandardDefense(e,anticipation,pressure){
 const release=Math.max(0,1-(S.clock-(e.waveAt??-1))/.32);
 const golpe=e.windup>0?(pressure?'campo':'pulso'):release>0?e.waveKind:null;
 const pose=defenseIllustration.pose(e.type,{
  tempo:S.clock+e.phase,preparo:anticipation,soltura:release*release,golpe,
  impacto:Math.max(0,1-(S.clock-e.hitAt)/.16),lado:e.locomocao.ladoVisual,reduzir:reduce,locomocao:e.locomocao
 });
 arenaArt.drawActor(ctx,sprite(e.type),e.x,e.y,e.r,pose);
 if(e.spottedAt!==null&&S.clock-e.spottedAt<.8){
  ctx.font='900 18px system-ui, sans-serif';ctx.textAlign='center';ctx.lineWidth=4;
  ctx.strokeStyle='#44253c';ctx.fillStyle='#ffdda8';
  ctx.strokeText('!',e.x,e.y-20);ctx.fillText('!',e.x,e.y-20);
 }
}

function appearance(card=null) {
 const rank=id=>card?.kind==='trait'&&card.id===id?card.level:traitRank(id);
 if(S.parasite){
  const {adaptacao,companheiro,oocisto,ovo}=S.parasite;
  const form=card?.kind==='parasite-form'?card:formasOocisto[S.parasite.morfologia];
  return {parasite:true,trichuris:S.chapter===trichurisChapter,fase:S.step,adaptacao,companheiro,oocisto,ovo,...(card?.kind==='parasite'?{[card.slot]:card.id}:{}),
   oocistoAuli:oocisto&&oocistoAuli&&oocistoAuliCarregado(rank('dash')>1),nivelMorfologia:form?.level??0,crescente:Boolean(rank('crescente')),laser:Boolean(rank('laser')),
   gato:card?.kind==='gato'?card.gato:S.parasite.gato,
   defesa:rank('shell')?'shell':rank('veil')?'veil':null,
   magnet:rank('magnet'),core:rank('core'),dash:rank('dash')>1,reserve:rank('reserve'),pulso:rank('pulsoDourado')};
 }
 const crista=card?.kind==='crest'?card.id:S.crista;
 return {
  brotoPiloto:S.chapter.id==='influenza'?varianteEstilete(crista,comparacaoBroto):null,
  morph:S.morph,ha:rank('ha'),na:rank('na'),core:Math.max(rank('core'),rank('hbc')),crista,
  defense:Boolean(rank('shell')||rank('veil')||rank('hbs')),magnet:Boolean(rank('magnet')),reserve:Boolean(rank('reserve')),
  segmented:influenzaCore.shape(card?.segmented??S.segmented),variation:S.variation,
  hepatic:Boolean(S.hepatic), defenseColor:rank('hbs')?'#ffcc86':undefined,
  secretion:Boolean(rank('hbe')),rupture:Boolean(rank('hbx')),
  antenna:S.fusions.has('eco')||card?.id==='eco',
  vsr:S.chapter.id==='vsr',confluence:S.fusions.has('confluencia')||card?.id==='confluencia',
  fused:S.fusions.has('resonancia')||card?.id==='resonancia'
 };
}

function influenzaPosition(x,y,r,lado=1) {
 return {x,y:y-4,escala:r/54,lado};
}

function parasiteRig(oocisto,fase,ovo,gato) {
 if(gato)return gatoRig;
 if(oocisto)return oocistoRig;
 if(fase===2)return larvaRig;
 return ovo!=='a'?eggRig:toxocaraRig;
}

function activePlayerRig() {
 if(S.chapter===trichurisChapter)return trichurisRig;
 return S.parasite?parasiteRig(S.parasite.oocisto,S.step,S.parasite.ovo,S.parasite.gato):
  S.chapter.id==='vsr'?vsrRig:S.hepatic?null:influenzaRig;
}

function playerPosition(rig,x,y,r,side) {
 if(rig===vsrRig)return {x,y:y-6,escala:r/24,lado:side};
 return rig===influenzaRig?influenzaPosition(x,y,r,side):{x,y:y-3,escala:r/(rig===oocistoRig?24:27),lado:side};
}

function playerPose(rig,pose,body,loc,auli=false) {
 const sobreporPassada=rig===eggRig||rig===toxocaraRig||rig===larvaRig||rig===trichurisRig;
 if(sobreporPassada&&loc?.acao==='shoot'&&loc.intensidade>0&&!reduce){
  return poseAtaqueToxocara(poseDeDeslocamento(rig,loc),pose);
 }
 if(rig===gatoRig&&loc)return poseDirecionalGato(reduce?rig.modelo.neutra:pose,loc);
 if(auli&&loc?.acao==='shoot'){
  const passo=reduce?rig.modelo.neutra:poseDeDeslocamento(rig,loc);
  return poseTiroNormalOocisto(pose,loc,passo);
 }
 if(rig===oocistoRig&&loc?.acao==='shoot'&&loc.laser){
  return rig.modelo.poseLaser(pose,loc,reduce?rig.modelo.neutra:poseDeDeslocamento(rig,loc));
 }
 if(rig===oocistoRig&&loc?.acao==='shoot'&&traitRank('crescente')&&!reduce){
  const passo=poseDeDeslocamento(rig,loc);
  return {...pose,x:passo.x+pose.x,y:passo.y+pose.y,giro:passo.giro+pose.giro,
   sx:passo.sx*pose.sx,sy:passo.sy*pose.sy};
 }
 const base=reduce?rig.modelo.neutra:pose;
 if(rig===influenzaRig||rig===vsrRig){
  const corpo=loc?.acao==='shoot'
   ?sobreporTiroAoVoo(reduce?rig.modelo.neutra:poseDeDeslocamento(rig,loc),pose,reduce):base;
  if(rig===influenzaRig)return poseInfluenza(corpo,body);
  return body==='filament'?{...corpo,sx:corpo.sx*1.13,sy:corpo.sy*.82}:corpo;
 }
 return base;
}

function drawParasite(g,local,look,pose,rig) {
 const {x,y,escala,lado}=local;
 const loc=rig!==gatoRig||usarPassadaGato(look.locomocao,look)?look.locomocao:null;
 const auli=rig===oocistoRig&&permiteOocistoAuli(look);
 const corpo=playerPose(rig,pose,undefined,loc,auli);
 const casca=rig===eggRig||rig===toxocaraRig||rig===oocistoRig||rig===trichurisRig;
 const lift=casca&&!reduce?Math.max(0,-corpo.y):0;
 const spread=Math.max(.62,1-lift*.023);
 oval(g,x,y+escala*23,escala*21*spread,escala*5.5*spread,'rgba(37,29,53,'+Math.max(.12,.34-lift*.018)+')');
 if(look.companheiro){
  const escolta=look.escolta;
  const loc=look.locomocao;
  const rastroX=look.oocisto?loc?.rastroX:loc?.direcaoX,rastroY=look.oocisto?loc?.rastroY:loc?.direcaoY;
  const distancia=look.oocisto?34:44;
  const xReserva=x-(rastroX??lado)*distancia*escala;
  const yReserva=y+(9-(rastroY??0)*(look.oocisto?14:distancia))*escala;
  desenharCompanheiro(g,look.companheiro,escolta?.x??xReserva,escolta?.y??yReserva,{
   escala,lado,tempo:look.clock??0,movimento:look.passo??0,guarda:look.guarda??0,farejo:look.farejo??0,
   locomocao:escolta?{...escolta.locomocao,reduzido:reduce}:look.locomocao
  });
 }
 rig.desenhar(g,local,corpo,look);
}

function influenzaLook(look) {
 return {...look,genome:viralMorphology.genomes[look.morph.genome],
  temper:look.temper??viralMorphology.faces[look.morph.face].intensity};
}

function drawInfluenza(g,local,look,pose) {
 const {x,y,escala}=local;
 if(look.brotoPiloto && look.brotoPiloto!=='atual' && look.locomocao){
  const e=enquadrarBroto(look.brotoPiloto,look.locomocao,pose);
  desenharChaoBroto(g,x,y+escala*42,escala,look.locomocao,e);
  // O emissor do projétil continua no rig; variamos só o apoio e a inclinação da pintura.
 }else oval(g,x,y+escala*48,escala*47,escala*11,'rgba(37,29,53,.34)');
 influenzaRig.desenhar(g,local,playerPose(influenzaRig,pose,look.morph.body,look.locomocao),influenzaLook(look));
}

function drawVsr(g,local,look,pose) {
 const {x,y,escala}=local;
 oval(g,x,y+escala*22,escala*20,escala*4,'rgba(37,29,53,.32)');
 vsrRig.desenhar(g,local,playerPose(vsrRig,pose,look.morph.body,look.locomocao),look);
}

function paintPortrait(canvas,look) {
 if(aguardandoElenco)retratosElenco.set(canvas,look);
 const g=canvas.getContext('2d');
 if(!g)return;
 g.clearRect(0,0,canvas.width,canvas.height);
 if(look.parasite){
  pendingPortraits.delete(canvas);
  const rig=look.trichuris?trichurisRig:parasiteRig(look.oocisto,look.fase,look.ovo??'a',look.gato);
  drawParasite(g,playerPosition(rig,canvas.width/2,canvas.height*.52,canvas.width*.25,1),look,rig.modelo.neutra,rig);
  return;
 }
 if(look.hepatic){
  arenaArt.drawVirus(g,canvas.width/2,canvas.height*.49,canvas.width*.28,look);
  return;
 }
 if(!look.vsr){
  if(influenzaRig){
   const local=influenzaPosition(canvas.width/2,canvas.height*.56,canvas.width*.28);
   drawInfluenza(g,local,look,influenzaRig.pose(0,'idle'));
   return;
  }
  if(!influenzaFalhou)pendingPortraits.set(canvas,look);
  return;
 }else{
  pendingPortraits.delete(canvas);
  drawVsr(g,playerPosition(vsrRig,canvas.width/2,canvas.height*.53,canvas.width*.30,1),look,modeloVsr.neutra);
  return;
 }
 arenaArt.drawVirus(g,canvas.width/2,canvas.height*.49,canvas.width*.28,look);
}

function previewEvolution(card=null) {
 const antenas=S.round?.kind==='crest';
 const compare=antenas||mostraMontagem(card);
 $('evolutionPreview').toggleAttribute('data-compare',compare);
 $('evolutionBefore').hidden=!compare;
 if(compare){
  paintPortrait($('evolutionCurrentPortrait'),appearance());
  $('evolutionCurrentCaption').textContent='Em uso · '+(antenas?cristasInfluenza[S.crista].name:S.parasite?parasiteFormName():S.chapter.short);
 }
 const retrato=$('evolutionPortrait');
 const legenda=$('evolutionCaption');
 const proxima=card?'Prévia · '+card.name:'Morfologia atual';
 paintPortrait(retrato,appearance(card));
 if(card&&proxima!==legenda.textContent&&!reduce){
  // Animate a single painted pose, never two overlaid faces.
  retrato.getAnimations?.().forEach(animacao=>animacao.cancel());
  retrato.animate?.([{opacity:.86},{opacity:1}],{duration:140,easing:'ease-out'});
 }
 legenda.textContent=proxima;
}

function drawAnimatedPlayer(p,look,rig) {
 const andar=p.locomocao;
 const lado=andar.ladoVisual;
 if(rig===influenzaRig&&S.trocaCrista){
  drawInfluenza(ctx,influenzaPosition(p.x,p.y,24,lado),{...look,locomocao:andar},S.trocaCrista.animation.pose());
  return;
 }
 if(rig===gatoRig&&S.parasite.metamorfose!=null){
  const tempo=S.clock-S.parasite.metamorfose;
  const t=Math.min(1,tempo/duracaoMetamorfose);
  const local=playerPosition(rig,p.x,p.y,24,lado);
  local.escala+=(1-local.escala)*(1-t);
  drawParasite(ctx,local,
   {...look,metamorfose:t,locomocao:{...andar,lado,acao:'idle'}},poseMetamorfoseGato(tempo),rig);
  return;
 }
 const shot=p.shot;
 const oocisto=Boolean(S.parasite?.oocisto);
 const dashTime=(S.clock-p.dashAt)*(oocisto?1:1.5);
 const dashing=S.phase==='travel'||dashTime<rig.modelo.clipes.dash.duracao;
 const hurtTime=S.clock-p.hitAt;
 const shooting=shot&&(oocisto||!dashing&&hurtTime>=rig.modelo.clipes.hurt.duracao||shot.animation.tempo<.29);
 const hurting=hurtTime<rig.modelo.clipes.hurt.duracao;
 const acao=shooting?'shoot':dashing?'dash':hurting?'hurt':andar.andando?'move':'idle';
 const local=playerPosition(rig,p.x,p.y,24,lado);
 const dashPose=dashing?rig.pose(S.phase==='travel'?.18:dashTime,'dash'):null;
 const detail=look.parasite?{...look,flash:oocisto?Math.max(0,1-hurtTime/.13):0}:
  {...look,temper:Math.min(2,viralMorphology.faces[S.morph.face].intensity+Number(S.cells>=5)),
  flash:hurtTime<.18,antennaLit:S.superState!=='empty'};
 detail.locomocao={...andar,acao,lado,laser:Boolean(look.laser),reduzido:reduce};
 if(rig===oocistoRig&&shooting)detail.locomocao.tempoTiro=shot.animation.tempo;
 if(p.escoltaToxocara&&S.phase!=='travel')detail.escolta=p.escoltaToxocara;
 if(!reduce){
  detail.clock=S.clock;
  if(look.parasite){
   detail.passo=andar.intensidade;
   detail.guarda=Math.max(0,1-hurtTime/.36);
   if(!oocisto){
    const t=progressoFaseToxocara();
    if(t<1)detail.transicaoFase=t;
   }
  }
 }
 if(detail.escolta){
  detail.guarda=Math.max(0,1-(S.clock-detail.escolta.guardaAt)/.36);
  detail.farejo=Math.max(0,1-(S.clock-detail.escolta.farejoAt)/.28);
 }
 if(oocisto&&!reduce){
  const change=S.parasite.mudanca;
  if(change){
   const t=(S.clock-change.at)/duracaoMutacao;
   if(t<1)detail.mudanca={de:change.de,t};
  }
  detail.encaixe=Math.max(0,1-(S.clock-S.parasite.crescenteAt)/.42);
  const novo=S.parasite.encaixe;
  if(novo&&S.clock-novo.at<.42){
   detail.novoTraco=novo.id;
   detail.montagem=.12+.88*Math.sin(Math.min(1,(S.clock-novo.at)/.42)*Math.PI/2);
  }
  if(dashPose)desenharTrilhaOocisto(ctx,p.x,p.y,p.fx,p.fy);
 }
 if(dashPose&&!reduce&&!(rig===oocistoRig&&permiteOocistoAuli(look))&&(!look.brotoPiloto||look.brotoPiloto==='atual')){
  ctx.save();
  ctx.globalAlpha=.26;
  const trail=playerPosition(rig,p.x-p.fx*18,p.y-p.fy*24,21,lado);
  rig.desenhar(ctx,trail,playerPose(rig,dashPose,S.morph.body,detail.locomocao),look.parasite?detail:influenzaLook(detail));
  ctx.restore();
 }
 const pose=shooting?shot.animation.pose():dashPose??(hurting?
  rig.pose(hurtTime,'hurt'):poseDeDeslocamento(rig,andar));
 if(look.parasite)drawParasite(ctx,local,detail,pose,rig);
 else if(rig===vsrRig)drawVsr(ctx,local,detail,pose);
 else drawInfluenza(ctx,local,detail,pose);
 if(detail.mudanca)desenharMudaOocisto(ctx,p.x,p.y-3,detail.mudanca.t);
}

function poseDeDeslocamento(rig,andar) {
 const mistura=Math.min(1,andar.intensidade*4);
 if(mistura===0)return rig.pose(S.clock,'idle');
 // O quadro A do ovo conserva seu ataque original, mas usa o apoio comum às três cascas.
 const movimento=rig===toxocaraRig?eggRig:rig;
 const fase=movimento===eggRig||rig===larvaRig||rig===trichurisRig?andar.faseAssinada:andar.fase;
 const pose=movimento.pose(fase*movimento.modelo.clipes.move.duracao,'move');
 if(mistura===1)return pose;
 const repouso=rig.pose(S.clock,'idle');
 const transicao={};
 for(const chave of Object.keys(rig.modelo.neutra))transicao[chave]=repouso[chave]+(pose[chave]-repouso[chave])*mistura;
 return transicao;
}

function arteDoJogadorInfluenza() {
 return S?.chapter.id==='influenza'
  ? !treino&&influenzaFalhou?'pronta':estadoArteInfluenza(influenzaRig?.modelo,influenzaFalhou,varianteEstilete(S.crista,comparacaoBroto),Boolean(treino))
  : 'pronta';
}

function atualizarAvisoDeArte(){
 if(treino?.capitulo!=='influenza')return;
 const status=$('arenaArtStatus'), estado=arteDoJogadorInfluenza();
 status.hidden=estado==='pronta';
 status.textContent=estado==='erro'?'A arte desta forma não carregou. Recarregue o treino.':
  estado==='carregando'?'Carregando a forma escolhida…':'';
}

function drawPlayer() {
 if(arteDoJogadorInfluenza()!=='pronta')return;
 const p=S.p,look=appearance();
 const corte=S.treino?.corte;
 if(corte){
  if(p.dash>0&&!reduce)desenharTrilhaOocisto(ctx,p.x,p.y,p.fx,p.fy);
  ctx.save();ctx.translate(p.x,p.y);
  const boca=desenharCorpoCorteMucosa(ctx,{
   ...poseCapsulaCorte(p),capsula:corte.capsula,
   alimentando:Boolean(corte.alimentando),escudo:corte.escudo,
   idadeEscudo:S.clock-corte.escudoDesde,
   forma:estadoVisualFormaRubra(corte,S.clock)
  });
  ctx.restore();
  if(boca&&corte.alimentando){
   const ferida=corte.alimentando;
   desenharAlimentacaoMucosa(ctx,ferida,{x:p.x+boca.x,y:p.y+boca.y},S.clock,{
    reduzido:reduce,inicio:corte.alimentandoDesde,
    intensidade:Math.min(1,reservasCorteMucosa(corte,ferida)/.12)
   });
  }
  return;
 }
 const rig=activePlayerRig();
 if(rig){
  drawAnimatedPlayer(p,look,rig);
  return;
 }
 const stride=reduce?0:Math.sin(p.locomocao.fase*TAU)*p.locomocao.intensidade*3.8;
 const lift=reduce?0:Math.abs(stride)*.54+Math.sin(S.clock*3.4)*1.6;
 const recoil=reduce?0:Math.max(0,1-(S.clock-p.castAt)/.12)*2.4;
 const temper=Math.min(2,viralMorphology.faces[S.morph.face].intensity+Number(S.cells>=5));
 const pose={clock:reduce?0:S.clock,stride,lift,facing:p.facing,temper,
  streak:p.dash>0&&!reduce ? .15 : 0,flash:S.clock-p.hitAt<.18,
  antennaLit:S.superState!=='empty'};
 if(look.secretion){
  const intervalo=S.stats.interval-traitRank('ha')*.025;
  const carga=S.casts%3===2?1-S.nextAttack/intervalo:0;
  pose.pulso=posePulsoSecretado(carga,S.clock-(S.hepatic.pulsoEm??-Infinity),reduce);
 }
 if(p.dash>0&&!reduce) {
  ctx.globalAlpha=.26;
  arenaArt.drawVirus(ctx,p.x-p.fx*18,p.y-p.fy*24,21,look,pose);
  ctx.globalAlpha=1;
 }
 arenaArt.drawVirus(ctx,p.x-p.facing*recoil,p.y,24,look,pose);
}

function drawReplicas() {
 if(arteDoJogadorInfluenza()!=='pronta')return;
 const influenza=influenzaRig&&S.chapter.id==='influenza';
 const look=influenza?{morph:{...S.morph,face:'calm'},segmented:influenzaCore.shape(S.segmented),
  crista:S.crista}:companionLook;
 for(const ally of S.replication.allies){
  const remaining=ally.until-S.clock;
  const lift=reduce?0:Math.sin(S.clock*5+ally.side)*1.9;
  ctx.save();
  ctx.globalAlpha=.82*Math.min(1,remaining/.55);
  oval(ctx,ally.x,ally.y+8,15,5,null,ally.study?'#ffdb9c':'#a9e9d8');
  const radius=ally.study?12:10.5;
  if(influenza)drawInfluenza(ctx,influenzaPosition(ally.x,ally.y,radius,S.p.facing),look,
   influenzaRig.pose(S.clock+Math.abs(ally.side)*.13,'idle'));
  else if(S.chapter.id==='vsr'){
   const clock=reduce?0:S.clock;
   const local=playerPosition(vsrRig,ally.x,ally.y-lift,radius,S.p.facing);
   drawVsr(ctx,local,{morph:{...S.morph,face:'calm'},clock},vsrRig.pose(clock+ally.side*.07,'idle'));
  }else arenaArt.drawVirus(ctx,ally.x,ally.y,radius,look,{lift,clock:reduce?0:S.clock});
  ctx.restore();
 }
}

function drawEffects() {
 for(const effect of S.effects) {
  const t=(S.clock-effect.born)/effect.life;
  ctx.globalAlpha=1-t;
  if(effect.type==='dano-treino'){
   ctx.save();ctx.textAlign='center';ctx.font='bold 15px system-ui';ctx.lineWidth=3;
   const y=effect.y-(reduce?0:t*19);
   ctx.strokeStyle='#382532';ctx.strokeText('−'+effect.damage,effect.x,y);
   ctx.fillStyle='#fff1b0';ctx.fillText('−'+effect.damage,effect.x,y);ctx.restore();
  }else if(effect.type==='oocisto-impact'){
   desenharImpactoOocisto(ctx,effect,t,reduce);
  }else if(effect.type==='laser-ocular'){
   ctx.globalAlpha=1;
   desenharLaserOcular(ctx,effect,t,reduce);
  }else if(effect.type==='patada'){
   ctx.globalAlpha=1;
   desenharPatada(ctx,effect,t,reduce);
  }else if(effect.type==='pulso-secretado'){
   ctx.globalAlpha=1;
   desenharPulsoSecretado(ctx,effect,t,reduce);
  }else if(effect.type==='pulse') {
   if(effect.antibody){
    ctx.globalAlpha=1;
    desenharOndaAnticorpos(ctx,effect.x,effect.y,effect.r,t,'soltura',reduce);
   }else if(effect.ondaDefesa){
    ctx.globalAlpha=1;
    desenharSolturaDefesa(ctx,effect.x,effect.y,effect.r,t,effect.color,reduce);
   }else{
    const r=Math.max(1,effect.r*(reduce?1:.44+.56*t));
    oval(ctx,effect.x,effect.y,r,r,null,effect.color);
   }
  }else if(effect.type==='beam'||effect.type==='echo'){
   const echo=effect.type==='echo';
   ctx.beginPath();ctx.moveTo(effect.x,effect.y);ctx.lineTo(effect.x2,effect.y2);
   ctx.lineCap='round';ctx.lineWidth=echo?9:15;ctx.strokeStyle=echo?'#843857':'#702899';ctx.stroke();
   ctx.lineWidth=echo?4:7;ctx.strokeStyle=effect.color;ctx.stroke();
   ctx.lineWidth=echo?1.7:2.6;ctx.strokeStyle=echo?'#ffe8d4':'#fff0ff';ctx.stroke();
  }else if(effect.type==='pellet'){
   const dx=effect.x2-effect.x,dy=effect.y2-effect.y;
   const progress=reduce?.94:t;
   if(!reduce&&t<.45)oval(ctx,effect.x,effect.y,6+t*6,5+t*5,'rgba(255,236,183,.68)');
   ctx.save();
   ctx.translate(effect.x+dx*progress,effect.y+dy*progress);
   ctx.rotate(Math.atan2(dy,dx));
   oval(ctx,-3,0,9.2,3.5,'rgba(231,249,230,.45)');
   oval(ctx,0,0,5.9,3.8,'#42596b');
   oval(ctx,1,-.2,4.2,2.7,effect.color);
   ctx.restore();
  }else{
   const dx=effect.x2-effect.x,dy=effect.y2-effect.y;
   const assistance=effect.type==='assist';
   const end=reduce ? .96 : .45+.55*t;
   ctx.beginPath();ctx.moveTo(effect.x+dx*Math.max(0,end-.38),effect.y+dy*Math.max(0,end-.38));
   ctx.lineTo(effect.x+dx*end,effect.y+dy*end);
   ctx.lineCap='round';ctx.lineWidth=assistance?4:6;ctx.strokeStyle=assistance?'#3f576b':'#693150';ctx.stroke();
   ctx.lineWidth=assistance?2:3;ctx.strokeStyle=effect.color;ctx.stroke();
  }
 }
 ctx.globalAlpha=1;
}

function drawControls() {
 ctx.save();
 ctx.setTransform(dpr,0,0,dpr,0,0);
 atlasControls.drawSticks(ctx,controls,W,H);
 ctx.restore();
}

function drawWind() {
 const quadro=S.phase==='travel'?partidaArena(S.wind.time,reduce,Boolean(S.parasite||S.hepatic)):null;
 const opacidade=quadro?.opacidade??chegadaArena(S.clock-S.arrivedAt,reduce);
 if(!opacidade&&!quadro?.rastro)return;
 ctx.save();
 ctx.setTransform(dpr,0,0,dpr,0,0);
 if(quadro?.rastro){
  ctx.globalAlpha=quadro.rastro;
  ctx.lineCap='round';
  for(let i=0;i<8;i++){
   const x=(i+.5)*W/8+Math.sin(S.clock*3+i)*22;
   const y=((S.wind.time*385+i*103)%(H+190))-150;
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-21,y+48,x+16,y+120);
   ctx.strokeStyle=S.hepatic?(i%2?'#f3b483':'#8f578d'):(i%2?'rgba(220,253,250,.74)':'rgba(185,224,246,.57)');
   ctx.lineWidth=2+i%3;ctx.stroke();
  }
 }
 ctx.fillStyle=S.parasite?'#302031':'#241934';
 ctx.globalAlpha=opacidade;
 if(opacidade>0)ctx.fillRect(0,0,W,H);
 ctx.restore();
}

function draw() {
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
 setCamera();
 drawRoom();
 ctx.setTransform(dpr*scale,0,0,dpr*scale,dpr*ox,dpr*oy);
 const area=room();
 const corte=S.treino?.corte;
 if(corte?.capsula){
  const alvo=alvoCorteMucosa();
  for(const ponto of pontosMucosaTreino){
   if(pontoMucosaAberto(corte,ponto,S.clock))continue;
   const ativo=alvo?.x===ponto.x&&alvo?.y===ponto.y&&corte.cortesRestantes;
   oval(ctx,ponto.x,ponto.y,ativo?13:9,ativo?8:5,
    ativo?'#b05c62aa':'#aa31486c',ativo?'#ffd3a6':'#e886815e');
  }
  for(const ferida of corte.feridas){
   desenharFeridaMucosa(ctx,ferida,S.clock,{reduzido:reduce,disponivel:reservasCorteMucosa(corte,ferida)});
  }
 }
 if(!treino)respiratory.drawMucus(ctx,area,S.clock,S.mucus,reduce);
 if(S.hepatic&&!S.roomCleared)desenharLancetas(ctx,area,S.clock-S.hepatic.enteredAt,reduce);
 const golpe=S.treino?.golpe;
 if(golpe&&!golpe.atingiu){
  const preparo=clamp(1-(golpe.impacto-S.clock)/.8,0,1);
  oval(ctx,golpe.x,golpe.y,golpe.r,golpe.r,'rgba(189,70,62,.28)','#ffcf99');
  ctx.beginPath();ctx.arc(golpe.x,golpe.y,golpe.r-3,-Math.PI/2,-Math.PI/2+TAU*preparo);
  ctx.strokeStyle='#fff2bf';ctx.lineWidth=4;ctx.stroke();
 }
 const field=S.pressure;
 if(field&&field.until>S.clock){
  oval(ctx,field.x,field.y,field.r,field.r,'rgba(231,164,75,.22)','#ffdf93');
  drawPressureRings(field.x,field.y,field.r,reduce?0:(field.until-S.clock)*.56);
 }
 if(S.roomCleared&&area.exit&&(S.phase==='play'||S.phase==='travel')){
  arenaArt.marker(ctx,{...area.exit,tone:S.hepatic?'#ffc694':'#c7f8f7'},passageName(),true,S.clock,reduce,
   S.parasite||S.hepatic?'checkpoint':'wind');
 }else if(!treino&&!S.hepatic?.lab&&!S.roomCleared&&!currentBoss()){
  arenaArt.marker(ctx,area,area.label,S.enemies.every(e=>!e.required),S.clock,reduce);
 }
 const post=studyPost();
 if(post&&!S.studySeen&&!S.roomCleared){
  arenaArt.marker(ctx,{...post,tone:post.tone??'#f8d68d'},post.label,true,S.clock,reduce,'study');
 }
 const ally=S.hepatic?.ally;
 if(ally){
  if(!S.hepatic.met||area.reveal&&!S.hepatic.revealed){
   arenaArt.marker(ctx,{...ally,tone:'#f8d3a3'},ally.label,true,S.clock,reduce,'study');
  }
  if(S.hepatic.revealed)crew.drawAlly('hbv',1,ally,ally.r);
  else desenharViajanteFerido(ctx,ally,S.clock-S.hepatic.enteredAt,reduce);
 }
 for(const orb of S.orbs)arenaArt.drawFragment(ctx,orb,reduce);
 for(const enemy of S.enemies){
  if(treino)desenharAlvoTreino(ctx,enemy,S.clock);
  else if(enemy.hp>0)drawDefense(enemy);
 }
 if(!S.hepatic?.lab)crew.drawEscort();
 drawReplicas();
 const aim=S.phase==='play'&&!S.roomCleared?controls.aim():null;
 if(aim){
  const p=S.p,reach=alcanceAtaque();
  if(formaRubraPronta(corte,S.clock)){
   const origem=origemArcoRubra(p),angulo=Math.atan2(aim.y,aim.x),abertura=limitesFormaRubra.meiaAbertura;
   ctx.save();
   ctx.beginPath();ctx.moveTo(origem.x,origem.y);
   ctx.arc(origem.x,origem.y,reach,angulo-abertura,angulo+abertura);
   ctx.closePath();ctx.fillStyle='#be294c42';ctx.strokeStyle='#ffb0ac';ctx.lineWidth=1.2;
   ctx.fill();ctx.stroke();ctx.restore();
  }else if(S.parasite?.oocisto&&(!S.parasite.gato||traitRank('laser')||traitRank('crescente'))){
   const side=p.locomocao.ladoVisual;
   const rig=activePlayerRig();
   const pose=rig===gatoRig?poseSolturaGato:poseSolturaOocisto;
   const auli=rig===oocistoRig&&permiteOocistoAuli(appearance());
   const origin=pontoAtaque(rig,playerPosition(rig,p.x,p.y,24,side),pose,auli);
   const target=oocistoAimPoint(p,aim,reach);
   const {dx,dy,restante}=criarDisparoOocisto(origin,p,target,aim,{alcance:reach});
   atlasControls.drawAim(ctx,origin,{x:dx,y:dy},{offset:0,reach:restante,style:visualMira});
  }else atlasControls.drawAim(ctx,p,aim,{reach,style:visualMira});
 }
 drawEffects();
 for(const shot of S.projectiles)desenharDisparoOocisto(ctx,shot,reduce,shot.auli);
 drawPlayer();
 if(corte?.formaRubra?.arco)desenharArcoRubra(ctx,corte.formaRubra.arco,S.clock,{reduzido:reduce});
 const marcaDisparo=S.treino?.marcaDisparo;
 if(S.phase==='play'&&marcaDisparo)atlasControls.drawAttackMark(ctx,marcaDisparo.origin,marcaDisparo.ray,S.clock-marcaDisparo.clock,visualMira,reduce);
 drawWind();drawControls();
}

const crew=(()=>{
 if(treino)return {isOpen:()=>false,drawEscort(){},updateEscort(){},signalEscort(){},extraReach:()=>0};
// Cada ficha descreve um tema de estudo. A afinidade e os talentos pertencem ao mascote do jogo.
const WHO = 'https://www.who.int/news-room/fact-sheets/detail/';
const CDC = 'https://www.cdc.gov/';
const species = [
  {
    id:'hbv', group:'Hepatites', label:'Hepatite B', code:'HBV', name:'Dane', look:'orbit', affinity:'arquivo',
    colors:['#80ccad','#408c83','#d8ffe1','#e0f1da'], source:[CDC+'hepatitis-b/hcp/diagnosis-testing/index.html','CDC'],
    note:'O anti-HBs pode aparecer após vacinação ou recuperação. O anti-HBc total ajuda a reconhecer quem já teve contato com o vírus.',
    quiz:[
      ['HBsAg negativo, anti-HBc total negativo e anti-HBs positivo. Qual história combina com esse perfil?', ['Imunidade pela vacinação','Infecção aguda','Infecção passada resolvida'], 'A vacina induz anti-HBs. O anti-HBc aparece após contato com o vírus.'],
      ['Qual perfil é típico de infecção passada e resolvida?', ['HBsAg negativo, anti-HBc total e anti-HBs positivos','Somente anti-HBs positivo','HBsAg e anti-HBc IgM positivos'], 'Após a resolução, é comum encontrar anti-HBc total e anti-HBs com HBsAg negativo.'],
      ['Qual achado, mantido por pelo menos seis meses, caracteriza infecção crônica pelo HBV?', ['HBsAg positivo','Anti-HBs isolado','Anti-HBc IgM isolado'], 'A persistência do antígeno de superfície por esse intervalo define a infecção crônica.'],
      ['HBsAg positivo e anti-HBc IgM positivo em um primeiro episódio de hepatite sugerem qual fase?', ['Infecção aguda','Imunidade vacinal','Infecção passada resolvida'], 'O anti-HBc IgM costuma marcar infecção recente. O contexto clínico importa porque ele também pode aparecer em exacerbações.']
    ]
  },
  {
    id:'hmpv', group:'Respiratórios', label:'Metapneumovírus humano', code:'hMPV', name:'Eco', look:'tuft', affinity:'correio',
    colors:['#8ac4ef','#537bb4','#d1efff','#dfedfa'], source:[CDC+'human-metapneumovirus/about/index.html','CDC'],
    note:'O hMPV pertence à mesma família do vírus sincicial respiratório. Pode atingir tanto as vias aéreas superiores quanto as inferiores.',
    quiz:[
      ['Qual vírus pertence à mesma família do hMPV?', ['Vírus sincicial respiratório','Influenza A','Adenovírus'], 'O hMPV e o vírus sincicial respiratório pertencem à família Pneumoviridae.'],
      ['Um lactente com hMPV evoluiu com bronquiolite. Qual estrutura está inflamada?', ['Pequenas vias aéreas dos pulmões','Pleura','Alvéolos exclusivamente'], 'A bronquiolite acomete os bronquíolos. O hMPV pode causar esse quadro nas vias aéreas inferiores.'],
      ['Em qual grupo há maior risco de doença grave pelo hMPV?', ['Crianças pequenas, idosos e imunossuprimidos','Somente adolescentes','Somente adultos jovens saudáveis'], 'Pessoas de qualquer idade podem ter hMPV, com maior risco de gravidade nesses três grupos.']
    ]
  },
  {
    id:'hiv', group:'HIV', label:'HIV / VIH', code:'HIV', name:'Íris', look:'gem', affinity:'casos',
    colors:['#c0a2e0','#9471aa','#f4dfff','#f0e5f6'], source:['https://hivinfo.nih.gov/understanding-hiv/fact-sheets/hiv-and-aids-basics','NIH'],
    note:'Os linfócitos T CD4+ coordenam parte da resposta imune. Sua contagem e a carga viral respondem a perguntas diferentes no acompanhamento do HIV.',
    quiz:[
      ['Uma ficha mostra a contagem de CD4 e a carga viral. Qual valor estima a quantidade de HIV no sangue?', ['Carga viral','Contagem de CD4','Contagem de plaquetas'], 'A carga viral mede a quantidade de RNA do HIV no sangue. A contagem de CD4 ajuda a avaliar o sistema imune.'],
      ['Qual população de células é um alvo central do HIV?', ['Linfócitos T CD4+','Hemácias maduras','Plaquetas'], 'O HIV afeta os linfócitos T CD4+, importantes para coordenar a defesa contra infecções.'],
      ['O que a sigla aids designa?', ['A fase mais avançada da infecção pelo HIV','O período logo após toda exposição','Um subtipo do HIV'], 'A aids é um estágio da infecção associado a comprometimento importante da imunidade.']
    ]
  },
  {
    id:'denv', group:'Dengue', label:'Dengue', code:'DENV', name:'Zizi', look:'wing', affinity:'colecao',
    colors:['#f7be63','#cd8056','#fff0a9','#fff0ca'], source:['https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/d/dengue','Ministério da Saúde'],
    note:'Há quatro sorotipos de DENV. Quem já teve dengue ainda pode ter uma nova infecção por outro sorotipo.',
    quiz:[
      ['Uma pessoa já teve dengue por DENV-1. Como interpretar uma nova infecção anos depois?', ['Pode envolver outro sorotipo de DENV','Dengue só ocorre uma vez','Todo episódio tardio é reativação do DENV-1'], 'A proteção duradoura é sobretudo contra o sorotipo que causou a primeira infecção.'],
      ['Quantos sorotipos de dengue fazem parte da classificação usual?', ['Quatro','Dois','Oito'], 'Os quatro sorotipos são DENV-1, DENV-2, DENV-3 e DENV-4.'],
      ['Qual mosquito é o principal vetor urbano da dengue no Brasil?', ['Aedes aegypti','Anopheles darlingi','Culex quinquefasciatus'], 'O Aedes aegypti é o principal vetor urbano do DENV.']
    ]
  },
  {
    id:'hav', group:'Hepatites', label:'Hepatite A', code:'HAV', name:'Pingo', look:'drop', affinity:'correio',
    colors:['#80d0d2','#478f9d','#cefbef','#dff4ee'], source:[WHO+'hepatitis-a','OMS'],
    note:'A hepatite A costuma ser aguda. A pesquisa de IgM anti-HAV ajuda a reconhecer uma infecção recente.',
    quiz:[
      ['Qual anticorpo favorece o diagnóstico de hepatite A aguda em alguém com sintomas?', ['IgM anti-HAV','Anti-HBs','Anti-HBc total'], 'A IgM específica contra o HAV é o marcador sorológico de infecção aguda.'],
      ['Qual evolução é típica da hepatite A?', ['Recuperação após a fase aguda','Infecção crônica na maioria dos adultos','Latência em gânglios sensitivos'], 'O HAV causa hepatite aguda e a maioria das pessoas se recupera.'],
      ['O que as hepatites A e E têm em comum em surtos ligados à água?', ['Transmissão fecal-oral','Dependência do HBV','Predomínio de transmissão por mosquito'], 'Água contaminada pode participar da transmissão fecal-oral das duas hepatites.']
    ]
  },
  {
    id:'hcv', group:'Hepatites', label:'Hepatite C', code:'HCV', name:'Cora', look:'scallop', affinity:'casos',
    colors:['#f2a499','#bf717d','#ffe1bd','#fae5dc'], source:[WHO+'hepatitis-c','OMS'],
    note:'O anti-HCV indica contato prévio. A detecção de RNA do HCV no sangue demonstra infecção atual.',
    quiz:[
      ['O anti-HCV foi reagente. Qual dado demonstra infecção atual?', ['RNA do HCV detectável','Anti-HBs detectável','História de vacinação contra hepatite B'], 'A pesquisa de RNA distingue a presença atual do vírus de um contato anterior já resolvido.'],
      ['Qual interpretação cabe a um anti-HCV positivo isolado?', ['Houve contato e é preciso verificar se a infecção está ativa','A pessoa está necessariamente com hepatite C crônica','Há imunidade por uma vacina contra HCV'], 'O anticorpo pode permanecer detectável depois da eliminação do vírus.'],
      ['Qual é uma característica dos antivirais de ação direta contra o HCV?', ['Podem curar a infecção na maioria dos casos','Funcionam como vacina','Servem apenas para aliviar a febre'], 'Os antivirais de ação direta permitem a cura da grande maioria das pessoas tratadas.']
    ]
  },
  {
    id:'hdv', group:'Hepatites', label:'Hepatite D', code:'HDV', name:'Delta', look:'shell', affinity:'arquivo',
    colors:['#b3ca74','#729254','#e8fbb8','#e8efd9'], source:[WHO+'hepatitis-d','OMS'],
    note:'A hepatite D está ligada à hepatite B. A vacinação contra o HBV também protege quem ainda é suscetível contra a hepatite D.',
    quiz:[
      ['Uma pessoa que já tem hepatite B crônica adquire HDV. Como se chama essa situação?', ['Superinfecção','Coinfecção simultânea','Imunidade cruzada'], 'Superinfecção é a aquisição do HDV por quem já tem infecção pelo HBV.'],
      ['Qual vacina também previne a hepatite D em quem ainda é suscetível?', ['Vacina contra hepatite B','Vacina contra hepatite A','Vacina contra influenza'], 'Evitar a infecção pelo HBV também previne a hepatite D, que depende do HBV.'],
      ['Uma pessoa adquire HBV e HDV ao mesmo tempo. Qual termo descreve o quadro?', ['Coinfecção','Superinfecção por HDV','Reativação isolada de HBV'], 'O termo coinfecção descreve a aquisição simultânea dos dois vírus.']
    ]
  },
  {
    id:'hev', group:'Hepatites', label:'Hepatite E', code:'HEV', name:'Nilo', look:'reed', affinity:'colecao',
    colors:['#eaca77','#b29650','#fff3b9','#f6edcf'], source:[WHO+'hepatitis-e','OMS'],
    note:'A hepatite E costuma ter curso agudo. Na gestação, sobretudo no segundo e no terceiro trimestres, há maior risco de doença grave.',
    quiz:[
      ['Em qual situação a hepatite E aguda merece atenção especial pelo risco de gravidade?', ['Gestação, sobretudo no segundo ou terceiro trimestre','Infecção por HAV resolvida na infância','Presença isolada de anti-HBs após vacinação'], 'A gestação está associada a maior risco de formas graves, particularmente no segundo e terceiro trimestres.'],
      ['Em quem pode ocorrer, raramente, hepatite E crônica?', ['Pessoas imunossuprimidas, como transplantados','Toda pessoa com IgG anti-HEV','Somente crianças saudáveis'], 'A infecção crônica é rara e foi descrita sobretudo sob imunossupressão.'],
      ['Qual pista epidemiológica aproxima um surto de hepatite E de um surto de hepatite A?', ['Exposição comum a água contaminada','Coinfecção obrigatória com HBV','Picadas de Aedes'], 'A transmissão fecal-oral por água contaminada pode ocorrer nos dois quadros.']
    ]
  },
  {
    id:'flu', writtenQuiz:[respiratory.review.ha,respiratory.review.epidemiology,respiratory.review.na], group:'Respiratórios', label:'Influenza', code:'FLU', name:'Brisa', look:'spark', affinity:'correio',
    colors:['#efa8c4','#bd7095','#ffe7e3','#f8e1eb'], source:[CDC+'flu/about/viruses-types.html','CDC'],
    note:'Influenza A e B causam epidemias sazonais. Em nomes como H3N2, as letras identificam duas proteínas de superfície de influenza A.',
    quiz:[
      ['No subtipo H3N2, o que a letra N representa?', ['Neuraminidase','Nucleoproteína','Nucleocapsídeo'], 'H e N designam, respectivamente, hemaglutinina e neuraminidase.'],
      ['Quais tipos de influenza causam as epidemias sazonais humanas?', ['A e B','C e D','B e D'], 'Influenza A e B são os principais tipos associados à gripe sazonal.'],
      ['A designação H1N1 pertence a qual tipo de influenza?', ['Influenza A','Influenza B','Influenza C'], 'Os subtipos de influenza A são classificados pelas combinações de hemaglutinina e neuraminidase.']
    ]
  },
  {
    id:'rsv', writtenQuiz:vsrChapter.practice, group:'Respiratórios', label:'Vírus sincicial respiratório', code:'VSR', name:'Nimbo', look:'twins', affinity:'casos',
    colors:['#aaafe9','#767ab5','#e0e8ff','#eae8f8'], source:[CDC+'rsv/about/index.html','CDC'],
    note:'O VSR pode causar sintomas de resfriado. Em lactentes, é uma causa importante de bronquiolite e pneumonia.',
    quiz:[
      ['Qual síndrome das pequenas vias aéreas é especialmente associada ao VSR em lactentes?', ['Bronquiolite','Hepatite','Meningite'], 'A bronquiolite é uma manifestação importante da infecção das vias aéreas inferiores pelo VSR.'],
      ['Além de lactentes, qual grupo tem maior risco de doença grave por VSR?', ['Idosos, especialmente com doenças crônicas','Escolares saudáveis após um resfriado leve','Adultos jovens sem doença de base'], 'Idosos e pessoas com certas doenças crônicas também podem ter quadros graves.'],
      ['Qual apresentação é frequente na infecção leve pelo VSR?', ['Sintomas semelhantes aos de resfriado','Icterícia isolada','Paralisia flácida'], 'O VSR frequentemente causa doença respiratória leve com sintomas de resfriado.']
    ]
  },
  {
    id:'adeno', group:'Respiratórios', label:'Adenovírus', code:'AdV', name:'Prisma', look:'box', affinity:'arquivo',
    colors:['#82c9d8','#4e8ba7','#cdf9fd','#e2eff2'], source:[CDC+'adenovirus/about/index.html','CDC'],
    note:'Febre, faringite e conjuntivite podem ocorrer juntas na infecção por adenovírus. Alguns tipos também causam gastroenterite.',
    quiz:[
      ['Febre e faringite vieram acompanhadas de olhos vermelhos. Qual achado completa a febre faringoconjuntival?', ['Conjuntivite','Icterícia','Parotidite'], 'A associação de faringite, febre e conjuntivite é uma apresentação clássica do adenovírus.'],
      ['Além de doença respiratória e ocular, o que alguns adenovírus podem causar?', ['Gastroenterite','Hepatite D','Dengue'], 'Alguns tipos acometem o trato gastrointestinal e podem causar diarreia.'],
      ['Quem tem maior risco de formas graves de infecção por adenovírus?', ['Pessoas com imunidade comprometida','Escolares saudáveis com conjuntivite isolada','Adultos jovens saudáveis com rinite sazonal'], 'Imunossupressão e certas doenças cardíacas ou respiratórias aumentam o risco de gravidade.']
    ]
  },
  {
    id:'cov', group:'Respiratórios', label:'SARS-CoV-2', code:'CoV-2', name:'Halo', look:'crown', affinity:'colecao',
    colors:['#eaa66f','#bb7958','#ffe7bc','#f8e7d7'], source:[CDC+'covid/about/index.html','CDC'],
    note:'SARS-CoV-2 é o nome do vírus que causa a covid-19. Alguns sintomas podem persistir após a fase aguda.',
    quiz:[
      ['Qual é o nome da doença causada por SARS-CoV-2?', ['Covid-19','Influenza A','Bronquiolite por VSR'], 'Covid-19 designa a doença causada pelo coronavírus SARS-CoV-2.'],
      ['O que descreve a condição pós-covid?', ['Sintomas que surgem ou persistem após a fase aguda','Uma vacina contra coronavírus','Um subtipo sazonal de influenza'], 'A condição pós-covid pode envolver, entre outros sintomas, fadiga persistente.'],
      ['Febre e tosse podem ocorrer tanto na gripe quanto na covid-19. O que isso permite concluir?', ['Os sintomas isolados podem ser insuficientes para distinguir as duas','A tosse identifica exclusivamente influenza','A febre identifica exclusivamente SARS-CoV-2'], 'Os quadros se sobrepõem. Quando indicada, a testagem ajuda a distinguir as infecções.']
    ]
  }
];
const byId = Object.fromEntries(species.map(s => [s.id,s]));
const missions = {
  correio:{name:'Correio do atlas', desc:'Entregue as fichas de revisão à sala de leitura.', level:1, seconds:15, coins:20, xp:20, icon:'mail'},
  arquivo:{name:'Arquivo de lâminas', desc:'Organize as ilustrações para a próxima aula.', level:1, seconds:32, coins:32, xp:28, icon:'book'},
  casos:{name:'Plantão de casos', desc:'Separe as pistas de um caso para o grupo de estudo.', level:2, seconds:55, coins:46, xp:42, icon:'bag'},
  colecao:{name:'Curadoria da coleção', desc:'Monte uma página temática para a exposição do atlas.', level:4, seconds:80, coins:65, xp:58, icon:'gem'}
};
const talents = {
  agility:{name:'Agilidade', effect:'Encurta as missões em 10% por ponto.', short:'Missões mais rápidas', icon:'bolt'},
  memory:{name:'Memória', effect:'Rende 20% a mais de XP-base por ponto.', short:'Mais experiência', icon:'book'},
  trade:{name:'Negociação', effect:'Rende 15% a mais de moedas-base por ponto.', short:'Mais moedas', icon:'coin'}
};
const groups = ['Todos','Hepatites','HIV','Respiratórios','Dengue'];

const iconUrls={"book":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAMAAAB4W0xQAAAACVBMVEUAAAA5WEmMqn3cGpceAAAAAXRSTlMAQObYZgAAACtJREFUeAFjwACMQAAjgTQTEDBCSKxcoDoQCeMCmRASGxeoFAwgXFQCHwAALcoAfvVEUAgAAAAASUVORK5CYII=","team":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAMAAAB4W0xQAAAACVBMVEUAAAA5WEmMqn3cGpceAAAAAXRSTlMAQObYZgAAAC5JREFUeAFjIAQYGYEEgmJiAjGgFIyGUkAGMsUIBjAKpAikDErBhIEYCICq8QEAFvEATbhyTTQAAAAASUVORK5CYII=","mail":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAMAAAB4W0xQAAAACVBMVEUAAAA5WEmMqn3cGpceAAAAAXRSTlMAQObYZgAAADFJREFUeAFjIAAYkQCIy8TEBGSBKRAXyIAiMBdEMwIxkIZwgQwICeNCAJiLBIBcfAAAJmgAeD8qjF4AAAAASUVORK5CYII=","bag":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAMAAAB4W0xQAAAACVBMVEUAAAA5WEmMqn3cGpceAAAAAXRSTlMAQObYZgAAAC9JREFUeAFjIAwYwQDIAAMIC0ICKQQAcZmAgBFCQrhAcTAfygUyICSIiwSAXHwAABq9AFwBzYg4AAAAAElFTkSuQmCC","gem":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAMAAAB4W0xQAAAADFBMVEUAAAA5WEmMqn3U4qgUXpVLAAAAAXRSTlMAQObYZgAAADtJREFUeAFjwAIYwQDIAANGJiBgZoLyQTxmZmYmCB/KA3IhAhA+kADzIHwQgPBgfBgPwkfwgHyEtcgAAC5hAISiLsrIAAAAAElFTkSuQmCC","bolt":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAMAAAB4W0xQAAAACVBMVEUAAAA5WEmMqn3cGpceAAAAAXRSTlMAQObYZgAAAClJREFUeAFjwA4YgQBIQQEjExM+HhIfzAMCuABIBMHB4CFxgHYCCawAABT5AD2DatjTAAAAAElFTkSuQmCC","coin":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAMAAAB4W0xQAAAADFBMVEUAAACRXCfmqkz/8aig7teWAAAAAXRSTlMAQObYZgAAAC1JREFUeAFjIAwYQQBIQwAjEzMzMxOMz8jExAyEMD5+LogPBDAekA8CQJoQAAAegABcK9HlngAAAABJRU5ErkJggg==","grid":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAMAAAB4W0xQAAAACVBMVEUAAAA5WEmMqn3cGpceAAAAAXRSTlMAQObYZgAAADhJREFUeAFjIAAYQQBKAgEjExMTkAsmgQAoChQHYiCJCYCiQHEgBpJAANEFIYEAKAoUB2IgSQAAABf9AEle5XNrAAAAAElFTkSuQmCC","flag":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAMAAAB4W0xQAAAADFBMVEUAAAA5WEmMqn3U4qgUXpVLAAAAAXRSTlMAQObYZgAAACpJREFUeAFjIAQYYQDIBgJGJiZmZmYmJhxcGACygQBGQwEqF6gKhY8HAAAZXwBBD+BSFwAAAABJRU5ErkJggg=="};
function pixelIcon(key){
  return '<img class="pixel-icon" width="14" height="11" src="'+(iconUrls[key]||iconUrls.book)+'" alt="" aria-hidden="true">';
}
const spriteCache=new Map();
const portraitUrls=new WeakMap();
function spriteCanvas(s,level=1){
 const rank=level>=6?3:level>=4?2:level>=2?1:0;
 const key=s.id+rank;
 if(!spriteCache.has(key))spriteCache.set(key,arenaArt.creature(s,rank));
 return spriteCache.get(key);
}

function portraitUrl(id,level){
 const sprite=spriteCanvas(byId[id],level);
 if(!portraitUrls.has(sprite))portraitUrls.set(sprite,sprite.toDataURL());
 return portraitUrls.get(sprite);
}

function portrait(id,level=1){
 const motion=arenaArt.auxiliares[id].passo;
 return `<img class="crew-sprite" src="${portraitUrl(id,level)}" data-auxiliar="${id}" data-nivel="${level}" data-movimento="${motion}" width="96" height="96" alt="" aria-hidden="true">`;
}

const hub = $('crewHub'), content = $('crewBody'), flash = $('crewFlash');
const SAVE_KEY = typeof window.openai?.setWidgetState==='function'
 ? 'lobulo-pagina-equipe-v1' : 'lobulo-equipe-viral-v1';
const MAX_LEVEL = 9, RECRUIT_COST = 40, LESSON_COST = 30;
const blankSave = () => ({version:1, coins:20, actors:{}, escort:null,revision:-1});
let state = blankSave(), storageOK = true;
let screen = 'catalog', focusId = 'hbv', dispatchId = null, filter = 'Todos';
let draftName = '', draftTalent = 'agility', origin = null, earlierFocus = null, readyMark = '';
const html = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const owned = () => Object.keys(state.actors).filter(id => byId[id]);
const cost = data => Object.keys(data.actors).length ? RECRUIT_COST : 0;
const threshold = level => 20 + 10*(level-1);
const unspent = a => a.level - Object.values(a.talents).reduce((sum,p) => sum+p,0);
const isReady = job => Date.now() >= job.ends;
const left = job => Math.max(0,Math.ceil((job.ends-Date.now())/1000));
const fmtTime = sec => `${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;
const rankName = level => level>=6?'Veterano':level>=4?'Especialista':level>=2?'Explorador':'Recruta';
const theme = s => `--tint:${s.colors[3]};--accent:${s.colors[1]}`;
const validName = v => Array.from(String(v||'').trim()).slice(0,20).join('');
function validSave(data){
  return data?.version===1&&data.actors&&typeof data.actors==='object'&&
    Number.isSafeInteger(data.coins)&&data.coins>=0;
}
const pageHost=()=>window.openai;
let pageStorageOK=typeof pageHost()?.setWidgetState==='function';
function noteStorage(){
  $('crewSaveNote').hidden=storageOK||pageStorageOK;
}
function readSave(){
  let local=null;
  if(storageOK)try {
    local=JSON.parse(localStorage.getItem(SAVE_KEY));
  } catch(error) {
    if(error.name!=='SyntaxError')storageOK=false;
  }
  const attached=pageHost()?.widgetState?.lobulo;
  const copy=[local,attached].filter(validSave).reduce((a,b)=>(b.revision||0)>(a.revision||0)?b:a,state);
  return copy===state?state:JSON.parse(JSON.stringify(copy));
}
function save(){
  state.revision=Math.max(Date.now(),(state.revision||0)+1);
  if(storageOK)try {localStorage.setItem(SAVE_KEY,JSON.stringify(state))}
  catch {storageOK=false}
  if(pageStorageOK)try {
    const copy=JSON.parse(JSON.stringify(state));
    const pending=pageHost().setWidgetState({lobulo:copy});
    pending?.catch?.(()=>{pageStorageOK=false;noteStorage()});
  } catch {pageStorageOK=false}
  noteStorage();
}
function addXP(a,amount){
  const before=a.level;
  a.xp+=amount;
  while(a.level<MAX_LEVEL && a.xp>=threshold(a.level)){
    a.xp-=threshold(a.level);
    a.level++;
  }
  if(a.level===MAX_LEVEL)a.xp=0;
  return a.level-before;
}
function quote(id,a,key){
  const m=missions[key], t=a.talents;
  return {
    seconds:Math.round(m.seconds*(1-.1*t.agility)),
    coins:Math.round(m.coins*(1+.15*t.trade))+(byId[id].affinity===key?6:0),
    xp:Math.round(m.xp*(1+.2*t.memory))
  };
}
function gainMessage(a,levels){
  if(!levels)return '';
  return ` ${a.name} chegou ao nível ${a.level} e ganhou ${levels===1?'1 ponto de talento':levels+' pontos de talento'}.`;
}
function setFlash(message='',error=false){
  flash.textContent=message;
  flash.dataset.tone=error?'error':'good';
  flash.hidden=!message;
}
function go(next,id=null,message=''){
  screen=next;
  if(id)focusId=id;
  setFlash(message);
  render();
  const heading=content.querySelector('h2');
  if(heading){heading.tabIndex=-1;heading.focus();}
}
// Each action reads the current ledger and checks the job's ticket before changing its balance.
function transact(operation){
  function commit(){
    state=readSave();
    const result=operation(state)||{};
    if(!result.error)save();
    if(!hub.hidden){
      if(result.next)go(result.next,result.id,result.message||'');
      else{
        if(result.message||result.error)setFlash(result.error||result.message,!!result.error);
        render();
      }
    }
    syncBadges();
  }
  let locks;
  try{if(storageOK)locks=navigator.locks;}catch{}
  if(!locks){commit();return;}
  let entered=false;
  return locks.request(SAVE_KEY,()=>{entered=true;commit();}).catch(()=>{
    if(!entered){commit();return;}
    if(!hub.hidden)setFlash('Não foi possível registrar a ação. Tente de novo.',true);
  });
}
function action(label,act,id='',key='',css='c-primary',disabled=false,ticket=''){
  return `<button type="button" class="${css}" data-act="${act}" data-id="${id}" data-key="${key}" data-ticket="${ticket}"${disabled?' disabled':''}>${label}</button>`;
}
function heading(title,desc=''){
  return `<div class="crew-section-head"><div><h2>${title}</h2>${desc?`<p>${desc}</p>`:''}</div></div>`;
}
function back(label,act,id=''){return action('← '+label,act,id,'','c-back');}
function empty(title,description,button=''){
  return `<section class="empty-crew">${pixelIcon('team')}<h3>${title}</h3><p>${description}</p>${button?`<div class="panel-actions">${button}</div>`:''}</section>`;
}
function coinChip(value){return `<span class="reward-chip gold"><span class="coin-mark" aria-hidden="true"></span>${value} moedas</span>`;}
function rewards(coins,xp,seconds){
  return `<div class="rewards">${seconds!==undefined?`<span class="reward-chip">${seconds} s</span>`:''}${coinChip(coins)}<span class="reward-chip">${xp} XP</span></div>`;
}
function status(id,a) {
  if(a.job)return isReady(a.job)?'<span class="status-chip ready">Voltou da missão</span>':`<span class="status-chip busy">Em missão · <span data-countdown="${id}">${fmtTime(left(a.job))}</span></span>`;
  return state.escort===id?'<span class="status-chip arena">Na equipe da arena</span>':'<span class="status-chip">Livre</span>';
}
function cardArt(s,level,badge=''){
  return `<div class="dex-art" style="${theme(s)}"><span class="dex-code">${s.code}</span>${portrait(s.id,level)}${badge?`<span class="team-status">${badge}</span>`:''}</div>`;
}
function xpbar(a){
  const maxed=a.level===MAX_LEVEL, pct=maxed?100:Math.floor(100*a.xp/threshold(a.level));
  return `<div class="level-line"><span>Nível ${a.level} · ${rankName(a.level)}</span><span>${maxed?'Nível máximo':`${a.xp}/${threshold(a.level)} XP`}</span></div><div class="xp-track"><i style="width:${pct}%"></i></div>`;
}
function catalog(){
  const initial=!owned().length;
  const cards=species.filter(s=>filter==='Todos'||s.group===filter).map(s=>{
    const a=state.actors[s.id], cta=a?'Ver auxiliar':initial?'Escolher grátis':`Recrutar · ${RECRUIT_COST} moedas`;
    return `<button class="dex-card" data-act="${a?'agent':'create'}" data-id="${s.id}" aria-label="${html(cta+' · '+s.name+' · '+s.label)}">${cardArt(s,a?.level||1)}
      <span class="dex-copy"><span class="dex-name">${html(a?.name||s.name)}</span><span class="dex-virus">${s.label}</span>
      <span class="dex-actions">${cta}<span class="arrow-chip" aria-hidden="true">›</span></span></span></button>`;
  }).join('');
  return heading(initial?'Escolha seu primeiro auxiliar':'Recrutar auxiliares',initial?'O primeiro é grátis. Você escolhe o nome e o talento dele.':`Cada novo integrante custa ${RECRUIT_COST} moedas. Você pode recrutar um de cada vírus.`)+
    `<div class="crew-filters" role="group" aria-label="Filtrar vírus">${groups.map(g=>`<button class="crew-filter" data-act="filter" data-key="${g}" aria-pressed="${filter===g}">${g}</button>`).join('')}</div><div class="collection-grid">${cards}</div>`;
}
function team(){
  const ids=owned();
  if(!ids.length)return heading('Minha equipe')+empty('Quem vai entrar para a equipe?','Escolha entre os 12 mascotes do atlas. O primeiro recrutamento é grátis.',action('Escolher auxiliar','catalog'));
  const cards=ids.map(id=>{
    const a=state.actors[id],s=byId[id],pt=unspent(a);
    return `<article class="team-tile"><button class="team-link" data-act="agent" data-id="${id}" aria-label="Abrir ficha de ${html(a.name)}">
      ${cardArt(s,a.level,status(id,a))}<span class="dex-copy"><span class="dex-name">${html(a.name)}</span><span class="dex-virus">${s.label} · Nível ${a.level}</span>
      <span class="dex-actions">${pt?`${pt} ${pt===1?'ponto de talento':'pontos de talento'}`:'Ver ficha e talentos'} <span aria-hidden="true">›</span></span></span></button>
      ${action(a.job?(isReady(a.job)?'Ver recompensa':'Abrir missão'):'Enviar em missão',a.job?'job':'board',id,'','c-secondary tile-action')}</article>`;
  }).join('');
  return heading('Minha equipe',`${ids.length} de ${species.length} auxiliares recrutados.`)+`<div class="collection-grid">${cards}</div>`;
}
function passport(s,a=null){
  // Future parasite records can list several hosts. Each host has its role, life stage and form.
  // A vector may also be a definitive or intermediate host; keep those roles as separate entries.
  const cycle=s.hostCycle?.map(h=>`<li>${html(h.role)} · ${html(h.host)} · ${html(h.stage)} · ${html(h.form)}</li>`).join('');
  return `<aside class="sheet-panel id-sheet"><div class="profile-art" style="${theme(s)}"><span class="dex-code">${s.code}</span>${portrait(s.id,a?.level||1)}</div>
    <div class="profile-caption">${s.group==='HIV'||s.group==='Dengue'?'':`<div class="identity">${s.group}</div>`}<h3>${s.label}</h3><p class="profile-copy">${s.note}</p>
    ${cycle?`<h4>Hospedeiros e ciclo</h4><ul>${cycle}</ul>`:''}
    <a class="crew-source" href="${html(s.source[0])}" target="_blank" rel="noopener noreferrer">Ficha da fonte · ${s.source[1]}</a>
    <div class="affinity-line">Especialidade no jogo<br>${missions[s.affinity].name} · +6 moedas</div></div></aside>`;
}
function recruit(){
  const s=byId[focusId], price=cost(state), enough=state.coins>=price;
  return back('Voltar ao recrutamento','catalog')+heading(`Recrutar ${s.name}`)+`<div class="crew-detail-grid">${passport(s)}
    <form class="sheet-panel" id="crewRecruitForm"><h3>Personalizar auxiliar</h3>
    <label class="crew-label" for="crewName">Nome do mascote</label><input type="text" id="crewName" name="name" maxlength="20" autocomplete="off" required value="${html(draftName)}">
    <fieldset class="talent-choices"><legend>Escolha o primeiro talento</legend>${Object.entries(talents).map(([k,t])=>`<label class="talent-item"><input type="radio" name="talent" value="${k}" ${k===draftTalent?'checked':''}>${pixelIcon(t.icon)}<span><b>${t.name}</b><small>${t.effect}</small></span></label>`).join('')}</fieldset>
    <div class="panel-actions"><button type="submit" class="c-primary" ${enough?'':'disabled'}>${price?`Recrutar · ${price} moedas`:'Recrutar grátis'}</button></div>
    ${enough?'':`<p class="crew-small">Faltam ${price-state.coins} moedas. Sua equipe pode consegui-las em missões.</p>`}</form></div>`;
}
function profile(){
  const s=byId[focusId],a=state.actors[focusId],pt=unspent(a);
  const intro=a.completed===1?'1 missão concluída':`${a.completed} missões concluídas`;
  const training=Object.entries(talents).map(([key,t])=>{
    const n=a.talents[key], add=pt>0&&n<3;
    return `<div class="talent-item">${pixelIcon(t.icon)}<span><b>${t.name}</b><small>${t.effect}</small></span><span class="tail talent-readout">${n}/3</span>
      ${add?`<button class="talent-plus" type="button" data-act="train" data-id="${s.id}" data-key="${key}" aria-label="Aplicar um ponto em ${t.name}">+</button>`:''}</div>`;
  }).join('');
  let escort;
  if(state.escort===s.id){escort=a.job?'Assume a coleta na arena depois que você receber a recompensa.':`Acompanha o seu vírus e amplia o alcance de coleta em ${12+3*a.level} unidades.`;}
  else{escort='Quando está livre, pode acompanhar o seu vírus para recolher fragmentos de mais longe.';}
  return back('Minha equipe','team')+heading(html(a.name),intro)+`<div class="crew-detail-grid">${passport(s,a)}<section class="sheet-panel">
    ${xpbar(a)}<div class="panel-actions">${status(s.id,a)}${action(a.job?'Abrir missão':'Escolher missão',a.job?'job':'board',s.id)}</div>
    <div class="sheet-segment"><h3>Talentos</h3><p class="crew-small">${pt?`${pt} ${pt===1?'ponto disponível':'pontos disponíveis'}. Escolha onde investir.`:a.level===MAX_LEVEL?'Você distribuiu todos os pontos deste auxiliar.':'Cada novo nível libera um ponto para distribuir.'}</p>
    <div class="talent-tiles">${training}</div>
    ${a.level<MAX_LEVEL?`<div class="panel-actions">${action(`Treino de 20 XP · ${LESSON_COST} moedas`,'lesson',s.id,'','c-secondary',state.coins<LESSON_COST||!!a.job)}</div>`:''}
    ${a.level<MAX_LEVEL&&(a.job||state.coins<LESSON_COST)?`<p class="crew-small">${a.job?'O treino fica disponível quando o auxiliar volta à base.':`Faltam ${LESSON_COST-state.coins} moedas para o treino.`}</p>`:''}</div>
    <div class="sheet-segment"><h3>Companheiro de arena</h3><p class="crew-small">${escort}</p>
    ${state.escort!==s.id&&!a.job?`<div class="panel-actions">${action('Levar para a arena','escort',s.id,'','c-secondary')}</div>`:''}</div>
    </section></div>`;
}
function jobList(ids){
  if(!ids.length)return '';
  return `<h3>Missões da equipe</h3><div class="job-list">${ids.map(id=>{
    const a=state.actors[id],j=a.job;
    return `<div class="job-row" style="${theme(byId[id])}">${portrait(id,a.level)}<div class="slot-text"><b>${html(a.name)}</b><small>${missions[j.kind].name} · ${isReady(j)?'Recompensa pronta':`<span data-countdown="${id}">${fmtTime(left(j))}</span>`}</small>
    <div class="time-track"><i data-progress="${id}"></i></div></div>${action(isReady(j)?'Ver recompensa':'Abrir missão','job',id,'','c-secondary')}</div>`;
  }).join('')}</div>`;
}
function board(){
  const ids=owned(),busy=ids.filter(id=>state.actors[id].job),idle=ids.filter(id=>!state.actors[id].job);
  let out=heading('Quadro de missões','Cada auxiliar pode fazer uma missão por vez. Sua equipe pode trabalhar em paralelo.')+jobList(busy);
  if(!ids.length)return out+empty('A primeira missão espera por você','Recrute um auxiliar para assumir o Correio do atlas.',action('Recrutar grátis','catalog'));
  if(!idle.length)return out+empty('Equipe em campo','Você pode acompanhar uma missão acima ou recrutar outro auxiliar.',action('Ver recrutamento','catalog','','','c-secondary'));
  if(!idle.includes(dispatchId))dispatchId=idle[0];
  const a=state.actors[dispatchId], s=byId[dispatchId];
  out+=`<div class="dispatch-picker"><label for="crewDispatch">Quem vai em missão?</label><select id="crewDispatch">${idle.map(id=>`<option value="${id}" ${id===dispatchId?'selected':''}>${html(state.actors[id].name)} · Nível ${state.actors[id].level}</option>`).join('')}</select></div>`;
  out+=`<div class="mission-grid">${Object.entries(missions).map(([key,m])=>{
    const reward=quote(s.id,a,key), locked=a.level<m.level;
    return `<article class="mission-tile"><div class="mission-top"><div class="icon-tile">${pixelIcon(m.icon)}</div><h3>${m.name}</h3></div>
      <p>${m.desc}</p>${rewards(reward.coins,reward.xp,reward.seconds)}
      ${s.affinity===key?'<span class="crew-small">Inclui +6 moedas de especialidade.</span>':''}
      ${action(locked?'Libera no nível '+m.level:'Enviar '+html(a.name),'send',s.id,key,locked?'c-secondary':'c-primary',locked)}</article>`;
  }).join('')}</div>`;
  if(state.escort===s.id)out+=`<p class="crew-small">${html(a.name)} sai da arena durante a missão e volta quando você recebe a recompensa.</p>`;
  return out;
}
function assignment(){
  const s=byId[focusId],a=state.actors[focusId],j=a.job,m=missions[j.kind],ready=isReady(j);
  const written=j.format==='short' ? s.writtenQuiz[j.question] : null;
  const answered=Number.isInteger(j.answer),correct=j.answer===0;
  let prompt,answerKey,explanation,controls;
  if(written){
    prompt=written.q;
    answerKey=atlasQuiz.solution(written);
    explanation=written.note;
    controls=answered?'':'<div id="missionAnswer"></div>';
  }else{
    const [question,answers,note]=s.quiz[j.question];
    prompt=question;answerKey=answers[0];explanation=note;
    const options=j.order.map(n=>{
      const mark=answered?(n===0?' ✓':n===j.answer?' ×':''):'';
      const cl=answered?(n===0?' correct':n===j.answer?' wrong':''):'';
      return action(html(answers[n])+mark,'answer',s.id,String(n),'quiz-option'+cl,answered,j.ticket);
    });
    controls='<div class="quiz-options">'+options.join('')+'</div>';
  }
  const coins=j.coins+(correct?8:0),xp=j.xp+(correct?6:0);
  return back('Quadro de missões','missions')+heading(m.name,`${html(a.name)} · ${s.label}`)+`<div class="crew-detail-grid">${passport(s,a)}
    <section class="sheet-panel"><h3>${ready?'Seu auxiliar voltou!':'Missão em andamento'}</h3>
    <div class="route-card"><div class="reward-line"><b>${ready?'Entrega concluída':'Tempo até o retorno'}</b><span class="job-deadline" data-countdown="${s.id}">${fmtTime(left(j))}</span></div>
    <div class="time-track"><i data-progress="${s.id}"></i></div><p class="crew-small">${ready?'Receba a recompensa para liberar o auxiliar.':(storageOK||pageStorageOK?'O relógio continua rodando enquanto você joga ou fecha a página.':'O relógio continua rodando enquanto a página está aberta.')}</p></div>
    ${rewards(coins,xp)}${ready?action('Receber recompensa','collect',s.id,'','c-primary',false,j.ticket):action('Voltar ao quadro','missions','','','c-secondary')}
    <div class="sheet-segment"><h3>Pergunta bônus</h3><p class="crew-small">Um acerto antes do resgate vale +8 moedas e +6 XP.</p><p><b>${html(prompt)}</b></p>
    ${controls}${answered?`<div class="quiz-review"><b>${correct?'Acertou! Bônus incluído.':html(answerKey)}</b> ${html(explanation)}</div>`:''}</div></section></div>`;
}

function currentReady(){
  return owned().filter(id=>state.actors[id].job && isReady(state.actors[id].job)).join('|');
}
function syncBadges(){
  const total=owned().length, running=owned().filter(id=>state.actors[id].job).length;
  $('crewCoins').textContent=state.coins;
  $('crewSize').textContent=total;
  $('crewJobs').textContent=running;
  $('crewJobs').hidden=!running;
  const ready=!!currentReady();
  if(!total)$('crewLead').textContent='Escolha um mascote viral para acompanhar você na arena ou sair em missões por moedas e experiência.';
  else if(ready)$('crewLead').textContent='Tem auxiliar de volta à base. Abra a missão para conferir a resposta e receber sua recompensa.';
  else if(running)$('crewLead').textContent=running===1?'Um auxiliar está em missão. Você pode voltar à arena enquanto ele trabalha.':running+' auxiliares estão em missão. Você pode voltar à arena enquanto eles trabalham.';
  else $('crewLead').textContent='Sua equipe está na base. Escolha quem vai à arena e quem vai sair em missão.';
  $('crewHudReady').hidden=!ready;
  $('crewHud').setAttribute('aria-label',ready?'Abrir base dos auxiliares, recompensa pronta':'Abrir base dos auxiliares');
  scheduleTick();
}
function refreshClocks(){
  for(const el of content.querySelectorAll('[data-countdown]')){
    const j=state.actors[el.dataset.countdown]?.job;
    if(j)el.textContent=fmtTime(left(j));
  }
  for(const el of content.querySelectorAll('[data-progress]')){
    const j=state.actors[el.dataset.progress]?.job;
    if(j)el.style.width=Math.min(100,Math.max(0,(Date.now()-j.started)/(j.ends-j.started)*100))+'%';
  }
}
function render(){
  if(hub.hidden)return;
  if(screen==='create'&&state.actors[focusId])screen='agent';
  if(['agent','job'].includes(screen)&&!state.actors[focusId])screen='team';
  if(screen==='job'&&!state.actors[focusId].job)screen='agent';
  const tab={create:'catalog',agent:'team',job:'missions'}[screen]||screen;
  hub.classList.toggle('is-detail',screen!==tab);
  for(const b of hub.querySelectorAll('[data-view]')){
    if(b.dataset.view===tab)b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  }
  noteStorage();
  $('crewReturnLabel').textContent={intro:'Ir para a arena',play:'Voltar à partida',pause:'Voltar à pausa',end:'Ver resultado'}[origin]||'Ir para a arena';
  $('crewReturnShort').textContent={intro:'Arena',play:'Voltar',pause:'Voltar',end:'Resultado'}[origin]||'Arena';
  const previousForm=content.querySelector('#missionAnswer form');
  const previousFocus=document.activeElement;
  content.innerHTML=({catalog,team,missions:board,create:recruit,agent:profile,job:assignment})[screen]();
  const slot=$('missionAnswer');
  if(slot){
    const id=focusId,job=state.actors[id].job;
    if(previousForm?.dataset.ticket===job.ticket){
      slot.append(previousForm);
      if(previousForm.contains(previousFocus))previousFocus.focus({preventScroll:true});
    }else{
      const question=byId[id].writtenQuiz[job.question];
      const form=atlasQuiz.writtenForm(question,marks=>recordAnswer(id,job.ticket,marks.every(Boolean)?0:1));
      form.dataset.ticket=job.ticket;
      slot.append(form);
    }
  }
  syncBadges();refreshClocks();
  readyMark=currentReady();
}
let missionTimer=null;
function scheduleTick(){
  if(missionTimer!==null){clearTimeout(missionTimer);missionTimer=null}
  if(document.hidden)return;
  const active=owned().map(id=>state.actors[id].job).filter(j=>j&&!isReady(j));
  if(active.length){
    const delay=hub.hidden?Math.max(1,Math.min(...active.map(j=>j.ends))-Date.now()):500;
    missionTimer=setTimeout(tick,delay);
  }
}
function tick(){
  const next=currentReady();
  if(next!==readyMark){
    readyMark=next;syncBadges();
    if(!hub.hidden&&['missions','job','team','agent'].includes(screen))render();
  }
  if(!hub.hidden)refreshClocks();
  scheduleTick();
}
function open(initial=false){
  if(!hub.hidden||S?.phase==='level'||S?.phase==='crest')return;
  earlierFocus=document.activeElement;
  origin=S?.phase||'intro';
  if(S?.phase==='play')S.phase='base';
  clearInput();
  state=readSave();
  screen=owned().length?'team':'catalog';
  $('app').hidden=true;hub.hidden=false;
  setFlash();render();syncArena();
  if(!initial)$('crewReturn').focus();
}
function close(){
  if(hub.hidden)return;
  hub.hidden=true;$('app').hidden=false;
  if(S?.phase==='base')S.phase='play';
  clearInput();syncArena();
  if(origin==='intro')renderIntroduction();
  const target=origin==='intro'?$('startBtn'):(earlierFocus?.isConnected?earlierFocus:$('crewHud'));
  target?.focus();
  scheduleTick();
}
function makeTicket(){
  if(globalThis.crypto?.randomUUID)return crypto.randomUUID();
  return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
}
function dispatch(id,key){
  transact(data=>{
    const a=data.actors[id], m=missions[key];
    if(!a||a.job||!m||a.level<m.level)return {error:'Esse auxiliar já está ocupado ou ainda precisa subir de nível.'};
    const q=quote(id,a,key),now=Date.now(),species=byId[id];
    const pool=species.writtenQuiz??species.quiz;
    const question=a.nextQuestion%pool.length;
    a.job={ticket:makeTicket(),kind:key,started:now,ends:now+q.seconds*1000,coins:q.coins,xp:q.xp,question,answer:null};
    if(species.writtenQuiz)a.job.format='short';
    else a.job.order=atlasQuiz.shuffled(pool[question][1].keys());
    a.nextQuestion=(question+1)%pool.length;
    return {next:'job',id};
  });
}
function recordAnswer(id,ticket,index){
  transact(data=>{
    const j=data.actors[id]?.job;
    if(!j||j.ticket!==ticket||j.answer!==null)return {error:'Essa pergunta já foi encerrada.'};
    if(!(j.format==='short'?[0,1]:j.order).includes(index))return {error:'Resposta inválida.'};
    j.answer=index;
    return {message:index===0?'Resposta certa! O bônus já faz parte da recompensa.':'Você registrou sua resposta. Confira o comentário da ficha.'};
  });
}
function collect(id,ticket){
  transact(data=>{
    const a=data.actors[id],j=a?.job;
    if(!j||j.ticket!==ticket||!isReady(j))return {error:'A recompensa já foi recebida ou a missão ainda está em andamento.'};
    const bonus=j.answer===0, coins=j.coins+(bonus?8:0),xp=j.xp+(bonus?6:0);
    data.coins+=coins;
    const levels=addXP(a,xp);
    a.completed++;a.job=null;
    return {next:'agent',id,message:`Missão concluída! +${coins} moedas e +${xp} XP para ${a.name}.`+gainMessage(a,levels)};
  });
}
function newActor(){
  const id=focusId, name=validName(draftName), t=draftTalent;
  if(!name||!talents[t]){setFlash('Escolha um nome e um talento para seu auxiliar.',true);$('crewName')?.focus();return;}
  transact(data=>{
    const price=cost(data);
    if(data.actors[id])return {next:'agent',id,message:'Esse auxiliar já faz parte da equipe.'};
    if(data.coins<price)return {error:`Você precisa de ${price} moedas para recrutar.`};
    const skills={agility:0,memory:0,trade:0};skills[t]=1;
    data.actors[id]={name,level:1,xp:0,talents:skills,completed:0,nextQuestion:Math.floor(Math.random()*(byId[id].writtenQuiz??byId[id].quiz).length),job:null};
    data.coins-=price;
    if(!data.escort)data.escort=id;
    return {next:'agent',id,message:`${name} entrou na equipe com 1 ponto em ${talents[t].name.toLowerCase()}.`};
  });
}
function invest(id,key){
  transact(data=>{
    const a=data.actors[id];
    if(!a||!talents[key]||unspent(a)<1||a.talents[key]>=3)return {error:'Este ponto de talento já foi usado.'};
    a.talents[key]++;
    return {message:`${talents[key].name} de ${a.name} subiu para ${a.talents[key]}/3. O novo valor vale na próxima missão.`};
  });
}
function lesson(id){
  transact(data=>{
    const a=data.actors[id];
    if(!a||a.job||a.level>=MAX_LEVEL||data.coins<LESSON_COST)return {error:'Para treinar, o auxiliar precisa estar livre, abaixo do nível máximo, e a equipe precisa de 30 moedas.'};
    data.coins-=LESSON_COST;
    const levels=addXP(a,20);
    return {message:`Treino concluído. ${a.name} ganhou 20 XP.`+gainMessage(a,levels)};
  });
}
function setEscort(id){
  transact(data=>{
    if(!data.actors[id]||data.actors[id].job)return {error:'O auxiliar ainda está em missão.'};
    data.escort=id;
    return {message:`${data.actors[id].name} vai acompanhar você na arena.`};
  });
}
function escort(){
  if(!Object.hasOwn(byId,state.escort))return null;
  const a=state.actors[state.escort];
  return a&&!a.job?a:null;
}
let escoltaVisual = null;
function updateEscort(dt){
  if(!escort()){
   escoltaVisual=null;
   return;
  }
  const p=S.p,id=state.escort;
  const {rastroX,rastroY}=p.locomocao;
  const alvoX=p.x-rastroX*36-rastroY*19;
  const alvoY=p.y-rastroY*36+rastroX*19;
  if(escoltaVisual?.jogador!==p||escoltaVisual.id!==id||escoltaVisual.arena!==S.step){
   escoltaVisual={id,jogador:p,arena:S.step,x:alvoX,y:alvoY,r:12,locomocao:criarLocomocao(),coletaEm:-2};
   respiratory.confine(escoltaVisual,room());
   return;
  }
  const ator=escoltaVisual;
  const {x,y}=ator;
  const distanciaAoAlvo=Math.hypot(alvoX-x,alvoY-y);
  const passo=distanciaAoAlvo<.18 ? 1 : -Math.expm1(-dt*12);
  ator.x+=(alvoX-x)*passo;
  ator.y+=(alvoY-y)*passo;
  respiratory.confine(ator,room());
  atualizarLocomocao(ator.locomocao,ator.x-x,ator.y-y,dt,{
   comprimento:arenaArt.auxiliares[id].passada,velocidade:160,reduzido:reduce
  });
}
function signalEscort(){
  if(escoltaVisual&&S.clock-escoltaVisual.coletaEm>.15)escoltaVisual.coletaEm=S.clock;
}
function drawEscort(){
  const a=escort();
  if(!a||S.phase==='intro')return;
  const id=state.escort;
  if(escoltaVisual?.jogador!==S.p||escoltaVisual.id!==id||escoltaVisual.arena!==S.step)updateEscort(0);
  const coleta=arenaArt.intensidadeColeta(S.clock,escoltaVisual.coletaEm);
  drawAlly(id,a.level,escoltaVisual,12,coleta);
}

function drawAlly(id,level,{x,y,locomocao},radius,coleta=0){
  const pose=arenaArt.poseAuxiliar(id,S.clock,locomocao.intensidade,locomocao.lado,reduce,locomocao,{coleta});
  arenaArt.drawActor(ctx,spriteCanvas(byId[id],level),x,y,radius,pose);
}
hub.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button||button.disabled)return;
  if(button.dataset.view){go(button.dataset.view);return;}
  const {act,id,key,ticket}=button.dataset;
  if(['catalog','team','missions','agent','job'].includes(act)){go(act,id);return;}
  switch(act){
    case 'filter':
      filter=key;setFlash();render();
      content.querySelector('.crew-filter[aria-pressed=true]')?.focus({preventScroll:true});break;
    case 'create':
      draftName=byId[id].name;draftTalent={correio:'agility',arquivo:'memory',casos:'memory',colecao:'trade'}[byId[id].affinity];
      go('create',id);break;
    case 'board':dispatchId=id;go('missions');break;
    case 'send':dispatch(id,key);break;
    case 'answer':recordAnswer(id,ticket,Number(key));break;
    case 'collect':collect(id,ticket);break;
    case 'train':invest(id,key);break;
    case 'lesson':lesson(id);break;
    case 'escort':setEscort(id);break;
  }
});
hub.addEventListener('input',e=>{if(e.target.id==='crewName')draftName=e.target.value;});
hub.addEventListener('change',e=>{
  if(e.target.name==='talent')draftTalent=e.target.value;
  if(e.target.id==='crewDispatch'){dispatchId=e.target.value;setFlash();render();$('crewDispatch')?.focus({preventScroll:true});}
});
hub.addEventListener('submit',e=>{if(e.target.id==='crewRecruitForm'){e.preventDefault();newActor();}});
$('crewReturn').addEventListener('click',close);
for(const id of ['crewHud','crewIntro','crewPause','crewEnd'])$(id).addEventListener('click',()=>open());
document.addEventListener('keydown',e=>{
  if(hub.hidden)return;
  if(e.key==='Escape'){e.preventDefault();close();e.stopPropagation();}
});
window.addEventListener('storage',e=>{
  if(e.key===SAVE_KEY){state=readSave();if(!hub.hidden)render();else syncBadges();}
});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){state=readSave();tick();if(!hub.hidden)render()}
  else scheduleTick();
});
window.addEventListener('openai:set_globals',event=>{
  pageStorageOK=typeof pageHost()?.setWidgetState==='function';
  const received=event.detail?.globals?.widgetState?.lobulo??pageHost()?.widgetState?.lobulo;
  if(validSave(received)&&(received.revision||0)>(state.revision||0)){
    state=JSON.parse(JSON.stringify(received));
    if(!hub.hidden)render();else syncBadges();
  }
  noteStorage();
});
// A base pode ser aberta enquanto o atlas baixa. Troque só as imagens já montadas,
// preservando nome digitado, questão, foco e rolagem do jogador.
globalThis.AtlasElenco?.pronto.then(pronto=>{
 if(!pronto)return;
 bodyCache.clear();
 spriteCache.clear();
 for(const img of hub.querySelectorAll('img[data-auxiliar]')){
  img.src=portraitUrl(img.dataset.auxiliar,Number(img.dataset.nivel));
 }
});
state=readSave();
return {open,isOpen:()=>!hub.hidden,drawEscort,drawAlly,updateEscort,signalEscort,extraReach:()=>{const a=escort();return a?12+3*a.level:0;},
  fusionsFound:()=>Array.isArray(state.fusions)?state.fusions.filter(id=>Object.hasOwn(FUSIONS,id)):[],
  discoverFusion:id=>transact(data=>{
    const found=Array.isArray(data.fusions)?data.fusions:[];
    if(!found.includes(id))data.fusions=[...found,id];
  }),
  rewardAnswer:()=>transact(data=>{data.coins+=4;}),
  rewardCoins:amount=>transact(data=>{data.coins+=amount;})};
})();

window.addEventListener('keydown',event=>{
 if(!crew.isOpen()&&S?.phase==='play'&&event.key?.toLowerCase()==='e'&&(S.fusions.has('eco')||S.treino?.corte?.capsula)){
  event.preventDefault();if(!event.repeat)armSuper();
 }
});
document.addEventListener('visibilitychange',()=>{
 if(S?.phase==='travel'||S?.phase==='crest'){
  if(document.hidden)stopFrames();else syncArena();
 }else if(document.hidden)pauseGame();
 else if(treino&&S?.phase==='play')syncArena();
});
$('startBtn').addEventListener('click',startRun);
$('hepaticLabBtn').addEventListener('click',showHepaticLab);
$('hepaticLabBack').addEventListener('click',()=>{showIntro();$('hepaticLabBtn').focus();});
$('hepaticLabExit').addEventListener('click',showHepaticLab);
$('againBtn').addEventListener('click',showIntro);
$('contBtn').addEventListener('click',continueRun);
$('equipPreview').addEventListener('click',equipCrest);
$('reviewBtn').addEventListener('click',reviewTrait);
$('practiceBtn').addEventListener('click',practice);
$('leavePractice').addEventListener('click',leavePractice);
$('resumeBtn').addEventListener('click',resume);
$('restartBtn').addEventListener('click',()=>S?.treino?.corte?iniciarTreino():S?.hepatic?.lab?startHepaticLab(S.hepatic.lab.id):showIntro());
$('pauseBtn').addEventListener('click',()=>{if(S?.phase==='pause')resume();else pauseGame();});
$('dashBtn').addEventListener('click',()=>{
 dash();
 if(S?.phase==='play')cv.focus({preventScroll:true});
});
$('superBtn').addEventListener('click',()=>{
 armSuper();
 if(S?.phase==='play')cv.focus({preventScroll:true});
});

function stopFrames() {
 if(frameId!==null){cancelAnimationFrame(frameId);frameId=null;}
 if(stopObservingSize){stopObservingSize();stopObservingSize=null;}
 if(cv.width>1||cv.height>1){cv.width=1;cv.height=1;}
 if((!S||document.hidden)&&mapCache.width>1){mapCache.width=mapCache.height=1;mapDirty=true;}
}

function syncArena() {
 const phase=S?.phase||'intro';
 stage.dataset.phase=phase;
 if(!animatedPhase(phase)||crew.isOpen()||document.hidden) {
  stopFrames();
  if(S)hud();
  return;
 }
 try{
  if(!ctx)ctx=cv.getContext('2d');
  if(!ctx||!resize())throw new Error('Canvas 2D unavailable');
 }catch{
  stopFrames();S=null;setPanel('intro');
  $('arenaNotice').textContent='A arena não abriu neste navegador. A base e as missões continuam disponíveis.';
  $('arenaNotice').hidden=false;
  return;
 }
 if(!stopObservingSize)stopObservingSize=observeArenaSize(stage,()=>{
  if(S&&animatedPhase(S.phase)&&resize())draw();
 });
 lastHud='';
 if(frameId===null){
  lastFrame=performance.now();
  nextFrameAt=lastFrame+FRAME_MS;
  draw();hud();frameId=requestAnimationFrame(frame);
 }
}

function frame(time) {
 frameId=null;
 if(!S||!animatedPhase(S.phase)||crew.isOpen()||document.hidden){syncArena();return;}
 if(time>=nextFrameAt-.25) {
  const dt=Math.min((time-lastFrame)/1000,.067);lastFrame=time;
  nextFrameAt=Math.max(nextFrameAt+FRAME_MS,time);
  if(S.phase==='travel')travel(dt);
  else if(S.phase==='crest')advanceCrest(dt);
  else if(arteDoJogadorInfluenza()==='pronta')update(dt);
  if(!S||!animatedPhase(S.phase))return;
  if(S.clock>=toastUntil)$('toast').classList.remove('show');
  draw();hud();
 }
 if(frameId===null)frameId=requestAnimationFrame(frame);
}
terrain.addEventListener('load',makeRoutePreview);
roomAtlas.addEventListener('load',()=>{
 if(!S)return;
 makeRoom();
 if(frameId!==null)draw();
});
hepaticAtlas.addEventListener('load',()=>{
 if(S?.hepatic){makeRoom();if(frameId!==null)draw();}
});
mouthTerrain.addEventListener('load',()=>{
 if(S?.chapter===trichurisChapter){makeRoom();if(frameId!==null)draw();}
});
parasiteAtlas.addEventListener('load',()=>{
 makeParasitePreview();
 if(S?.parasite){makeRoom();if(frameId!==null)draw();}
});

function fillSelect(select,choices) {
 for(const [key,value] of Object.entries(choices)){
  const option=document.createElement('option');
  option.value=key;option.textContent=value.name;select.append(option);
 }
}

function updateKit() {
 const morph=chapterMorph(),stats=chapterStats(selectedChapter,morph),parasite=isParasiteChapter(selectedChapter);
 const oocisto=selectedChapter===toxoplasmoseChapter;
 const tutorial=selectedChapter===trichurisChapter;
 const armor=stats.damageTaken<1?' · recebe 6% menos dano':'';
 $('morphStats').textContent=(stats.note?stats.note+' ':'')+stats.hp+' de integridade · '+stats.attack+
  ' de dano · velocidade '+stats.speed+' · recarga do dash '+stats.cooldown.toLocaleString('pt-BR')+' s'+armor;
 const profile=arenaReplication.profiles[startingMorph.replication];
 const count=profile.capacity===1?'1 eco por '+profile.duration+' s':
  'Até '+profile.capacity+' ecos por '+profile.duration+' s cada';
 const parasiteHint=tutorial?'O ovo permanece inteiro durante a passagem pela boca.':
  oocisto?'Após cada arena de solo, escolha entre cinco desenvolvimentos sorteados.':
  'Ovo no ambiente · evolua ao concluir cada arena.';
 $('replicationNote').textContent=parasite?parasiteHint:count+'. Um aliado a cada '+arenaReplication.cost+' fragmentos.';
 $('controlsHelp').textContent=tutorial?
  'Arraste à esquerda para mover ou use WASD ou as setas. Espaço ou o botão Dash ativa a esquiva.':
  atlasControls.instructions(startingMorph.control);
 paintPortrait($('virusPortrait'),parasite?{parasite:true,trichuris:tutorial,fase:0,oocisto,ovo:eggLook}:{morph,vsr:selectedChapter.id==='vsr',hepatic:selectedChapter===hepaticChapter});
 if(oocisto){
  for(const canvas of $('toxoplasmoseForms').querySelectorAll('canvas')){
   desenharPreviaToxo(canvas,Number(canvas.dataset.form));
  }
 }
}

function setupEggLooks() {
 for(const input of $('eggLooks').querySelectorAll('input')){
  const canvas=input.closest('label').querySelector('canvas');
  paintPortrait(canvas,{parasite:true,fase:0,ovo:input.value});
  input.addEventListener('change',()=>{
   eggLook=input.value;
   updateKit();
  });
 }
}

const MORPH_SAVE=atlasControls.MORPH_SAVE;
function saveMorphology() {
 try{localStorage.setItem(MORPH_SAVE,JSON.stringify(startingMorph));}catch{}
}

function setupMorphology() {
 let saved=null;
 try{saved=JSON.parse(localStorage.getItem(MORPH_SAVE));}catch{}
 const fields=[
  ['genome','genomeSelect',viralMorphology.genomes],['body','bodySelect',viralMorphology.bodies],
  ['face','faceSelect',viralMorphology.faces],['surface','surfaceSelect',viralMorphology.appendages],
  ['replication','replicationSelect',arenaReplication.profiles],
  ['control','controlSelect',viralMorphology.controls]
 ];
 for(const [key,id,choices] of fields){
  const control=$(id);fillSelect(control,choices);
  if(saved&&Object.hasOwn(choices,saved[key]))startingMorph[key]=saved[key];
  control.value=startingMorph[key];
  control.addEventListener('change',()=>{startingMorph[key]=control.value;saveMorphology();updateKit();});
 }
 const pause=$('pauseControl');fillSelect(pause,viralMorphology.controls);
 pause.addEventListener('change',()=>{
  if(S?.phase!=='pause')return;
  S.control=pause.value;startingMorph.control=pause.value;
  $('controlSelect').value=pause.value;saveMorphology();updateKit();clearInput();
 });
 updateKit();
}

if(treino){
 root.dataset.treino='ativo';
 $('hud').querySelector('.day small').textContent='Controlando';
 $('restartBtn').textContent='Reiniciar teste';
 const golpe=document.createElement('button');
 golpe.type='button';golpe.id='btnGolpeTreino';golpe.className='arena-base-button';
 golpe.textContent='Testar defesa';golpe.title='Emitir um impacto de 20 após o aviso no chão';
 golpe.addEventListener('click',pedirGolpeTreino);
 $('pauseBtn').before(golpe);
 $('integrityLabel').textContent='Integridade';
 const atacar=document.createElement('button');
 atacar.type='button';atacar.id='atacarTreino';atacar.textContent='Atacar';
 atacar.addEventListener('click',()=>{
  if(S?.phase!=='play')return;
  S.tapUntil=S.clock+atlasControls.TAP_SECONDS;cv.focus({preventScroll:true});
 });
 $('arenaActions').prepend(atacar);
 const modo=$('pauseControl');fillSelect(modo,viralMorphology.controls);
 modo.addEventListener('change',()=>{if(S?.phase==='pause'){S.control=modo.value;clearInput();}});
 iniciarTreino();
 atualizarAvisoDeArte();
}else{
 makeRoutePreview();makeParasitePreview();
 setupMorphology();setupEggLooks();setupGuide();setupCourses();showIntro();
 if(selectedChapter===hepaticChapter){
  const evolution=parametrosTreino.get('evolucao');
  if(hepaticLabTraits.includes(evolution))startHepaticLab(evolution);
  else if(parametrosTreino.get('bancada')==='1')showHepaticLab();
 }
}
oocistoAtlas.addEventListener('load',()=>{if(!S)updateKit();});
globalThis.AtlasElenco?.pronto.then(pronto=>{
 aguardandoElenco=false;
 if(pronto)for(const [canvas,look] of retratosElenco){
  if(canvas.isConnected!==false)paintPortrait(canvas,look);
 }
 retratosElenco.clear();
});
carregarInfluenza().then(modelo=>{
 influenzaRig=new Personagem2D(modelo);
 atualizarAvisoDeArte();
 for(const [canvas,look] of pendingPortraits)paintPortrait(canvas,look);
 pendingPortraits.clear();
}).catch(()=>{
 influenzaFalhou=true;
 atualizarAvisoDeArte();
 pendingPortraits.clear();
});
}
