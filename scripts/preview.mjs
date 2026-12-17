import { createServer } from 'node:http';
import './build.mjs';
import {atenderAxonSimulado} from './axon-simulado.mjs';

const {default:worker}=await import('../dist/server/index.js');
const option=name=>{
 const index=process.argv.indexOf(name);
 return index<0?undefined:process.argv[index+1];
};
const port=Number(option('--port')??process.env.PORT??4173);
const host=option('--host')??'0.0.0.0';
const server=createServer(async (incoming,outgoing)=>{
 // Backend de Axon simulado para mapa-axon.html. Solo existe en la prévia local.
 if(await atenderAxonSimulado(incoming,outgoing))return;
 const request=new Request('http://127.0.0.1:'+port+incoming.url,{method:incoming.method});
 const response=await worker.fetch(request,{});
 outgoing.writeHead(response.status,Object.fromEntries(response.headers));
 outgoing.end(Buffer.from(await response.arrayBuffer()));
});
server.listen(port,host,()=>process.stdout.write('Atlas Viral em http://127.0.0.1:'+port+'/\n'));
