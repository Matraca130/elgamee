// As coordenadas vêm do mesmo plano das palavras, antes de aplicar o zoom.
// Se o destino tem outros filhos, só as raízes marcadas mudam de lugar.
export function raizesDoGrupo(indice,g){
 const propria=g.pai.parent&&indice.filhos.get(g.pai.id)?.length===g.ramos.length;
 return propria?[g.pai]:g.ramos;
}
const unir=(a,b)=>({l:Math.min(a.l,b.l),r:Math.max(a.r,b.r),t:Math.min(a.t,b.t),b:Math.max(a.b,b.b)});
const margem=(a,x,y=x)=>({l:a.l-x,r:a.r+x,t:a.t-y,b:a.b+y});
const toca=(a,b)=>a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t;
function limites(q,raiz){
 const a=q.box;
 const ramo=q.n.parent===raiz;
 const topo=!q.n.parent||ramo?17:0;
 return unir(a,{l:q.x-q.w/2-(ramo?12:0),r:q.x+q.w/2+(ramo?12:0),t:q.y-q.h/2-topo,b:q.y+q.h/2});
}

// Uma palavra de fora pode ficar entre membros depois de um arraste.
// Recortar a faixa ocupada por ela, inclusive quando toca o limite do grupo.
function faixas(a,fora){
 const ys=[...new Set([a.t,a.b,...fora.flatMap(o=>[Math.max(o.t,a.t),Math.min(o.b,a.b)])])].sort((a,b)=>a-b);
 const linhas=new Map();
 const ligar=(x,y,u,v)=>{
  if(x===u&&y===v)return;
  const chave=x+','+y;
  if(!linhas.has(chave))linhas.set(chave,[]);
  linhas.get(chave).push([[x,y],[u,v]]);
 };
 const expostas=(lista,coberta,y,baixo)=>{
  for(const [l,r] of lista){
   let x=l;
   const ligarAte=u=>baixo?ligar(u,y,x,y):ligar(x,y,u,y);
   for(const [i,j] of coberta){
    if(j<=x)continue;
    if(i>=r)break;
    if(i>x)ligarAte(i);
    x=Math.max(x,j);
    if(x>=r)break;
   }
   if(x<r)ligarAte(r);
  }
 };
 fora.sort((p,q)=>p.l-q.l);
 let anterior=[];
 for(let i=0;i<ys.length;i++){
  const y=ys[i],b=ys[i+1],lista=[];
  if(b!==undefined){
   let x=a.l;
   for(const o of fora){
    if(o.b<=y||o.t>=b)continue;
    if(x<o.l)lista.push([x,o.l]);
    x=Math.max(x,o.r);
   }
   if(x<a.r)lista.push([x,a.r]);
   for(const [l,r] of lista){ligar(l,b,l,y);ligar(r,y,r,b)}
  }
  expostas(lista,anterior,y,false);
  expostas(anterior,lista,y,true);
  anterior=lista;
 }
 const aneis=[];
 while(linhas.size){
  const pontos=[],inicio=linhas.keys().next().value;
  let chave=inicio;
  do{
   const opcoes=linhas.get(chave);
   if(!opcoes)break;
   const [p,q]=opcoes.pop();
   if(!opcoes.length)linhas.delete(chave);
   pontos.push(p);
   chave=q.join(',');
  }while(chave!==inicio);
  const cantos=pontos.filter(([x,y],i)=>{
   const [u,v]=pontos[(i+1)%pontos.length],[l,t]=pontos[(i+pontos.length-1)%pontos.length];
   return !(l===x&&u===x||t===y&&v===y);
  });
  if(cantos.length>=4)aneis.push(cantos);
 }
 return aneis;
}

export function contorno(a,fora=[]){
 const cortes=fora.filter(o=>toca(a,o));
 const aneis=cortes.length?faixas(a,cortes):[[[a.l,a.t],[a.r,a.t],[a.r,a.b],[a.l,a.b]]];
 let d='',alca=null;
 for(const pts of aneis){
  for(let i=0;i<pts.length;i++){
   const [x,y]=pts[i],[l,t]=pts[(i+pts.length-1)%pts.length],[r,b]=pts[(i+1)%pts.length];
   // Preferir o meio da borda superior mais larga para o puxador.
   if(y===b&&r-x>=60&&(!alca||y<alca.y||y===alca.y&&r-x>alca.largura))
    alca={x:(x+r)/2,y,largura:r-x};
   const raio=Math.min(20,(Math.abs(l-x)+Math.abs(t-y))/2,(Math.abs(r-x)+Math.abs(b-y))/2);
   const ate=(a,b)=>a+Math.sign(b-a)*raio;
   d+=(i?'L':'M')+ate(x,l)+' '+ate(y,t)+'Q'+x+' '+y+' '+ate(x,r)+' '+ate(y,b);
  }
  d+='Z';
 }
 return {d,alca};
}

// A ordem invertida reserva espaço para os contornos internos antes
// de medir os externos. Ao recolher, entram apenas os títulos visíveis.
export function molduras(graph,indice,compact){
 if(!indice.destinos.size)return [];
 const raiz=graph.visible[0].n.id,caixas=new Map(),totais=new Map(),fim=new Map(),quadros=[];
 for(let i=graph.visible.length-1;i>=0;i--){
  const q=graph.visible[i],id=q.n.id,caixa=limites(q,raiz);
  caixas.set(q,caixa);
  fim.set(q,q.kids.length?fim.get(q.kids.at(-1)):i);
  let total=caixa;
  for(const filho of q.kids)total=unir(total,totais.get(filho));
  const g=indice.destinos.get(id);
  if(g){
   const raizes=raizesDoGrupo(indice,g);
   const propria=raizes[0]===g.pai;
   const alvos=propria?[q]:q.kids.filter(k=>indice.membros.get(k.n.id)===g);
   if(alvos.length){
    const area=propria?total:alvos.map(k=>totais.get(k)).reduce(unir);
    const a=margem(area,compact?11:15,compact?9:13);
    quadros.push({g,alvos,raizes,a,area});
    total=unir(total,margem(a,1,8));
   }
  }
  totais.set(q,total);
 }
 // Se os grupos já estavam muito próximos, dividir a folga entre eles.
 // A alça do de baixo pode ficar na borda inferior sem deslocar palavras.
 for(const f of quadros)for(const h of quadros){
  if(f.a.r<=h.a.l||f.a.l>=h.a.r||f.area.b>h.area.t)continue;
  if(h.a.t-f.a.b<8){
   const espaco=Math.max(1,(h.area.t-f.area.b-6)/2);
   f.a.b=Math.min(f.a.b,f.area.b+espaco);
   h.a.t=Math.max(h.a.t,h.area.t-espaco);
  }
  if(h.a.t-f.a.b<14)h.baixo=true;
 }
 for(const f of quadros){
  const fora=[],alvos=new Set(f.alvos);
  for(let i=0;i<graph.visible.length;i++){
   const q=graph.visible[i];
   if(alvos.has(q)){i=fim.get(q);continue}
   const b=margem(caixas.get(q),4);
   if(toca(f.a,b))fora.push(b);
  }
  f.recortes=fora;
  Object.assign(f,contorno(f.a,fora));
  if(f.baixo&&f.alca){
   const x=(f.a.l+f.a.r)/2,y=f.a.b;
   const punho={l:x-26,r:x+26,t:y-11,b:y+11};
   if(!fora.some(b=>toca(b,punho)))f.alca={x,y};
  }
 }
 return quadros.reverse();
}

const ns='http://www.w3.org/2000/svg';
const svg=nome=>document.createElementNS(ns,nome);
function elemento(){
 const conjunto=svg('g'),titulo=svg('title'),fundo=svg('path'),borda=svg('path'),alca=svg('g');
 conjunto.classList.add('gc-grupo');fundo.classList.add('gc-fundo');borda.classList.add('gc-borda');
 alca.classList.add('gc-alca');
 alca.innerHTML='<rect x="-23" y="-10" width="46" height="20" rx="10"/><path d="M-9 -3h.1M0 -3h.1M9 -3h.1M-9 3h.1M0 3h.1M9 3h.1"/>';
 conjunto.append(titulo,fundo,borda,alca);
 return {conjunto,titulo,fundo,borda,alca};
}

export function camadaGrupos(antes){
 const tela=svg('svg'),itens=[];
 tela.id='gc-camada';tela.setAttribute('width','1');tela.setAttribute('height','1');
 tela.setAttribute('aria-hidden','true');
 antes.before(tela);
 let ativo=null;
 return {
  ativar(id){
   ativo=id;
   for(const {conjunto} of itens)conjunto.classList.toggle('gc-movendo',conjunto.dataset.grupo===id);
  },
  desenhar(graph,indice,compact){
   const quadros=molduras(graph,indice,compact);
   graph.molduras=quadros;
   while(itens.length>quadros.length)itens.pop().conjunto.remove();
   for(const [i,{g,d,alca,alvos}] of quadros.entries()){
    if(!itens[i]){itens[i]=elemento();tela.append(itens[i].conjunto)}
    const el=itens[i];
    // O puxador deve ficar sob o ponteiro até soltar, mesmo quando a
    // moldura cruza outra palavra ou deixa de ter uma vizinha próxima.
    const {x,y}=alvos[0];
    if(ativo===g.pai.id&&el.grupo===g){
     el.conjunto.setAttribute('transform','translate('+(x-el.x)+' '+(y-el.y)+')');
     continue;
    }
    el.x=x;el.y=y;el.conjunto.removeAttribute('transform');
    if(el.grupo!==g){
     el.grupo=g;el.conjunto.dataset.grupo=g.pai.id;
     el.conjunto.style.color=g.cor;
     el.titulo.textContent='Arraste para mover '+g.codigo+' · '+g.pai.title;
     el.conjunto.classList.toggle('gc-movendo',ativo===g.pai.id);
    }
    if(el.d!==d){
     el.d=d;
     el.fundo.setAttribute('d',d);el.borda.setAttribute('d',d);
    }
    el.alca.style.display=alca?'':'none';
    if(alca)el.alca.setAttribute('transform','translate('+alca.x+' '+alca.y+')');
   }
   if(!ativo&&quadros.length){
    const orig=graph.bounds;let b={l:orig.left,r:orig.right,t:orig.top,b:orig.bottom};
    for(const {a} of quadros)b=unir(b,margem(a,2,12));
    graph.bounds={left:b.l,right:b.r,top:b.t,bottom:b.b};
    const m=graph.bounds;m.w=m.right-m.left;m.h=m.bottom-m.top;
   }
  }
 };
}
