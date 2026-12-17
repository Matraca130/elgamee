// Backend de Axon simulado que corre dentro del navegador, para publicar la
// prueba como página estática sin servidor. Usa las mismas rutas que
// scripts/axon-simulado.mjs y guarda su estado en el almacenamiento dado.
import {crearSimulado} from './mapa-axon-simulado.js';
import {transporteSimulado} from './mapa-axon-adaptador.js';

export function transporteNavegador(almacen=globalThis.localStorage,clave='axon-sim-estado-v1'){
 const atender=crearSimulado({
  leer(){try{return JSON.parse(almacen.getItem(clave))}catch{return null}},
  escribir(e){try{almacen.setItem(clave,JSON.stringify(e))}catch{}}
 });
 const fetchImpl=async(url,{method='GET',headers={},body}={})=>{
  const u=new URL(url,'http://sim.local');
  const r=await atender({metodo:method,ruta:u.pathname.replace(/^\/axon-sim/,'')||'/',query:u.searchParams,
   cuerpo:body?JSON.parse(body):undefined,autorizacion:headers.Authorization,token:headers['X-Access-Token']});
  return new Response(JSON.stringify(r.body),{status:r.status,headers:{'Content-Type':'application/json'}});
 };
 return transporteSimulado({fetchImpl});
}
