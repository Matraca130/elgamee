import {prepararIndice} from './mapa-sin-red.mjs';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {extname,join} from 'node:path';
import {arquivosPublicos} from './arquivos-publicos.mjs';
import {paquetePlan} from './atlas-plan-paquete.mjs';

const types={
 '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.webp':'image/webp'
};

// Site, prévia estática e computador partem dos mesmos arquivos. A identificação
// só entra no HTML online depois de gerar o pacote, para não alterar o próprio hash.
export async function gerarPublicacao(dist){
 const assets={};
 for(const file of await arquivosPublicos(dist)){
  const buffer=await readFile(join(dist,file));
  assets['/'+file]={type:types[extname(file)],base64:buffer.toString('base64')};
 }
 prepararIndice(assets);
 const plan=await paquetePlan(assets);
 const html=assets['/mapa-mental.html'];
 const codigo=plan.versao.sha256.slice(0,12);
 const pagina=Buffer.from(html.base64,'base64').toString('utf8');
 if(!pagina.includes('</head>'))throw Error('Cabeçalho do mapa ausente');
 html.base64=Buffer.from(pagina.replace('</head>','<meta name="atlas-edicao" content="'+codigo+'">\n</head>')).toString('base64');
 // O ETag usa os bytes finais servidos, já com o índice offline e a edição do mapa.
 for(const asset of Object.values(assets)){
  asset.etag='"'+createHash('sha256').update(Buffer.from(asset.base64,'base64')).digest('hex').slice(0,20)+'"';
 }
 return {assets,plan};
}
