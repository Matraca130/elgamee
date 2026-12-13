import {gerarPublicacao} from './publicacao-atlas.mjs';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('..',import.meta.url));
const dist=join(root,'dist');
const {assets,plan}=await gerarPublicacao(dist);
const worker=await readFile(join(root,'worker/index.js'),'utf8');
await mkdir(join(dist,'server'),{recursive:true});
await mkdir(join(dist,'.openai'),{recursive:true});
await Promise.all([
 writeFile(join(dist,'server/index.js'),'const SITE_ASSETS = '+JSON.stringify(assets)+';\nconst ARCHIVO_PLAN = '+JSON.stringify(plan)+';\n'+worker),
 copyFile(join(root,'.openai/hosting.json'),join(dist,'.openai/hosting.json'))
]);
