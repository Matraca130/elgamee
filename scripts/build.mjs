import {paquetePlan} from './atlas-plan-paquete.mjs';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { arquivosPublicos } from './arquivos-publicos.mjs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('..',import.meta.url));
const dist=join(root,'dist');
const types={
 '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.webp':'image/webp'
};
const assets={};
for(const file of await arquivosPublicos(dist)){
 const buffer=await readFile(join(dist,file));
 assets['/'+file]={type:types[extname(file)],base64:buffer.toString('base64')};
}
const plan=await paquetePlan(assets);
const worker=await readFile(join(root,'worker/index.js'),'utf8');
await mkdir(join(dist,'server'),{recursive:true});
await mkdir(join(dist,'.openai'),{recursive:true});
await Promise.all([
 writeFile(join(dist,'server/index.js'),'const SITE_ASSETS = '+JSON.stringify(assets)+';\nconst ARCHIVO_PLAN = '+JSON.stringify(plan)+';\n'+worker),
 copyFile(join(root,'.openai/hosting.json'),join(dist,'.openai/hosting.json'))
]);
