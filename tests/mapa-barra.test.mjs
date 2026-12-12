import test from 'node:test';
import assert from 'node:assert/strict';
import {lerAtalhos,atalhosVisiveis} from '../dist/mapa-barra.js';

test('a barra começa com as ações de estudo e aceita retirar todos os atalhos',()=>{
 const padrao=['keywords','search','focus'];
 for(const raw of [null,undefined,'{','null','"search"','{}'])assert.deepEqual(lerAtalhos(raw),padrao);
 assert.deepEqual(lerAtalhos('[]'),[]);
 assert.deepEqual(lerAtalhos('["effects","new","full","list","effects","constructor",1,{}]'),['effects','new','full','list']);
});

test('reduzir o espaço do mapa preserva a ordem escolhida e devolve os atalhos ao ampliá-lo',()=>{
 const todos=['new','effects','list','keywords','focus','full','search'];
 const pins=lerAtalhos(JSON.stringify(todos));
 assert.deepEqual(atalhosVisiveis(pins,320),['new','effects']);
 assert.deepEqual(atalhosVisiveis(pins,390),['new','effects','list']);
 assert.deepEqual(atalhosVisiveis(pins,200),[]);
 for(let w=240;w<950;w++)assert.ok(atalhosVisiveis(pins,w).length<=atalhosVisiveis(pins,w+1).length);
 assert.deepEqual(atalhosVisiveis(pins,1280),todos);
 assert.deepEqual(pins,todos);
});
