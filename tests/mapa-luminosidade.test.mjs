import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {corDoNivel,palettes} from '../dist/mapa-efeitos.js';

const css=readFileSync(new URL('../dist/mapa-luminosidade.css',import.meta.url),'utf8');
const rgb=hex=>hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255);
const misturar=(a,b,p)=>a.map((v,i)=>v*p/100+b[i]*(1-p/100));
function luminancia(cor){
 const [r,g,b]=cor.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return .2126*r+.7152*g+.0722*b;
}
const contraste=(fundo,tinta)=>(luminancia(fundo)+.05)/(luminancia(tinta)+.05);

test('os quatro tons de cada ramo continuam distintos e legíveis no céu claro',()=>{
 const ceu=rgb(css.match(/body\[data-luz="claro"\]\{\s*--ceu:(#\w+)/)[1]);
 const [,principal,escuro]=css.match(/var\(--tom-fio,(\d+)%\),(#\w+)/);
 const tons=[...css.matchAll(/path\[stroke\$="([^"]+)"\]\{--tom-fio:(\d+)%/g)];
 const misturas=[...css.matchAll(/--cor-fio:color-mix\(in srgb,var\(--map-color-(\d+)\) (\d+)%,(#\w+)/g)];
 for(const {title,tones} of Object.values(palettes)){
  assert.equal(misturas.length,tones.length);
  for(const [,indice,peso,base] of misturas){
   const cor=misturar(rgb(tones[indice]),rgb(base),peso);
   let anterior=0;
   for(const nivel of [1,2,3,4]){
    const traco=corDoNivel(indice,'tones',nivel);
    const pesoNivel=tons.find(([,final])=>traco.endsWith(final))?.[2]??principal;
    const tinta=misturar(cor,rgb(escuro),pesoNivel);
    const visivel=misturar(tinta,ceu,[92,100,96,96][nivel-1]);
    const caso=title+' · cor '+indice+' · nível '+nivel;
    assert.ok(luminancia(tinta)>anterior,caso);
    assert.ok(contraste(ceu,visivel)>=3,caso);
    anterior=luminancia(tinta);
   }
  }
 }
});

test('o reforço de opacidade não se aplica aos alvos de clique, traços invisíveis e halos',()=>{
 const reforcos=[...css.matchAll(/([^{}]*#paths[^{}]*)\{[^{}]*opacity:\s*1\b/g)];
 assert.equal(reforcos.length,1);
 assert.match(reforcos[0][1],/path\[stroke\*="--map-color-"\]\[opacity="0.68"\]:not\(\.edge-target,\.branch-glow\)/);
});
