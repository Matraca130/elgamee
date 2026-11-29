import assert from 'node:assert/strict';
import test from 'node:test';
import { desenharCompanheiro } from '../dist/arte-toxocara.js';
import { modeloVsr, vistaPintadaVsr } from '../dist/arte-vsr.js';

function bancada() {
  const chamadas = [];
  const sprite = {};
  const procurar = (...args) => ({ imagem: sprite, x: 0, y: 0, w: 88, h: 64 });
  const contexto = () => {
    const estado = [];
    return new Proxy({
      globalAlpha: 1, fillStyle: null,
      save() { estado.push([this.globalAlpha, this.fillStyle]); },
      restore() { [this.globalAlpha, this.fillStyle] = estado.pop(); },
      createLinearGradient() { return { addColorStop() {} }; },
      drawImage(imagem) { if (imagem === sprite) chamadas.push(['pintura', this.globalAlpha]); },
      fill() { chamadas.push(['preenchimento', this.fillStyle, this.globalAlpha]); },
    }, { get: (o, ch) => o[ch] ?? (() => {}) });
  };
  const ctx = contexto();
  return { ctx, chamadas, procurar, contexto };
}

test('Farejador usa uma única silhueta na diagonal, com as patas orientadas dos dois lados', () => {
  const { ctx, chamadas, procurar, contexto } = bancada();
  globalThis.AtlasElenco = { obter: procurar };
  globalThis.document = { createElement: () => ({ getContext: contexto }) };
  try {
    for (const lado of [-1, 1]) for (const vertical of [-.84, -.61, .61, .84]) {
      chamadas.length = 0;
      const loc = { olharY: vertical, olharX: lado * Math.sqrt(1 - vertical * vertical),
        ladoVisual: lado, intensidade: .6, fase: .31 };
      desenharCompanheiro(ctx, 'farejo', 0, 0, { locomocao: loc });
      const perfil = chamadas.filter(([tipo]) => tipo === 'pintura');
      const axial = chamadas.filter(([,cor]) => cor === '#e29b3a');
      assert.equal(Number(Boolean(perfil.length)) + Number(Boolean(axial.length)), 1);
      assert.equal(Boolean(axial.length), Math.abs(vertical) >= Math.SQRT1_2);
      assert.ok(perfil.every(([,alpha]) => alpha === 1));
      assert.ok(axial.every(([, ,alpha]) => alpha === 1));
    }
  } finally {
    delete globalThis.AtlasElenco;
    delete globalThis.document;
  }
});

test('a íris do VSR e da Confluência aparece numa única camada e se oculta nas costas', () => {
  const { ctx, chamadas, procurar, contexto } = bancada();
  globalThis.AtlasElenco = { obter: procurar };
  globalThis.document = { createElement: () => ({ getContext: contexto }) };
  globalThis.viralMorphology = { defaults: { body: 'base', face: 'base' }, faces: { base: { intensity: 1 } } };
  globalThis.arenaArt = { drawVirus: (g, x, y, r, visual, state) => state.corpoVsr(g) };
  try {
    for (const confluence of [false,true]) for (const lado of [-1,1]) for (const vertical of [-1,-.6,-.2,.2,.6,1]) {
      chamadas.length = 0;
      const loc = { olharY: vertical, olharX: lado*Math.sqrt(1 - vertical*vertical),
        ladoVisual: lado, intensidade:.7, fase:.2, rastroY:vertical, acao:'shoot' };
      modeloVsr.desenharCamadas(ctx, modeloVsr.neutra, { confluence, locomocao:loc });
      const olhos = chamadas.filter(([,cor]) => cor === '#fbefbf');
      assert.equal(olhos.length, vertical === -1 ? 0 : 2);
      assert.ok(olhos.every(([, ,alpha]) => alpha === 1));
    }
  } finally {
    for (const chave of ['AtlasElenco','document','viralMorphology','arenaArt']) delete globalThis[chave];
  }
});

test('na frente do VSR a janela do núcleo cede espaço aos olhos sem mudar a saída do ataque', () => {
  const {ctx,chamadas,procurar,contexto}=bancada();
  const anterior=Object.fromEntries(['AtlasElenco','document','viralMorphology','arenaArt'].map(chave=>[chave,globalThis[chave]]));
  globalThis.AtlasElenco={obter:procurar};
  globalThis.document={createElement:()=>({getContext:contexto})};
  globalThis.viralMorphology={defaults:{body:'base',face:'base'},faces:{base:{intensity:1}}};
  let quadro;
  globalThis.arenaArt={drawVirus:(g,x,y,r,visual,state)=>{quadro=state;return state.corpoVsr(g);}};
  try {
    for(const confluence of [false,true]){
      for(const vertical of [-1,-.62,0,.71,1]){
        const olharX=Math.sqrt(1-vertical**2);
        const loc={olharX,olharY:vertical,ladoVisual:1};
        chamadas.length=0;
        modeloVsr.desenharCamadas(ctx,modeloVsr.neutra,{locomocao:loc,confluence,core:2});
        if(vertical<-.42){
          assert.ok(quadro.escalaNucleoVsr.every(e=>e>=0 && e<.57));
          if (vertical===-1) assert.deepEqual(quadro.escalaNucleoVsr,[0,0]);
        }else if(vertical<=0){
          assert.deepEqual(quadro.escalaNucleoVsr,[.61,.57]);
          assert.deepEqual(quadro.origemNucleoVsr,[-7*olharX,3.2-7*vertical]);
        }else{
          assert.ok(quadro.escalaNucleoVsr[0]<.61);
          assert.equal(chamadas.filter(([,cor])=>cor==='#fbefbf').length,2);
          if(vertical===1)assert.ok(quadro.origemNucleoVsr[1]>7);
        }
        assert.deepEqual(modeloVsr.pontoOrientado(modeloVsr.pontos.disparo,loc),[25*olharX,1+25*vertical*.49]);
      }
    }
    assert.deepEqual(modeloVsr.clipes.shoot.eventos,[{nome:'disparo',tempo:.16}]);
  }finally{
    for(const [chave,valor] of Object.entries(anterior)){
      if(valor===undefined)delete globalThis[chave];
      else globalThis[chave]=valor;
    }
  }
});

test('VSR e Confluência distinguem tiro alto e deslize baixo sem alterar o tempo de soltura', () => {
  const { shoot, dash } = modeloVsr.clipes;
  const saida = shoot.quadros.find(pose => pose.tempo === .16);
  const preparo = shoot.quadros.find(pose => pose.tempo === .125);
  const pique = dash.quadros.find(pose => pose.tempo === .12);
  assert.equal(shoot.duracao,.43);
  assert.equal(dash.duracao,.30);
  assert.deepEqual(shoot.eventos,[{nome:'disparo',tempo:.16}]);
  assert.ok(preparo.y<0 && preparo.baixarVela<0 && preparo.recolher>=.9);
  assert.ok(saida.sy>1 && pique.sy<.7 && pique.y>0);
  assert.ok(saida.baixarVela<0 && pique.baixarVela>=.9);
  assert.equal(pique.pulso,0);
  for (const loc of [{olharX:1,olharY:0},{olharX:0,olharY:1}]) {
    const ponto=modeloVsr.pontoOrientado(modeloVsr.pontos.disparo,loc);
    assert.deepEqual(ponto,[25*loc.olharX,1+25*loc.olharY*.49]);
  }
});

test('as vistas pintadas do VSR mantêm escala e âncora de rosto ao trocar de pose', () => {
  for(const sinal of [-1,1]){
    assert.equal(vistaPintadaVsr(sinal*.399).quadro,-1);
    const obliqua=vistaPintadaVsr(sinal*.93499), axial=vistaPintadaVsr(sinal*.935);
    assert.equal(obliqua.quadro,sinal>0?0:2);
    assert.equal(axial.quadro,sinal>0?1:3);
    for(const chave of ['largura','altura','centro','giro']){
      assert.ok(Math.abs(obliqua[chave]-axial[chave])<.001);
    }
    const frenteOuCostas=vistaPintadaVsr(sinal);
    assert.deepEqual([frenteOuCostas.largura,frenteOuCostas.centro],[39,.5]);
  }
});
