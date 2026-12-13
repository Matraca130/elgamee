import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {zipPlan} from '../dist/mapa-plan-zip.js';

// Lista pública explícita. Nunca leemos el directorio del usuario ni los apuntes.
const modulos=['atlas.mjs','atualizar.mjs','respuestas.mjs','sesion.mjs','vinculo.mjs'];
const archivos=[...modulos,'atalho.mjs','chave.mjs','Abrir-Atlas.command','Abrir-Atlas.cmd','LEEME.txt'];
const sha256=datos=>createHash('sha256').update(datos).digest('hex');
const recurso=/^\/(?:mapa-(?!vincular\.)[a-z0-9-]+\.(?:css|js)|personajes-estudio\.js|personajes-estudio\/[a-z0-9_-]+\.webp|(?:elenco-sprites|estudos-toxo-auli|influenza-broto-b)\.webp)$/i;

export async function paquetePlan(assets){
 const directos=await Promise.all(archivos.map(async name=>{
  let bytes=await readFile(new URL('../local/atlas-plan/'+name,import.meta.url));
  if(name.endsWith('.cmd'))bytes=Buffer.from(bytes.toString('utf8').replace(/\r?\n/g,'\r\n'));
  // Mostrar el sistema en el nombre incluso si el Explorador oculta la extensión.
  const destino=name==='Abrir-Atlas.cmd'?'Atlas-Windows.cmd':name==='Abrir-Atlas.command'?'Atlas-Mac.command':name;
  return ['Atlas-Plan/'+destino,bytes];
 }));
 const html=Buffer.from(assets['/mapa-mental.html'].base64,'base64').toString('utf8')
  .replace('</head>','<meta name="atlas-progresso-local"><meta name="atlas-plan-local"></head>')
  .replace('class="brand" href="./"','class="brand" href="https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/"');
 // La misma selección y el mismo orden sirven para el ZIP y la actualización.
 // El verificador, la clave pública y los accesos directos quedan fuera de la actualización.
 const cliente=Object.fromEntries(directos
  .filter(([ruta])=>modulos.includes(ruta.slice('Atlas-Plan/'.length)))
  .map(([ruta,bytes])=>[ruta.slice('Atlas-Plan/'.length),bytes.toString('base64')]));
 const rutas=['/mapa-mental.html',...Object.keys(assets).filter(p=>recurso.test(p))].sort();
 const web=rutas.map(ruta=>['Atlas-Plan/web'+ruta,ruta==='/mapa-mental.html'?
  Buffer.from(html):Buffer.from(assets[ruta].base64,'base64')]);
 const mapa=Object.fromEntries(web.map(([ruta,bytes])=>[ruta.slice('Atlas-Plan/web/'.length),bytes.toString('base64')]));
 const datosMapa=Buffer.from(JSON.stringify(mapa));
 const versao={formato:1,publicado:Date.now(),sha256:sha256(datosMapa),tamanho:datosMapa.length,
  cliente:sha256(JSON.stringify(cliente))};
 directos.push(['Atlas-Plan/versao.json',Buffer.from(JSON.stringify(versao))]);
 const zip=Buffer.from(zipPlan([...directos,...web]));
 // Guardamos el índice y las cabeceras del ZIP sin repetir los recursos del mapa
 // en el Worker. El navegador puede añadir su copia sin enviar ningún apunte.
 const partes=[],indiceWeb={},indiceCliente={};
 let desde=0,offset=0;
 for(const [nombre,datos] of [...directos,...web]){
  const inicio=offset+30+Buffer.byteLength(nombre);
  offset=inicio+datos.length;
  const modulo=nombre.slice('Atlas-Plan/'.length);
  if(Object.hasOwn(cliente,modulo)){
   partes.push(zip.subarray(desde,inicio).toString('base64'));
   indiceCliente[modulo]=partes.length;
   partes.push(cliente[modulo]);
   desde=offset;
  }else if(nombre.startsWith('Atlas-Plan/web/')){
   const ruta=nombre.slice('Atlas-Plan/web'.length);
   if(!zip.subarray(inicio,offset).equals(datos))throw Error('El formato del ZIP cambió');
   partes.push(zip.subarray(desde,inicio).toString('base64'));
   const clave=ruta.slice(1);
   indiceWeb[clave]=partes.length;
   // Solo el HTML local difiere del original del sitio.
   partes.push(mapa[clave]===assets[ruta].base64?{ruta}:mapa[clave]);
   desde=offset;
  }
 }
 partes.push(zip.subarray(desde).toString('base64'));
 // El instalador queda fuera del ZIP para poder fijar el hash de la descarga completa.
 const plantilla=await readFile(new URL('../local/atlas-plan/Atlas-Windows.bat',import.meta.url),'utf8');
 const windows=plantilla.replace('__ZIP_SHA256__',sha256(zip)).replace(/\r?\n/g,'\r\n');
 return {length:zip.length,partes,web:indiceWeb,cliente:indiceCliente,versao,windows};
}
