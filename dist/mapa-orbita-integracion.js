// La misma rama editable sirve para el mapa, la órbita y el recorrido guiado.
// Las propuestas no cambian el libro hasta que el estudiante las confirma.
const util = s => s.ids.length >= 2;
export const tieneOrbitas = p => !!(p.secuencias?.some(util) || p.nodes.some(n => n.ciclo?.enlaces.length > 0));

export function anclasOrbitales(p) {
 const nodos = new Map(p.nodes.map(n => [n.id, n]));
 const anclas = new Map();
 for (const s of p.secuencias || []) {
  if (!s.nombre || !util(s)) continue;
  const a = nodos.get(s.ids[0])?.parent;
  if (a && !anclas.has(a) && s.ids.every(id => nodos.get(id)?.parent === a)) anclas.set(a, 's:' + s.id);
 }
 return anclas;
}

export function cicloNuevo(antes, despues) {
 const previas = new Map((antes.secuencias || []).map(s => [s.id, s]));
 const modificadas = (despues.secuencias || []).filter(s => util(s) && s.nombre &&
  JSON.stringify(s) !== JSON.stringify(previas.get(s.id)));
 const nodos = new Map(antes.nodes.map(n => [n.id, n]));
 const actuales = new Map(despues.nodes.map(n => [n.id, n]));
 const rutas = modificadas.map(s => ({id:'s:' + s.id, ids:s.ids}));
 for (const n of despues.nodes) {
  if (n.ciclo?.enlaces.length > 0 && JSON.stringify(n.ciclo) !== JSON.stringify(nodos.get(n.id)?.ciclo))
   rutas.push({id:'c:' + n.id, ids:n.ciclo.etapas.map(e => e.id)});
 }
 if (!rutas.length) return null;
 const etapas = new Set(rutas.flatMap(r => r.ids));
 // Un detalle también puede ser secuencia. Preferir su ruta exterior.
 const principal = rutas.find(r => !etapas.has(actuales.get(r.ids[0])?.parent)) || rutas[0];
 const plegar = new Set();
 const padresPrevios = new Set(antes.nodes.map(n => n.parent));
 for (const r of rutas) {
  const a = actuales.get(actuales.get(r.ids[0])?.parent);
  // No plegar el centro, apuntes anteriores ni ramas ajenas al recorrido.
  if (!a?.parent || padresPrevios.has(a.id) || !r.ids.every(id => actuales.get(id)?.parent === a.id)) continue;
  if (despues.nodes.every(n => n.parent !== a.id || etapas.has(n.id))) plegar.add(a.id);
 }
 return {ruta:principal.id, plegar};
}

export function plegarConjunto(p, cambio, elegido) {
 if (!cambio?.plegar.size) return elegido;
 const nodos = new Map(p.nodes.map(n => [n.id, n]));
 for (const id of cambio.plegar) nodos.get(id).collapsed = true;
 for (let n = nodos.get(elegido); n; n = nodos.get(n.parent)) {
  if (cambio.plegar.has(n.id)) elegido = n.id;
 }
 return elegido;
}
