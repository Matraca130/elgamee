import { criarLocomocao, atualizarLocomocao } from './locomocao.js';
import { alturaEstudoTreino, pontoEstudo, poseEstudo, tamanhoEstudoTreino } from './estudo-animacao.js';
// O treino dirige atores que na campanha respondem à IA ou aparecem apenas como estudos.
const defesa = (nome, modelo, acao) => ({ nome, modelo, acao, papel:'defesa' });
const estudo = (nome, pintura, acao) => ({ nome, pintura, acao, papel:'estudo' });
const coleta = (nome, modelo) => ({ nome, modelo, acao:'Repor fragmentos', papel:'coleta' });

export const figurasTreino = {
  celula:defesa('Célula','cell','Escudada'), patrulha:defesa('Patrulha','patrol','Contato'),
  vigia:defesa('Vigia da mucosa','watch','Onda'), traqueia:defesa('Defesa da traqueia','airway','Onda'),
  macrofago:defesa('Macrófago alveolar','lungs','Pulso violeta'),
  correntes:defesa('Vigia das correntes','vsrWatch','Onda'), bronquiolar:defesa('Defesa bronquiolar','vsrBronchi','Onda'),
  taquizoito:estudo('Taquizoíto I','02-4','Estocada'), 'taquizoito-ii':estudo('Taquizoíto II','02-5','Dupla estocada'),
  cisto:estudo('Cisto tecidual','02-3','Pulso da casca'),
  farejador:coleta('Farejador','farejo'), broto:{nome:'Broto do jardim',modelo:'broto',acao:'Testar impacto',papel:'guarda'},
  dane:coleta('Dane','hbv'), eco:coleta('Eco','hmpv'), iris:coleta('Íris','hiv'), zizi:coleta('Zizi','denv'),
  pingo:coleta('Pingo','hav'), cora:coleta('Cora','hcv'), delta:coleta('Delta','hdv'), nilo:coleta('Nilo','hev'),
  brisa:coleta('Brisa','flu'), nimbo:coleta('Nimbo','rsv'), prisma:coleta('Prisma','adeno'), halo:coleta('Halo','cov')
};

const distancia = (a,b) => Math.hypot(b.x-a.x,b.y-a.y);
const limite = (n,min,max) => Math.max(min,Math.min(max,n));
const direcao = (a,b) => {
  const d = distancia(a,b);
  return d ? {x:(b.x-a.x)/d,y:(b.y-a.y)/d} : {x:1,y:0};
};
const TAU = Math.PI*2;
const golpeSimples=Object.freeze({preparo:.16,segunda:null,duracao:.42,recarga:.57});
const golpeDuplo=Object.freeze({preparo:.16,segunda:.34,duracao:.52,recarga:.78});
export function tempoGolpeEstudo(id) {
  return id==='taquizoito-ii' ? golpeDuplo : golpeSimples;
}

export function criarTreinoNpc(id,{bosses={},companheiros={},patente=0,padrao='alternar',passada}={}) {
  const perfil = figurasTreino[id];
  if (!perfil) throw new Error('Figura de treino desconhecida.');
  const boss = bosses[perfil.modelo];
  const estudo = perfil.papel==='estudo';
  const experimental = estudo || id==='celula';
  const coletor = perfil.papel==='coleta', broto = id==='broto';
  const raioPulso = boss?.wave ?? (id==='cisto' ? 87 : 0);
  const auxiliar = coletor && id!=='farejador';
  const nivel = [1,2,4,6][patente] ?? 1;
  const alcance = 65 + (id==='farejador' ? (companheiros.farejo?.reach ?? 30) : 12+3*nivel);
  const jogador = {x:0,y:0,lado:1,movimento:0,vetor:{x:1,y:0}};
  const s = {tempo:0,total:0,ondas:0,escudo:!!companheiros.broto?.shield,jogador,
    recarga:0,cargaDash:0,dash:0,passo:null,efeitos:[],alvos:[],fragmentos:[],campos:[],
    projeteis:[],mensagem:'',avisoAte:0,soltura:-2,tipoSoltura:null,impacto:-2};
  let largura=500,altura=310;
  const alvosIniciais = [[53,0],[126,-36],[-84,43]];
  function informar(mensagem) {s.mensagem=mensagem;s.avisoAte=s.tempo+1.7;}
  function confinar(o,margem=17) {
    o.x=limite(o.x,-largura/2+margem,largura/2-margem);
    o.y=limite(o.y,-altura/2+margem,altura/2-margem);
  }
  function reporFragmentos() {
    s.fragmentos.length=0;
    for (let i=0;i<9;i++) {
      const ang=i*TAU/9+s.total*.31;
      const dist=alcance*(.77+(i%3)*.34);
      const ponto={x:jogador.x+Math.cos(ang)*dist,y:jogador.y+Math.sin(ang)*dist,t:i};
      confinar(ponto,8);s.fragmentos.push(ponto);
    }
  }
  function reiniciar(){
    Object.assign(jogador,{x:0,y:0,lado:1,movimento:0,vetor:{x:1,y:0},locomocao:criarLocomocao()});
    Object.assign(s,{tempo:0,total:0,ondas:0,escudo:!!companheiros.broto?.shield,recarga:0,cargaDash:0,dash:0,
      passo:null,efeitos:[],campos:[],fragmentos:[],projeteis:[],mensagem:'',avisoAte:0,soltura:-2,tipoSoltura:null,impacto:-2});
    s.alvos=alvosIniciais.map(([x,y],i)=>({x,y,origemX:x,origemY:y,indice:i,direcao:1,hp:60,acordar:0,impacto:-2,ultimoContato:-2,lento:false}));
    if(coletor)reporFragmentos();
  }
  function dimensionar(w,h){largura=w;altura=h;confinar(jogador);for(const a of s.alvos)confinar(a);}
  function alvoMaisProximo(){
    let escolhido=null;
    for(const a of s.alvos)if(a.hp>0&&(!escolhido||distancia(jogador,a)<distancia(jogador,escolhido)))escolhido=a;
    return escolhido;
  }
  function padraoAtual(){
    if(!boss?.pressure)return 'pulso';
    if(padrao==='campo'||padrao==='pulso')return padrao;
    return s.ondas%2?'campo':'pulso';
  }
  function marcar(alvo,dano) {
    if(alvo.hp<=0)return;
    alvo.hp=Math.max(0,alvo.hp-dano);alvo.impacto=s.tempo;s.total++;
    s.efeitos.push({tipo:'dano',x:alvo.x,y:alvo.y,valor:dano,inicio:s.tempo,duracao:.64});
    if(alvo.hp===0)alvo.acordar=s.tempo+.9;
  }
  function usar(mira) {
    if(s.recarga>0||s.passo||s.dash>0)return;
    const alvo=alvoMaisProximo(), vetor=mira??(alvo?direcao(jogador,alvo):jogador.vetor);
    jogador.vetor=vetor;
    if(Math.abs(vetor.x)>.12)jogador.lado=Math.sign(vetor.x);
    if(coletor){reporFragmentos();s.recarga=.85;s.soltura=s.tempo;informar('Fragmentos repostos');return;}
    if(broto){
      if(!alvo)return;
      const v=direcao(alvo,jogador);
      s.projeteis.push({x:alvo.x,y:alvo.y,vx:v.x*125,vy:v.y*125,ate:s.tempo+2.5});
      s.recarga=.9;informar('Impacto a caminho');return;
    }
    const golpe=tempoGolpeEstudo(id);
    const preparo = boss ? .85 : golpe.preparo;
    s.passo={idade:0,preparo,vetor,tipo:boss?padraoAtual():id,segunda:golpe.segunda,duracao:boss?preparo+.26:golpe.duracao,liberado:false};
    s.recarga=boss?preparo+2.65:golpe.recarga;
  }
  function esquivar(mira){
    if(s.cargaDash>0)return;
    s.passo=null;
    s.dash=.16;s.cargaDash=1.35;
    jogador.vetor=mira??jogador.vetor;
    if(Math.abs(jogador.vetor.x)>.12)jogador.lado=Math.sign(jogador.vetor.x);
  }
  function atacarAlvos(passo,reduzido){
    s.soltura=s.tempo;
    s.tipoSoltura=passo.tipo;
    const campo=passo.tipo==='campo';
    if(id==='patrulha'){
      // O avanço manual leva a patrulha até o alvo. O dano ocorre no contato físico.
      s.dash=.14;return;
    }
    if(campo) {
      s.campos.push({x:jogador.x,y:jogador.y,r:boss.wave,inicio:s.tempo,ate:s.tempo+boss.pressure.duration,fator:boss.pressure.speedFactor});
      informar('Campo dourado · alvos no círculo andam mais devagar');
    }else{
      const radial=raioPulso>0;
      const raio=raioPulso||(id==='celula'?52:68);
      const dano=boss?(boss.rank===1?14:19):id==='cisto'?14:11;
      const origem=estudo ? pontoEstudo(perfil.pintura,tamanhoEstudoTreino,
        poseEstudo(perfil.pintura,jogador.x,jogador.y+alturaEstudoTreino,tamanhoEstudoTreino,{
          tempo:s.tempo,soltura:1,locomocao:jogador.locomocao,reduzido
        })) : jogador;
      s.efeitos.push({tipo:radial?'onda':'estocada',x:origem.x,y:origem.y,r:raio,vetor:passo.vetor,
        estudo,ondaDefesa:Boolean(boss),
        inicio:s.tempo,duracao:radial ? .36 : .22,violeta:perfil.modelo==='lungs'});
      for(const a of s.alvos){
        if(a.hp<=0)continue;
        const dx=a.x-origem.x,dy=a.y-origem.y-(estudo&&!radial?4:0),longe=dx*passo.vetor.x+dy*passo.vetor.y;
        const dentro=radial?Math.hypot(dx,dy)<raio+12:
          longe>=-9&&longe<=raio+12&&Math.abs(dx*passo.vetor.y-dy*passo.vetor.x)<23;
        if(dentro)marcar(a,dano);
      }
    }
    if(boss)s.ondas++;
  }
  function avancar(dt,{movimento={x:0,y:0},mira=null,usarAcao=false,reduzido=false}={}){
    s.tempo+=dt;s.recarga=Math.max(0,s.recarga-dt);s.cargaDash=Math.max(0,s.cargaDash-dt);
    jogador.movimento=Math.min(1,Math.hypot(movimento.x,movimento.y));
    if(usarAcao)usar(mira);
    const origemX=jogador.x, origemY=jogador.y;
    const veloz=s.dash>0;
    const velocidade=boss?.speed??(id==='patrulha'?52:132);
    if(veloz){
      const t=Math.min(dt,s.dash);jogador.x+=jogador.vetor.x*365*t;jogador.y+=jogador.vetor.y*365*t;
      s.dash=Math.max(0,s.dash-dt);
    }else if(!s.passo||estudo){
      jogador.x+=movimento.x*velocidade*dt;jogador.y+=movimento.y*velocidade*dt;
      const vetor=s.passo?.vetor??mira??movimento;
      if(jogador.movimento>.02)jogador.vetor=vetor;
      if(Math.abs(vetor.x)>.1)jogador.lado=Math.sign(vetor.x);
    }
    confinar(jogador,20);
    atualizarLocomocao(jogador.locomocao,jogador.x-origemX,jogador.y-origemY,dt,{
      comprimento:passada??(boss?46:37), velocidade, mira:s.passo?.vetor??mira??(veloz?jogador.vetor:null), suspenso:veloz, reduzido
    });
    const passo=s.passo;
    if(passo){
      passo.idade+=dt;
      if(!passo.liberado&&passo.idade>=passo.preparo){passo.liberado=true;atacarAlvos(passo,reduzido);}
      if(passo.segunda!==null&&passo.idade>=passo.segunda){passo.segunda=null;atacarAlvos(passo,reduzido);}
      if(passo.idade>=passo.duracao)s.passo=null;
    }
    s.campos=s.campos.filter(c=>c.ate>s.tempo);
    for(const a of s.alvos){
      if(!a.hp){
        if(s.tempo<a.acordar)continue;
        a.hp=60;a.x=a.origemX;a.y=a.origemY;
      }
      const zona=s.campos.find(c=>distancia(c,a)<c.r+12);
      a.lento=!!zona;
      if(a.indice===0){
        a.y+=a.direcao*12*(zona?.fator??1)*dt;
        if(Math.abs(a.y-a.origemY)>12)a.direcao=-Math.sign(a.y-a.origemY);
      }else{
        a.x+=a.direcao*20*(zona?.fator??1)*dt;
        if(Math.abs(a.x-a.origemX)>25)a.direcao=-Math.sign(a.x-a.origemX);
      }
      confinar(a,18);
      if(id==='patrulha'&&distancia(jogador,a)<25&&s.tempo-a.ultimoContato>=.78){a.ultimoContato=s.tempo;marcar(a,8);}
    }
    s.projeteis=s.projeteis.filter(p=>{
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(distancia(p,jogador)<18&&s.dash<=0){
        if(s.escudo){s.escudo=false;s.total++;informar('Broto absorveu o impacto');}
        else informar('Impacto recebido · reinicie para repor o escudo');
        s.impacto=s.tempo;return false;
      }
      return p.ate>s.tempo;
    });
    if(coletor){
      s.fragmentos=s.fragmentos.filter(o=>{
        o.t+=dt*3;const d=distancia(jogador,o);
        if(d<20){s.total++;return false;}
        if(d<=alcance){
          if(auxiliar&&d>65&&!o.auxilio){
            o.auxilio=true;
            if(s.tempo-s.soltura>.15)s.soltura=s.tempo;
          }
          const passo=Math.min(1,(78+(1-d/alcance)*185)*dt/d);
          o.x+=(jogador.x-o.x)*passo;o.y+=(jogador.y-o.y)*passo;
        }
        return true;
      });
    }
    s.efeitos=s.efeitos.filter(e=>s.tempo<e.inicio+e.duracao);
  }
  reiniciar();
  return {s,perfil,boss,alcance,raioPulso,coletor,broto,experimental,reiniciar,dimensionar,padraoAtual,usar,esquivar,avancar};
}
