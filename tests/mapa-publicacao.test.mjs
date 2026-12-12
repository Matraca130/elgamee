import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gerarPublicacao} from '../scripts/publicacao-atlas.mjs';
import {atualizarMapa} from '../local/atlas-plan/atualizar.mjs';

test('o mapa do Site, a prévia e o pacote instalado no PC compartilham a edição e todos os módulos',async t=>{
 const root=fileURLToPath(new URL('../',import.meta.url));
 const dir=await mkdtemp(join(tmpdir(),'atlas-edicao-'));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 const {assets,plan}=await gerarPublicacao(join(root,'dist'));
 const versao=plan.versao;
 const codigo=versao.sha256.slice(0,12);
 const site=Buffer.from(assets['/mapa-mental.html'].base64,'base64').toString();
 assert.ok(site.includes('name="atlas-edicao" content="'+codigo+'"'));
 const pages=join(dir,'pages');
 execFileSync(process.execPath,[join(root,'scripts/exportar-pages.mjs'),pages]);
 const pagina=await readFile(join(pages,'mapa-mental.html'),'utf8');
 assert.equal(pagina.replace('<meta name="atlas-progresso-local">\n',''),site);
 const mapa=Object.fromEntries(Object.entries(plan.web).map(([nome,i])=>{
  const parte=plan.partes[i];
  return [nome,typeof parte==='string'?parte:assets[parte.ruta].base64];
 }));
 await writeFile(join(dir,'versao.json'),JSON.stringify({...versao,publicado:1,sha256:'0'.repeat(64)}));
 const app=await atualizarMapa({dir,carpeta:dir,fetchImpl:async url=>Response.json(url.endsWith('versao.json')?versao:mapa)});
 t.after(app.fechar);
 assert.equal(app.estado().edicao,codigo);
 assert.ok(app.recursos.has('mapa-barra.js'));
 assert.ok(app.recursos.has('mapa-tela.js'));
 for(const [nome,bytes] of app.recursos){
  if(nome==='mapa-mental.html')continue;
  assert.equal(bytes.toString('base64'),assets['/'+nome].base64,nome);
  assert.deepEqual(bytes,await readFile(join(pages,nome)),nome);
 }
});
