// Sólo se recorren ramas conectadas al centro. El índice de hijos permite
// contar una rama profunda sin recursión y sin depender del orden de sus hojas.
export function masasPorRama(nodes){
 const centro=nodes[0]?.id;
 if(centro==null)return [];
 const hijos=new Map(),vistos=new Set([centro]);
 for(let i=1;i<nodes.length;i++){
  const {id,parent}=nodes[i];
  if(id==null||parent==null||vistos.has(id))continue;
  vistos.add(id);
  if(!hijos.has(parent))hijos.set(parent,[]);
  hijos.get(parent).push(id);
 }
 const ramas=[],pila=[];
 for(const id of hijos.get(centro)||[]){
  pila.push(id);
  let masa=0;
  while(pila.length){
   const descendientes=hijos.get(pila.pop());
   masa++;
   if(descendientes)for(const hijo of descendientes)pila.push(hijo);
  }
  ramas.push({id,sector:ramas.length%4,masa});
 }
 return ramas;
}

export function nuevosEstallidos(antes,despues){
 if(!antes)return [];
 const masas=new Map(antes.map(rama=>[rama.id,rama.masa]));
 return despues.filter(({id,masa})=>masa>=10&&(masas.get(id)??0)<10);
}
