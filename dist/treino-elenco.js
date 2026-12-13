import { desenharOndaAnticorpos } from './onda-anticorpos.js';
import { desenharSolturaDefesa } from './onda-defesa.js';
import { criarTreinoNpc, figurasTreino } from './treino-npc-modelo.js';
import { alturaEstudoTreino, opcoesPoseEstudo, pontoEstudo, poseEstudo, tamanhoEstudoTreino } from './estudo-animacao.js';
import { estudosAuliProntos, pintarEstudoAuli } from './estudos-toxo-vistas.js';
import { desenharCompanheiro } from './arte-toxocara.js';
import { evolucoesToxocara } from './toxocara.js';
import { fitArenaCanvas, observeArenaSize } from './resolucao-arena.js';

const opcoes = new URLSearchParams(location.search);
const id = opcoes.get('treino') || 'vigia';
const ui = Object.fromEntries([...document.querySelectorAll('[id]')].map(o=>[o.id,o]));
const canvas = ui.campo, ctx = canvas.getContext('2d');
const reduzido = matchMedia('(prefers-reduced-motion: reduce)');
const TAU = Math.PI*2;
const numeroPatente = Number(opcoes.get('patente'));
const patente = [0,1,2,3].includes(numeroPatente) ? numeroPatente : 0;
const automatico = opcoes.get('mira')==='auto';
const nomesPatentes = ['Recruta','Explorador','Especialista','Veterano'];
let largura=1, altura=1, escala=1;
let pausa=false, anterior=null, sprite=null;

async function iniciar(){
  if(!Object.hasOwn(figurasTreino,id)){
    ui.nome.textContent='Personagem indisponível';ui.aviso.textContent='Escolha um personagem no seletor de testes.';
    for(const botao of document.querySelectorAll('button'))botao.disabled=true;
    return;
  }
  const estudo = figurasTreino[id].papel==='estudo';
  const estudoAuli = estudo && opcoes.get('estudoVisual')!=='anterior' && await estudosAuliProntos;
  const modelo = criarTreinoNpc(id,{
    bosses:{...respiratory.bosses,...vsrChapter.bosses},companheiros:evolucoesToxocara,
    patente,padrao:opcoes.get('padrao'),passada:arenaArt.auxiliares[figurasTreino[id].modelo]?.passada,estudoAuli
  });
  const {s,perfil,boss,coletor,broto,experimental}=modelo;
  const j=s.jogador;
  const companheiro=broto||id==='farejador';
  const auxiliar=coletor&&!companheiro;
  const arteChao=new Image();
  const solo=perfil.papel==='estudo'||companheiro;
  arteChao.src=solo?'./terrenos-toxocara.webp':'./arenas-respiratorias.webp';
  const piso=solo?(perfil.papel==='estudo'?1:0):(perfil.modelo==='lungs'?3:1);
  ui.nome.textContent=perfil.nome;
  ui.modo.textContent=experimental?'Habilidade experimental':auxiliar?'Coleta · '+nomesPatentes[patente]:
    coletor?'Coleta ampliada':broto?'Proteção de um impacto':'Defesa da campanha';
  ui.usar.textContent=perfil.acao;
  const atualizarSprite=()=>{
    if(perfil.papel==='defesa')sprite=defenseIllustration.render(perfil.modelo);
    if(auxiliar)sprite=arenaArt.creature({id:perfil.modelo},patente);
  };
  atualizarSprite();
  globalThis.AtlasElenco.pronto.then(atualizarSprite);
  const controles=atlasControls.create(canvas,{
    isActive:()=>!pausa,controlMode:()=>automatico?'auto':'manual',
    screenPosition:()=>({x:largura/2+j.x*escala,y:altura/2+j.y*escala}),
    onAimTap:()=>modelo.usar(null),onDash:dash,onPause:()=>{alternarPausa();return true;}
  });
  function devolverFoco(){canvas.focus({preventScroll:true});}
  function dash(){
    if(pausa)return;
    const mov=controles.movement();
    modelo.esquivar(Math.hypot(mov.x,mov.y)>.1?mov:controles.aim());devolverFoco();
  }
  function alternarPausa(){
    pausa=!pausa;controles.clear();anterior=null;
    ui.pausado.hidden=!pausa;ui.pausar.textContent=pausa?'Continuar':'Pausar';
    atualizarHud();if(!pausa)devolverFoco();
  }
  ui.pausar.onclick=alternarPausa;
  ui.repor.onclick=()=>{
    modelo.reiniciar();controles.clear();pausa=false;anterior=null;
    ui.pausado.hidden=true;ui.pausar.textContent='Pausar';atualizarHud();devolverFoco();
  };
  ui.usar.onclick=()=>{if(!pausa)modelo.usar(controles.aim());devolverFoco();};
  ui.esquivar.onclick=dash;
  function dimensionar(){
    const tamanho=fitArenaCanvas(canvas,ctx);
    if(!tamanho || (largura===tamanho.width && altura===tamanho.height))return;
    largura=tamanho.width;altura=tamanho.height;
    escala=Math.max(.56,Math.min(1.7,largura/530,altura/300));
    modelo.dimensionar(largura/escala,altura/escala);
  }
  observeArenaSize(canvas,dimensionar);dimensionar();

  function atualizarHud(){
    const texto=coletor?s.total+' fragmentos':broto?(s.escudo?'Escudo pronto':'Escudo usado'):s.total+' acertos';
    if(ui.placar.textContent!==texto)ui.placar.textContent=texto;
    const aviso=s.tempo<s.avisoAte?s.mensagem:'';
    if(ui.aviso.textContent!==aviso)ui.aviso.textContent=aviso;
    const nome=boss?.pressure&&modelo.padraoAtual()==='campo'?'Campo dourado':perfil.acao;
    if(ui.usar.textContent!==nome)ui.usar.textContent=nome;
    ui.usar.disabled=pausa||s.recarga>0||!!s.passo;
    ui.esquivar.disabled=pausa||s.cargaDash>0;
  }
  function circulo(x,y,r,borda,fundo=null,linha=1.5){
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);
    if(fundo){ctx.fillStyle=fundo;ctx.fill();}
    if(borda){ctx.lineWidth=linha;ctx.strokeStyle=borda;ctx.stroke();}
  }
  function chao(){
    if(!arteChao.complete||!arteChao.naturalWidth){
      ctx.fillStyle=solo?'#493b32':'#382539';ctx.fillRect(0,0,largura,altura);
      return;
    }
    const tile=arteChao.naturalWidth/2, sx=(piso%2)*tile,sy=Math.floor(piso/2)*tile;
    // Recorta a pintura pelo centro para preencher a arena sem esticar o terreno.
    const proporcao=largura/altura, miolo=tile-6;
    const origemW=miolo*Math.min(1,proporcao), origemH=miolo/Math.max(1,proporcao);
    ctx.drawImage(arteChao,sx+(tile-origemW)/2,sy+(tile-origemH)/2,origemW,origemH,0,0,largura,altura);
    ctx.fillStyle=solo?'rgba(37,28,30,.27)':'rgba(36,27,52,.36)';ctx.fillRect(0,0,largura,altura);
  }
  function desenharAlvo(a){
    if(!a.hp)return;
    const choque=!reduzido.matches?Math.max(0,1-(s.tempo-a.impacto)/.15):0;
    ctx.save();ctx.translate(a.x+choque*4,a.y);
    ctx.fillStyle='rgba(38,22,31,.48)';ctx.beginPath();ctx.ellipse(0,11,17,4,0,0,TAU);ctx.fill();
    ctx.lineWidth=5;ctx.strokeStyle='#392a30';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,12);ctx.moveTo(-7,13);ctx.lineTo(7,13);ctx.stroke();
    circulo(0,-4,13,'#452c30',choque?'#fff1be':'#eec98b',2.6);
    circulo(0,-4,9,'#aa5650',null,2);circulo(0,-4,3,null,'#a94642');
    if(a.hp<60){
      ctx.fillStyle='#3a2730';ctx.fillRect(-12,-27,24,4);
      ctx.fillStyle='#ffd89f';ctx.fillRect(-12,-27,24*a.hp/60,4);
    }
    if(a.lento){circulo(0,4,16,'#ffc76a',null,1.8);}
    ctx.restore();
  }
  function desenharJogador(poseEstudoAtual, gestoEstudo){
    const tempo=reduzido.matches?0:s.tempo;
    const prep=s.passo&&!s.passo.liberado?s.passo.idade/s.passo.preparo:0;
    const soltura=Math.max(0,1-(s.tempo-s.soltura)/.32);
    if(boss&&prep){
      if(perfil.modelo==='lungs'&&s.passo.tipo==='pulso'){
        desenharOndaAnticorpos(ctx,j.x,j.y,boss.wave,prep,'preparo',reduzido.matches);
      }else{
        const cor=s.passo.tipo==='campo'?'#ffcf78':'#ffd2b8';
        circulo(j.x,j.y,boss.wave,cor,s.passo.tipo==='campo'?'#f8b76327':'#e9829138');
        ctx.beginPath();ctx.arc(j.x,j.y,boss.wave,-Math.PI/2,-Math.PI/2+TAU*prep);
        ctx.strokeStyle='#fff3ca';ctx.lineWidth=3;ctx.stroke();
      }
    }
    if(coletor) {
      ctx.save();ctx.setLineDash([4,8]);circulo(j.x,j.y,modelo.alcance,'#d8f6cb95',null,1);ctx.restore();
    }
    if(broto&&s.escudo)circulo(j.x,j.y,23,'#c3f3b3','#a6edb321',2);
    if(companheiro)desenharCompanheiro(ctx,perfil.modelo,j.x,j.y,{
      escala:1.65,lado:j.locomocao.ladoVisual,tempo,movimento:j.movimento,
      locomocao:{...j.locomocao,reduzido:reduzido.matches},farejo:soltura,guarda:Math.max(0,1-(s.tempo-s.impacto)/.4)
    });
    else if(auxiliar){
      const coleta=arenaArt.intensidadeColeta(s.tempo,s.soltura);
      const pose=arenaArt.poseAuxiliar(perfil.modelo,tempo,j.movimento,j.lado,reduzido.matches,j.locomocao,
        {coleta,esquiva:s.dash/.16});
      arenaArt.drawActor(ctx,sprite,j.x,j.y+4,19,pose);
    }else if(boss||perfil.papel==='defesa'){
      const golpe = s.passo?.tipo ?? (soltura > 0 ? s.tipoSoltura : null);
      const pose=defenseIllustration.pose(perfil.modelo,{tempo,preparo:prep,soltura:soltura*soltura,golpe,
        esquiva:s.dash/.16,lado:j.lado,reduzir:reduzido.matches,locomocao:j.locomocao});
      arenaArt.drawActor(ctx,sprite,j.x,j.y+6,boss?.r??18,pose);
    }else{
      const altura = poseEstudoAtual.salto ?? 0;
      ctx.fillStyle='#32243470';ctx.beginPath();
      ctx.ellipse(j.x,j.y+15,22*(1-altura),5*(1-altura),0,0,TAU);ctx.fill();
      arenaArt.desenharEstudo(ctx,perfil.pintura,tamanhoEstudoTreino,poseEstudoAtual,
        gestoEstudo.preparo,gestoEstudo.soltura,pintarEstudoAuli);
    }
  }
  function desenhar(){
    ctx.setTransform(canvas.width/largura,0,0,canvas.height/altura,0,0);chao();ctx.save();
    ctx.translate(largura/2,altura/2);ctx.scale(escala,escala);
    for(const c of s.campos){
      circulo(c.x,c.y,c.r,'#ffcf77','#ffbf493d',2.5);
      const fase=reduzido.matches ? .5 : ((s.tempo-c.inicio)*.8)%1;
      circulo(c.x,c.y,c.r*(.64+.36*fase),'#ffe49c8c');
    }
    if(!coletor)for(const a of s.alvos)desenharAlvo(a);
    for(const o of s.fragmentos)arenaArt.drawFragment(ctx,o,reduzido.matches);
    for(const p of s.projeteis)circulo(p.x,p.y,5,'#743732','#ffd0a0',1.5);
    const gestoEstudo = estudo ? opcoesPoseEstudo(s,estudoAuli,reduzido.matches) : null;
    const poseEstudoAtual = gestoEstudo && poseEstudo(perfil.pintura,j.x,j.y+alturaEstudoTreino,
      tamanhoEstudoTreino,gestoEstudo);
    const mira=controles.aim();
    if(mira&&!coletor&&!broto){
      const origem = estudoAuli ? pontoEstudo(perfil.pintura,tamanhoEstudoTreino,poseEstudoAtual) : j;
      atlasControls.drawAim(ctx,origem,s.passo?.vetor??mira,{
        offset:estudoAuli?0:22,reach:id==='celula'?52:id==='patrulha'?64:68,
        radius:modelo.raioPulso,style:opcoes.get('visualMira')
      });
    }
    desenharJogador(poseEstudoAtual,gestoEstudo);
    for(const e of s.efeitos){
      const t=(s.tempo-e.inicio)/e.duracao;
      ctx.save();ctx.globalAlpha=1-t;
      if(e.tipo==='dano'){
        ctx.font='bold 15px system-ui';ctx.fillStyle='#fff4bd';ctx.strokeStyle='#463037';ctx.lineWidth=3;
        ctx.textAlign='center';const y=e.y-25-(reduzido.matches?0:t*20);
        ctx.strokeText('−'+e.valor,e.x,y);ctx.fillText('−'+e.valor,e.x,y);
      }else if(e.tipo==='onda'){
        if(e.estudo){
          circulo(e.x,e.y,e.r,e.auli?'#e5c8ffbb':'#ebd3fff0','#b888da18',1.6);
          if(!reduzido.matches){
            const fase=e.auli ? 1-(1-t)*(1-t) : t;
            circulo(e.x,e.y,e.r*(.27+.73*fase),'#d9a8ff',null,3);
          }
        }else if(e.violeta){
          ctx.globalAlpha=1;
          desenharOndaAnticorpos(ctx,e.x,e.y,e.r,t,'soltura',reduzido.matches);
        }else if(e.ondaDefesa){
          ctx.globalAlpha=1;
          desenharSolturaDefesa(ctx,e.x,e.y,e.r,t,'#ffc4b2',reduzido.matches);
        }else circulo(e.x,e.y,e.r*(reduzido.matches?1:.72+.28*t),'#ffe3a8','#ffdcaa19',4);
      }
      else{
        ctx.translate(e.x,e.y);ctx.rotate(Math.atan2(e.vetor.y,e.vetor.x));
        ctx.strokeStyle=e.auli&&e.segundo?'#ffeebd':'#ffe1ab';ctx.lineWidth=e.auli?3.6-t*1.8:3;ctx.beginPath();
        ctx.moveTo(e.estudo?0:15,e.estudo?0:7);ctx.quadraticCurveTo(e.r*.6,2,e.r,-5);ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();controles.drawSticks(ctx,largura,altura);
  }
  function frame(agora){
    const dt=anterior===null?0:Math.min(.05,(agora-anterior)/1000);anterior=agora;
    if(!pausa){
      const mira=controles.aim();
      // Testes de apoio exigem nova ação explícita, inclusive com ataque automático.
      const usarAcao=!!mira||controles.isAttackHeld()||(automatico&&!coletor&&!broto);
      modelo.avancar(dt,{movimento:controles.movement(),mira,usarAcao,reduzido:reduzido.matches});
    }
    desenhar();atualizarHud();requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
iniciar();
