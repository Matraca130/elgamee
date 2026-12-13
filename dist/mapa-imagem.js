import {confirmarNoMapa} from './mapa-aviso.js';
import {icon} from './mapa-icones.js';

const tipos = /^image\/(png|jpeg|webp)$/i;
const embutida = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/i;
const paleta = [['Branco','#f6f8ff'],['Violeta','#ba9cff'],['Turquesa','#54e6d3'],['Laranja','#ffb45f'],['Rosa','#ff899a'],['Azul','#81aeff'],['Preto','#10131e']];

const tintas = [['Preto','#182036'],['Violeta','#6441bd'],['Verde','#007863'],['Laranja','#c45105'],['Vermelho','#ba234e'],['Azul','#215bbd']];

// Limite também o tamanho do texto codificado, para poupar o espaço do mapa.
function comprimir(tela){
  const copia=document.createElement('canvas');
  for(const escala of [1,.84,.66,.5,.38,.25,.15]){
    copia.width=Math.max(1,Math.round(tela.width*escala));
    copia.height=Math.max(1,Math.round(tela.height*escala));
    const c=copia.getContext('2d');
    c.imageSmoothingQuality='high';
    c.drawImage(tela,0,0,copia.width,copia.height);
    for(const qualidade of [.91,.77,.62]){
      const dados=copia.toDataURL('image/webp',qualidade);
      if(dados.length<=100000&&embutida.test(dados))return dados;
      if(!dados.startsWith('data:image/webp'))break;
    }
  }
  throw Error('A imagem é grande demais. Tente uma versão menor.');
}

export function abrirImagem({image='',save,paper=false}){
  if(document.querySelector('dialog.mi-painel[open]'))return;
  const cores=paper?tintas:paleta;
  const largura=paper?1024:600,altura=paper?544:390;
  const titulo=paper?(image?'Editar manuscrito':'Escrever à mão'):(image?'Editar imagem':'Adicionar imagem');
  const janela=document.createElement('dialog');
  janela.className=paper?'mi-painel mi-papel':'mi-painel';
  janela.setAttribute('aria-labelledby','mi-titulo');
  janela.innerHTML=`
    <div class="mi-cabeca">
      <h2 id="mi-titulo">${titulo}</h2>
      <button data-mi="fechar" aria-label="Fechar">${icon('close')}</button>
    </div>
    <div class="mi-linha" ${paper?'hidden':''}>
      <input type="file" data-mi="arquivo" hidden accept="image/jpeg,image/png,image/webp">
      <button class="mi-importar" data-mi="importar">${icon('upload')}${image?'Substituir imagem':'Escolher imagem'}</button>
      <span class="mi-pista">ou cole com Ctrl + V</span>
    </div>
    <div class="mi-area">
      <canvas width="${largura}" height="${altura}" aria-label="${paper?'Escreva':'Desenhe'} com o dedo, o mouse ou a caneta"></canvas>
      <div class="mi-inicio" data-mi="inicio">${icon('edit')}${paper?'Escreva com o dedo, a caneta ou o mouse':'Desenhe aqui'}</div>
    </div>
    <div class="mi-linha mi-cores" role="group" aria-label="Cor da caneta">
      ${cores.map(([nome,cor])=>`<button aria-pressed="false" title="${nome}" aria-label="${nome}" data-cor="${cor}" style="--mi-cor:${cor}"></button>`).join('')}
    </div>
    <div class="mi-linha mi-ferramentas" role="group" aria-label="Ferramentas de desenho">
      <button data-mi="lapis" aria-label="Caneta" title="Caneta" aria-pressed="true">${icon('edit')}</button>
      <button data-mi="borracha" aria-label="Borracha" title="Borracha" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="m3 14 11-11 7 7-10 11H9Zm5-5 8 8m-5 4h10"/></svg></button>
      <input type="range" min="1" max="22" value="${paper?3:5}" step="1" data-mi="traco" aria-label="Espessura do traço" title="Espessura do traço">
      <button data-mi="voltar" aria-label="Desfazer (Ctrl+Z)" title="Desfazer (Ctrl+Z)" disabled>${icon('undo')}</button>
      <button data-mi="limpar" disabled>Limpar</button>
    </div>
    <p class="mi-info" role="status" data-mi="aviso"></p>
    <div class="mi-rodape">
      <button data-mi="excluir" ${image?'':'hidden'}>${icon('trash')}Excluir</button>
      <button data-mi="cancelar">Cancelar</button>
      <button class="primary" data-mi="salvar" disabled>Salvar</button>
    </div>`;
  const el=chave=>janela.querySelector('[data-mi="'+chave+'"]');
  const tela=janela.querySelector('canvas');
  const ctx=tela.getContext('2d',{willReadFrequently:true});
  const pilha=[];
  let cor=cores[paper?0:2][1],apagar=false,ativo=null,ocupado=false,vazio=true,ultimo;
  function aviso(texto=''){el('aviso').textContent=texto}
  function atualizar(){
    el('inicio').hidden=!vazio||ocupado;
    el('salvar').disabled=el('limpar').disabled=vazio||ocupado;
    el('voltar').disabled=!pilha.length||ocupado;
    el('importar').disabled=ocupado;
    tela.style.cursor=ocupado?'wait':'crosshair';
    el('lapis').setAttribute('aria-pressed',String(!apagar));
    el('borracha').setAttribute('aria-pressed',String(apagar));
    for(const b of janela.querySelectorAll('[data-cor]'))b.setAttribute('aria-pressed',String(!apagar&&b.dataset.cor===cor));
  }
  function lembrar(){
    if(pilha.length>=14)pilha.shift();
    pilha.push({pixels:ctx.getImageData(0,0,tela.width,tela.height),vazio});
    aviso();
  }
  function desfazer(){
    if(ocupado||ativo!==null||!pilha.length)return;
    const anterior=pilha.pop();
    tela.width=anterior.pixels.width;tela.height=anterior.pixels.height;
    ctx.putImageData(anterior.pixels,0,0);
    vazio=anterior.vazio;
    aviso();atualizar();
  }
  function limpar(){
    if(ocupado||ativo!==null)return;
    lembrar();
    tela.width=largura;tela.height=altura;
    vazio=true;apagar=false;atualizar();
  }
  function semTinta(){
    const dados=ctx.getImageData(0,0,tela.width,tela.height).data;
    for(let i=3;i<dados.length;i+=4)if(dados[i])return false;
    return true;
  }
  async function carregar(arquivo,original=false){
    if(ocupado||ativo!==null)return;
    if(original?!embutida.test(arquivo):!tipos.test(arquivo.type))return aviso('Escolha uma imagem PNG, JPG ou WebP.');
    if(!original&&arquivo.size>24000000)return aviso('Escolha uma imagem de até 24 MB.');
    let url;
    ocupado=true;atualizar();aviso('Abrindo imagem…');
    try{
      url=original?arquivo:URL.createObjectURL(arquivo);
      const img=new Image();
      img.src=url;
      await img.decode();
      if(!janela.open)return;
      const w=img.naturalWidth,h=img.naturalHeight;
      if(!w||!h||w*h>60000000)throw Error();
      if(!original)lembrar();
      const fator=largura/Math.max(w,h);
      tela.width=Math.max(1,Math.round(w*fator));
      tela.height=Math.max(1,Math.round(h*fator));
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(img,0,0,tela.width,tela.height);
      vazio=semTinta();apagar=false;
      aviso(vazio?'A imagem está transparente. Desenhe ou importe outra.':'');
    }catch{
      aviso('Não foi possível abrir esta imagem. Escolha outra.');
    }finally{
      if(url&&!original)URL.revokeObjectURL(url);
      ocupado=false;atualizar();
    }
  }
  function ponto(e){
    const r=tela.getBoundingClientRect();
    return [(e.clientX-r.left)*tela.width/r.width,(e.clientY-r.top)*tela.height/r.height];
  }
  function desenhar(e){
    const proximo=ponto(e);
    ctx.beginPath();ctx.moveTo(...ultimo);ctx.lineTo(...proximo);ctx.stroke();
    ultimo=proximo;
  }
  tela.onpointerdown=e=>{
    if(ocupado||ativo!==null||e.button!==0||(vazio&&apagar))return;
    e.preventDefault();tela.setPointerCapture(e.pointerId);
    ativo=e.pointerId;lembrar();
    ctx.globalCompositeOperation=apagar?'destination-out':'source-over';
    ctx.lineWidth=Number(el('traco').value)*(apagar?3:1);
    ctx.strokeStyle=ctx.fillStyle=cor;
    ctx.lineCap=ctx.lineJoin='round';
    ultimo=ponto(e);
    ctx.beginPath();ctx.arc(...ultimo,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();
    vazio=false;atualizar();
  };
  tela.onpointermove=e=>{
    if(e.pointerId!==ativo)return;
    const pontos=e.getCoalescedEvents?.();
    for(const amostra of pontos?.length?pontos:[e])desenhar(amostra);
  };
  tela.onpointerup=tela.onpointercancel=tela.onlostpointercapture=e=>{
    if(e.pointerId!==ativo)return;
    if(e.type==='pointerup')desenhar(e);
    ativo=null;ctx.globalCompositeOperation='source-over';
    if(apagar)vazio=semTinta();
    atualizar();
  };
  for(const b of janela.querySelectorAll('[data-cor]')){
    b.onclick=()=>{cor=b.dataset.cor;apagar=false;atualizar()};
  }
  el('lapis').onclick=()=>{apagar=false;atualizar()};
  el('borracha').onclick=()=>{apagar=true;atualizar()};
  el('limpar').onclick=limpar;el('voltar').onclick=desfazer;
  el('importar').onclick=()=>el('arquivo').click();
  el('arquivo').onchange=e=>{
    const arquivo=e.target.files[0];
    e.target.value='';
    if(arquivo)carregar(arquivo);
  };
  if(!paper)janela.onpaste=e=>{
    const arquivo=Array.from(e.clipboardData?.files||[]).find(f=>f.type.startsWith('image/'));
    if(arquivo){e.preventDefault();carregar(arquivo)}
  };
  janela.onkeydown=e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();desfazer()}
  };
  el('cancelar').onclick=el('fechar').onclick=()=>janela.close();
  el('excluir').onclick=async()=>{
    const sim=await confirmarNoMapa({titulo:paper?'Apagar este manuscrito?':'Excluir esta imagem?',
     texto:paper?'O manuscrito será removido da memória.':'A imagem será removida deste tópico.',aceitar:'Excluir',perigo:true});
    if(sim&&janela.open){janela.close();save('')}
  };
  el('salvar').onclick=()=>{
    if(ocupado||ativo!==null||vazio)return;
    let resultado;
    try{resultado=comprimir(tela)}catch{aviso('Não foi possível salvar. Tente uma imagem menor.');return}
    janela.close();save(resultado);
  };
  janela.onclose=()=>janela.remove();
  document.body.append(janela);janela.showModal();
  atualizar();
  if(image)carregar(image,true);
}
