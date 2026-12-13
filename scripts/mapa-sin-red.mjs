import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex');
const permitido=/^(?:mapa-(?!vincular\.|sin-red\.)[a-z0-9-]+\.(?:css|js)|personajes-estudio\.js)(?:\?v=[a-z0-9.-]+)?$/i;

// Solo dependencias estáticas del documento. No recorremos imports diferidos,
// URL del alumno ni recursos de otras pantallas.
export function prepararIndice(assets){
 const contenido=ruta=>Buffer.from(assets['/'+ruta.split('?')[0]].base64,'base64');
 const archivos={};
 function agregar(ruta){
  if(Object.hasOwn(archivos,ruta))return;
  if(ruta!=='mapa-mental.html'&&!permitido.test(ruta))throw Error('Recurso de mapa inesperado: '+ruta);
  const bytes=contenido(ruta);
  archivos[ruta]=sha(bytes);
  if(ruta.includes('.css'))return;
  const refs=ruta.endsWith('.html')?/<(?:script|link)\s[^>]*?(?:src|href)="\.\/([^"]+\.(?:css|js)(?:\?[^"]*)?)"/g:
   /(?:\bfrom\s*|\bimport\s*)['"]\.\/([^'"]+\.js(?:\?[^'"]*)?)['"]/g;
  for(const [,ref] of bytes.toString().matchAll(refs))agregar(ref);
 }
 agregar('mapa-mental.html');
 const firma=sha(JSON.stringify(archivos));
 const sw=assets['/mapa-sin-red.js'];
 sw.base64=Buffer.from(contenido('mapa-sin-red.js').toString().replace('/*INDICE*/null',JSON.stringify({archivos,firma}))).toString('base64');
 return {archivos,firma};
}
