// Backend de Axon SIMULADO para la prévia local (npm run dev).
// Las rutas viven en dist/mapa-axon-simulado.js; aquí sólo se guarda
// el estado en .axon-simulado/estado.json, fuera de git.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {crearSimulado} from '../dist/mapa-axon-simulado.js';
export {TEMA_DEMO,semilla} from '../dist/mapa-axon-simulado.js';

export const PREFIJO='/axon-sim';
const archivo=process.env.AXON_SIM_ARCHIVO||join(dirname(fileURLToPath(import.meta.url)),'..','.axon-simulado','estado.json');
const atender=crearSimulado({
 async leer(){try{return JSON.parse(await readFile(archivo,'utf8'))}catch{return null}},
 async escribir(estado){
  await mkdir(dirname(archivo),{recursive:true});
  await writeFile(archivo,JSON.stringify(estado,null,1));
 }
});

async function leerCuerpo(incoming){
 const partes=[];
 for await(const p of incoming)partes.push(p);
 if(!partes.length)return undefined;
 return JSON.parse(Buffer.concat(partes).toString('utf8'));
}

// Devuelve true si atendió la petición.
export async function atenderAxonSimulado(incoming,outgoing){
 const url=new URL(incoming.url,'http://local');
 if(url.pathname!==PREFIJO&&!url.pathname.startsWith(PREFIJO+'/'))return false;
 let cuerpo,r;
 try{cuerpo=await leerCuerpo(incoming)}catch{r={status:400,body:{error:'Invalid JSON body'}}}
 r??=await atender({metodo:incoming.method,ruta:url.pathname.slice(PREFIJO.length)||'/',query:url.searchParams,cuerpo,
  autorizacion:incoming.headers.authorization,token:incoming.headers['x-access-token']});
 outgoing.writeHead(r.status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
 outgoing.end(JSON.stringify(r.body));
 return true;
}
