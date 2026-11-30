import { tracosCorteMucosa } from './elenco-personagens.js';
import { evolucoesCorteMucosa } from './corte-mucosa.js';

// As chaves são compartilhadas pelos links diretos da sala e pelo estúdio.
const toxo = (nome, forma = null, extras = {}) => ({ capitulo:'toxoplasmose', nome, forma, ...extras });
const ovo = (nome, fase, extras = {}) => ({ capitulo:'toxocara', nome, fase, ...extras });
const gripe = (nome, crista) => ({ capitulo:'influenza', nome, crista });
const personagens = {
 gato:toxo('Gato final', 'oocisto-ii', {gato:'final'}),
 'gato-base':toxo('Gato', null, {gato:'base'}),
 'oocisto-base':toxo('Oocisto · corpo-base'),
 'oocisto-i':toxo('Oocisto I', 'oocisto-i'),
 'oocisto-ii':toxo('Oocisto II', 'oocisto-ii'),
 crescente:toxo('Oocisto com Crescente', 'oocisto-ii', {arma:'crescente'}),
 laser:toxo('Oocisto com olho laser', 'oocisto-ii', {arma:'laser'}),
 toxocara:ovo('Ovo · olhos pequenos',0),
 'ovo-original':ovo('Ovo · olhar original',0,{ovo:'a'}),
 'ovo-fosco':ovo('Ovo · sem olhos',0,{ovo:'c'}),
 'ovo-larvado':ovo('Ovo com larva',1),
 larva:ovo('Larva',2),
 'larva-folha':ovo('Larva com Casca de folha',2,{adaptacao:'folha'}),
 'larva-sulco':ovo('Larva com Trilha do sulco',2,{adaptacao:'sulco'}),
 'ovo-trichuris':{capitulo:'trichuris',nome:'Trichuris · ovo embrionado'},
 influenza:gripe('Estilete I · Broto','base'), jade:gripe('Estilete II · Lâmina','jade'),
 expansao:gripe('Estilete III · Talho','expansao'), coral:gripe('Estilete IV · Serrilha','coral'),
 vsr:{capitulo:'vsr',nome:'VSR'}, confluencia:{capitulo:'vsr',nome:'VSR com Confluência',confluencia:true}
};

export function lerTreinoCampanha(parametros) {
 const id=parametros.get('treino');
 const traco=tracosCorteMucosa.get(id);
 const mira=parametros.get('mira')==='auto'?'auto':'manual';
 if(traco) {
  const equipadas=(parametros.get('corteEvolucoes')??'').split(',');
  const corte=Object.fromEntries(evolucoesCorteMucosa.map(([chave])=>[chave,Boolean(traco.capsula)&&equipadas.includes(chave)]));
  return toxo(traco.nome,null,{mira,corte:{capsula:traco.capsula,...corte}});
 }
 const chave=id==='oocisto'?'oocisto-ii':id;
 if(!Object.hasOwn(personagens,chave))return null;
 const preset={...personagens[chave],mira};
 if(preset.capitulo==='influenza'){
  const fusao=parametros.get('ressonancia')==='1',base=preset.crista==='base';
  const proteina=id=>fusao||(parametros.has(id)?parametros.get(id)==='1':!base);
  return {...preset,ha:proteina('ha'),na:proteina('na'),ressonancia:fusao,eco:parametros.get('eco')==='1'};
 }
 if(preset.capitulo==='vsr'&&parametros.has('confluencia'))return {...preset,confluencia:parametros.get('confluencia')==='1'};
 if(preset.capitulo==='toxocara'&&preset.fase===2){
  const id=parametros.get('companheiro');
  return {...preset,companheiro:['farejo','broto'].includes(id)?id:null};
 }
 if(preset.capitulo!=='toxoplasmose')return preset;
 const arma=parametros.get('arma');
 return {...preset,arma:['laser','crescente','patada','disparo'].includes(arma)?arma:preset.arma,
  asas:parametros.get('asas')==='1',manto:parametros.get('manto')==='1',pulso:parametros.get('pulso')==='1'};
}

const apoios=[[52,380],[-101,316],[127,447]];
export function criarAlvosTreino(ator) {
 return apoios.map(([x,y])=>({...ator('cell',x,y),hp:80,max:80,retornaEm:0}));
}

// Um alvo permanece no mesmo apoio durante a recuperação. O motor só permite
// colisões com hp positivo, inclusive quando um laser atravessa o apoio vazio.
export function reporAlvosTreino(inimigos,tempo) {
 for(const alvo of inimigos){
  if(alvo.hp<=0&&alvo.retornaEm<=tempo){alvo.hp=alvo.max;alvo.hitAt=-1;}
 }
}

export function desenharAlvoTreino(g,alvo,tempo) {
 const {x,y,hp,max}=alvo;
 g.save();g.translate(x,y);
 g.fillStyle='rgba(28,20,32,.38)';
 g.beginPath();g.ellipse(0,12,16,4,0,0,Math.PI*2);g.fill();
 if(hp>0){
  const impacto=Math.max(0,1-(tempo-alvo.hitAt)/.15);
  g.fillStyle='#5e4034';g.fillRect(-3,0,6,12);
  g.translate(0,-2);
  for(const [raio,cor] of [[16,'#393139'],[14,'#e8c587'],[10,'#864948'],[6,'#ffe6a5'],[3,'#87464a']]){
   g.fillStyle=impacto>.7?'#fff2bc':cor;
   g.beginPath();g.arc(0,0,raio,0,Math.PI*2);g.fill();
  }
  g.fillStyle='#382a34';g.fillRect(-15,19,30,4);
  g.fillStyle='#f1cb80';g.fillRect(-14,20,28*hp/max,2);
 }
 g.restore();
}
