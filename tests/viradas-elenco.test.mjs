import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { criarTreinoNpc, figurasTreino, tempoGolpeEstudo } from '../dist/treino-npc-modelo.js';
import { alturaEstudoTreino, opcoesClipeEstudo, opcoesPoseEstudo, pontoEstudo, poseEstudo, tamanhoEstudoTreino } from '../dist/estudo-animacao.js';

function abrirArte() {
  const celulas=[], recortes=[], luzes=[];
  class Imagem {set src(_) { this.onload?.(); }}
  function contexto() {
    const g={};
    g.drawImage=(fonte,...args)=>{
      if (fonte instanceof Imagem) {
        celulas.push(args.slice(0,2));
        recortes.push(args);
      }
      if (g.globalCompositeOperation==='screen') luzes.push(g.globalAlpha);
    };
    return new Proxy(g,{get:(obj,chave)=>obj[chave]??(()=>{})});
  }
  const ambiente=vm.createContext({
    Image:Imagem, Path2D:class {}, document:{createElement:()=>({getContext:contexto})},
    AtlasElenco:{desenhar:()=>true,obter:()=>({w:80,h:70,imagem:{},x:0,y:0})}
  });
  for (const nome of ['arte-jogo','arte-defesas']) {
    vm.runInContext(readFileSync(new URL('../dist/'+nome+'.js',import.meta.url),'utf8'),ambiente);
  }
  return {...vm.runInContext('({arena:arenaArt,defesas:defenseIllustration})',ambiente),celulas,recortes,luzes,contexto};
}

test('cada pintura abre sua própria frente e costas mantendo os 24 setores do elenco alinhados', () => {
  const {arena,defesas,celulas,contexto}=abrirArte();
  const g=contexto();
  const registros=Object.values(figurasTreino).filter(f=>f.pintura||f.papel==='defesa'||arena.auxiliares[f.modelo]);
  const estudos=registros.filter(x=>x.pintura).sort((a,b)=>a.pintura.localeCompare(b.pintura));
  const ordenados=[...estudos,...registros.filter(x=>x.papel==='defesa'),...registros.filter(x=>arena.auxiliares[x.modelo])];
  assert.equal(ordenados.length,22);
  const arquivo=readFileSync(new URL('../dist/figuras-viradas.webp',import.meta.url));
  assert.equal(arquivo.toString('ascii',12,16),'VP8X');
  const dane=readFileSync(new URL('../dist/dane-viradas.webp',import.meta.url));
  assert.equal(dane.readUIntLE(24,3)+1,8*256);
  assert.equal(dane.readUIntLE(27,3)+1,6*288);
  const celula=116;
  assert.equal(arquivo.readUIntLE(24,3)+1,24*celula);
  assert.equal(arquivo.readUIntLE(27,3)+1,ordenados.length*celula);
  for (const [linha,f] of ordenados.entries()) {
    const imagem=f.pintura?null:f.papel==='defesa'?defesas.render(f.modelo):arena.creature({id:f.modelo});
    for (const setor of [6,18]) {
      const loc={setorVisual:setor,ladoVisual:1,olharY:setor===6?1:-1,intensidade:0};
      if (f.pintura) arena.desenharEstudo(g,f.pintura,48,poseEstudo(f.pintura,0,0,48,{locomocao:loc}));
      else {
        const pose=f.papel==='defesa'?defesas.pose(f.modelo,{locomocao:loc}):arena.poseAuxiliar(f.modelo,0,0,1,false,loc);
        arena.drawActor(g,imagem,0,0,18,pose);
      }
      if (f.modelo==='hbv') {
        const direcao=setor*2;
        assert.deepEqual(celulas.at(-1),[direcao%8*256,Math.floor(direcao/8)*288],f.nome);
      } else {
        assert.deepEqual(celulas.at(-1),[setor*celula,linha*celula],f.nome);
      }
    }
  }
});

test('os 48 ângulos HD de Dane reconstituem tronco e pés na mesma escala de mundo', () => {
  const {arena,recortes,contexto}=abrirArte();
  const g=contexto(), imagem=arena.creature({id:'hbv'});
  const raio=20, tamanho=raio*3.15, escala=tamanho/256;
  for (let direcao=0;direcao<48;direcao++) {
    recortes.length=0;
    const pose=arena.poseAuxiliar('hbv',0,0,1,false,{intensidade:0});
    arena.drawActor(g,imagem,0,0,raio,{...pose,direcaoDane:direcao});
    const x=direcao%8*256, y=Math.floor(direcao/8)*288;
    assert.deepEqual(recortes.map(r=>r.slice(0,4)),[
      [x,y+208,128,80],[x+128,y+208,128,80],[x,y,256,208]
    ]);
    for (const r of recortes) {
      assert.equal(r[6],r[2]*escala);
      assert.equal(r[7],r[3]*escala);
    }
    assert.equal(recortes[0][5],tamanho*(.32-1)+144*escala);
    assert.equal(recortes[1][5],recortes[0][5]);
  }
});

test('no modo reduzido o olhar vai direto ao lado pedido e cada contato dos estudos acende uma vez', () => {
  const {arena,luzes,contexto}=abrirArte();
  for (const [id,f] of Object.entries(figurasTreino).filter(([,f])=>f.pintura)) {
    const m=criarTreinoNpc(id), marcas=tempoGolpeEstudo(id), dt=1/120;
    m.avancar(dt,{mira:{x:-1,y:0},reduzido:true});
    assert.equal(m.s.jogador.locomocao.ladoVisual,-1,id);
    m.usar({x:1,y:0});
    const inicios=[];
    let aceso=false;
    for (let i=0;i<80;i++) {
      m.avancar(dt,{reduzido:true});
      const soltura=Math.max(0,1-(m.s.tempo-m.s.soltura)/.32);
      const n=luzes.length;
      const pose=poseEstudo(f.pintura,0,0,48,{reduzido:true,soltura});
      arena.desenharEstudo(contexto(),f.pintura,48,pose,0,soltura);
      const acendeu=luzes.length>n;
      if (acendeu&&!aceso) inicios.push((i+1)*dt);
      aceso=acendeu;
    }
    const esperado=[marcas.preparo,marcas.segunda].filter(marca=>marca!==null);
    assert.equal(inicios.length,esperado.length,id);
    for (const [i,marca] of esperado.entries()) assert.ok(Math.abs(inicios[i]-marca)<=dt,id);
  }
});

test('as estocadas e o pulso conservam o recuo e soltam o efeito da pintura em arena', () => {
  const dt=1/120, mira={x:1,y:0}, movimento={x:-1,y:0};
  for (const [id,f] of Object.entries(figurasTreino).filter(([,f])=>f.pintura)) {
    for (const reduzido of [false,true]) {
      const m=criarTreinoNpc(id), j=m.s.jogador;
      m.usar(mira);
      let solturas=0;
      for(let i=0;i<60;i++){
        m.avancar(dt,{mira,movimento,reduzido});
        const efeito=m.s.efeitos.find(e=>e.auli&&e.inicio===m.s.tempo);
        if(!efeito) continue;
        const opcoes=opcoesPoseEstudo(m.s,m.modoAuli,reduzido);
        const pose=poseEstudo(f.pintura,j.x,j.y+alturaEstudoTreino,tamanhoEstudoTreino,opcoes);
        assert.deepEqual({x:efeito.x,y:efeito.y},pontoEstudo(f.pintura,tamanhoEstudoTreino,pose),id);
        assert.equal(opcoes.soltura,1,id);
        assert.equal(efeito.segundo,solturas===1,id);
        solturas++;
      }
      assert.equal(solturas,id==='taquizoito-ii'?2:1,id);
      assert.ok(j.x<-18 && j.locomocao.recuando && j.locomocao.andando,id);
      for(let i=0;i<90;i++) m.avancar(dt,{mira,movimento,reduzido});
      m.dimensionar(270,220);
      for(let i=0;i<80;i++) m.avancar(dt,{mira,movimento,reduzido});
      const fase=j.locomocao.fase;
      m.usar(mira);
      for(let i=0;i<20;i++) m.avancar(dt,{mira,movimento,reduzido});
      assert.equal(j.locomocao.fase,fase,id);
    }
  }
});

test('o clipe do estúdio reproduz cada marca de contato e o preparo da segunda estocada',()=>{
  const opcoes={auli:true};
  const marcar=idade=>opcoesClipeEstudo('taquizoito-ii',idade,opcoes);
  assert.equal(marcar(.159).soltura,0);
  assert.equal(marcar(.16).soltura,1);
  assert.equal(marcar(.27).soltura,0);
  assert.ok(marcar(.29).preparo>0);
  assert.equal(marcar(.339).soltura,0);
  assert.equal(marcar(.34).soltura,1);
  assert.equal(marcar(.34).segundo,true);
  assert.equal(marcar(.52).extensao,0);
});
