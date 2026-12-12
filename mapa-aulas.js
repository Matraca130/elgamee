// Este índice é da cursada pública. Não lê o livro nem registra consultas.
import helmintos from './mapa-aula-pulmao.js';
import tecidos from './mapa-aula-cestodos.js';
import protozoos from './mapa-aula-toxo.js';
import vetores from './mapa-aula-vetores.js';
import respiratorios from './mapa-aula-resp.js';
import hepatites from './mapa-aula-hepatites.js';
import {cursada,parciales} from './mapa-cursada.js';

const grupos=[
 ['Intestinales',helmintos],['Tisulares',tecidos],['Protozoos',protozoos],
 ['Vectores y zoonosis',vetores],['Respiratorios y herpes',respiratorios],['Hepatitis, VIH e inmunidad',hepatites]
];
export const consignas=parciales.filter(p=>!p.opcional);
export const normalizar=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const porFicha=new Map(cursada.map(f=>[f.id,f.nombre]));
const mini={taenia:'larva','toxo-serologia':'anticorpo',apicomplejos:'oocisto',amebas:'microscopio',platelmintos:'ovo',
 respiratorios:'pulmoes',ebv:'dna',oculares:'viral','hepatitis-ac':'figado',hanta:'pulmoes',ectos:'microscopio',vinchuca:'sangue',varicela:'dna','genes-vih':'rna'};
export const aulas=grupos.flatMap(([grupo,lista])=>lista.map(a=>{
 const nomes=a.fichas.map(id=>porFicha.get(id));
 const exames=consignas.filter(p=>a.prova.includes(p.id));
 const busca=[a.id,a.titulo,grupo,...nomes,...a.termos,...a.passos.map(p=>p.nome),...exames.map(p=>p.titulo)];
 return {...a,grupo,nomes,exames,mini:a.tipos[0]||mini[a.id]||'viral',busca:normalizar(busca.join(' '))};
}));
// Los identificadores sintéticos no colisionan con las semillas sin signo del mapa.
const idAula=id=>-[...id].reduce((h,c)=>(Math.imul(h,31)+c.charCodeAt(0))>>>0,1);
const porTipo=new Map(aulas.flatMap(a=>a.tipos.map(t=>[t,a])));
const chaves=aulas.flatMap(a=>[...a.termos,a.titulo].map(s=>[normalizar(s),a]))
 .filter(([s])=>s.length>1).sort(([a],[b])=>b.length-a.length);
export function buscarAula(texto,tipo){
 const s=' '+normalizar(texto)+' ';
 return chaves.find(([k])=>s.includes(' '+k+' '))?.[1]||porTipo.get(tipo);
}
// A ilustração abre já na variante pedida. O restante da aula fica ao alcance.
const saltos={
 dengue:[/fase febril/,/defervesc|baja la fiebre/,/fuga|extravas|hemoconcen/,/recuper/],
 flavivirus:[/dengue/,/zik/,/amarill|amarel|yfv/],
 hanta:[/reserv|colilargo|oligoryzomys/,/inhal|contac/,/subtip|oran|central plata|andes sur/],
 ectos:[/sarcop|sarna|escabio/,/pedicul|pioj|piolh|pthirus/,/pulga|pulex/,/garrapat|carrapat|ixod|argas/],
 vinchuca:[/triatoma/,/rhodnius/,/panstrongylus/,/cruzi|chagas|mastigot/],
 'genes-vih':[/gag|p17|p24|capside/,/pol|integras|proteas|transcript/,/env|gp ?(160|120|41)/],
 varicela:[/primoinfec/,/latencia/,/zoster|culebrilla|cobreiro|dermatoma/,/diferencial/],
 toxoplasma:[/oo[cq]u?ist|oocist/,/taqui/,/bradi|\b[qc]u?ist/,/huesped|hospede|heterox/],
 'toxo-serologia':[/seroconver/,/igm/,/avidez/],
 geohelmintos:[/trichur|tricur/,/ancylostoma/,/necator/,/strongyloid|estrongil/],
 influenza:[/influenza a/,/influenza b/,/influenza c/],
 respiratorios:[/rino|rhino/,/crup|parainfluenza|croup/,/sincicial|vsr|vrs|rsv|bronquiol|metapneumo|hmpv/,/sars|covid|corona/],
 'hepatitis-ac':[/hepatit[ie][s]? a|vha|hav/,/hepatit[ie][s]? b|hbv|vhb/,/hepatit[ie][s]? c|hcv|vhc/],
 vih:[/vih 1|hiv 1/,/vih 2|hiv 2/,/transcri/],oculares:[/adeno|conjuntiv/,/querat|cerat/,/cmv|citomegalo|retin/],
 enterobius:[/adulto/,/prurito/,/graham|cinta|fita/],giardia:[/quiste|cisto/,/trofo/,/disco/],
 taenia:[/teniasis|teniase/,/cisticerc/],hidatide:[/huevotaenido/,/oncosfera|hexacanto/,/protoesc|hidatide/],
 inmunidad:[/vacun|vacin/,/pasiva|pas[s]?iva|globulina/,/placenta|materna/],
 platelmintos:[/cestodo/,/fasciola/,/schistoso/],amebas:[/naegleria/,/acanthamoeba/,/balamuthia/]
};
export function pasoInicial(a,texto,tipo){
 const s=normalizar(texto);
 if(a.id==='toxoplasma'&&/bradi|taqui/.test(s))return /bradi/.test(s)?2:1;
 const i=saltos[a.id]?.findIndex(re=>re.test(s))??-1;
 const j=i>=0?i:saltos[a.id]?.findIndex(re=>re.test(normalizar(tipo)))??-1;
 return j>=0&&j<a.passos.length?j:0;
}
export function reconhecerTermo(n,t){
 const a=buscarAula(n?.title,t?.tipo)||buscarAula(n?.note);
 if(!a)return t;
 const manter=t&&t.tipo!=='livre';
 const base=manter?t:{id:t?.id??idAula(a.id),nome:a.titulo,tipo:a.mini};
 return {...base,aula:a.id,passo:pasoInicial(a,n?.title,base.tipo)};
}
