import { createServer } from 'node:http';
import './build.mjs';

const {default:worker}=await import('../dist/server/index.js');
const option=name=>{
 const index=process.argv.indexOf(name);
 return index<0?undefined:process.argv[index+1];
};
const port=Number(option('--port')??process.env.PORT??4173);
const host=option('--host')??'0.0.0.0';
const server=createServer(async (incoming,outgoing)=>{
 // GET e HEAD chegam ao Worker com os cabeçalhos do navegador, como no Site,
 // para que If-None-Match funcione. Os demais métodos seguem sem cabeçalhos nem corpo.
 const headers=new Headers();
 if(['GET','HEAD'].includes(incoming.method))
  for(const [name,value] of Object.entries(incoming.headers))for(const item of [].concat(value))headers.append(name,item);
 const request=new Request('http://127.0.0.1:'+port+incoming.url,{method:incoming.method,headers});
 const response=await worker.fetch(request,{});
 outgoing.writeHead(response.status,Object.fromEntries(response.headers));
 outgoing.end(Buffer.from(await response.arrayBuffer()));
});
server.listen(port,host,()=>process.stdout.write('Atlas Viral em http://127.0.0.1:'+port+'/\n'));
