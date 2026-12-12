import {page,makeNode,rootOf} from './mapa-modelo.js';
function example(avatar,title,note,topics){
 const p=page(title,avatar,note);
 for(const [label,icon,...rows] of topics){
  const topic=makeNode(p,rootOf(p),label,'',{icon});
  for(const [title,note] of rows)makeNode(p,topic,title,note);
 }
 return p;
}
export function initial(){
 const pages=[
 example('cruzi','Trypanosoma cruzi','Doença de Chagas',[
  ['Morfologia','scope',['Tripomastigota','Forma alongada e flagelada'],['Amastigota','Forma arredondada'],['Epimastigota','Cinetoplasto anterior']],
  ['Ciclo biológico','cycle',['No barbeiro','Epimastigotas se dividem'],['Na célula','Amastigotas se multiplicam'],['No sangue','Circulam tripomastigotas']],
  ['Transmissão','flow',['Vetorial','Fezes do barbeiro'],['Oral','Alimentos contaminados'],['Congênita','Da gestante ao feto']],
  ['Hospedeiros','host',['Vetor','Barbeiro (triatomíneo)'],['Mamíferos','Incluem o ser humano'],['Reservatórios','Gambás, tatus e cães']]
 ]),
 example('gondii','Toxoplasma gondii','Toxoplasmose',[
  ['Morfologia','scope',['Oocisto','Forma ambiental'],['Taquizoíto','Multiplicação rápida'],['Bradizoíto','Dentro do cisto tecidual']],
  ['Ciclo biológico','cycle',['Nos felinos','Reprodução sexuada'],['No ambiente','Esporulação do oocisto'],['Nos tecidos','Formação de cistos']],
  ['Transmissão','flow',['Ambiental','Água ou solo contaminado'],['Alimentar','Cistos na carne malpassada'],['Congênita','Via placentária']],
  ['Hospedeiros','host',['Definitivos','Gato e outros felídeos'],['Intermediários','Aves e mamíferos'],['Ser humano','Hospedeiro intermediário']]
 ]),
 example('influenza','Influenza A','Vírus respiratório',[
  ['Morfologia','scope',['Genoma','RNA de fita simples'],['Polaridade','Negativa'],['Segmentos','Oito no tipo A']],
  ['Proteínas','cycle',['Hemaglutinina','Ligação à célula'],['Neuraminidase','Liberação de partículas'],['Subtipos','Combinações de H e N']],
  ['Variabilidade','flow',['Deriva antigênica','Mudanças graduais'],['Salto antigênico','Mudança abrupta no tipo A']],
  ['Tipos de vírus','host',[ 'A e B','Epidemias sazonais'],['C','Em geral, doença leve'],['D','Afeta sobretudo bovinos']]
 ])];
 return {v:1,current:pages[0].id,pages};
}
export const sources={
 cruzi:[['Guia da disciplina · págs. 263–265','./guia.html'],['CDC · Doença de Chagas','https://www.cdc.gov/dpdx/trypanosomiasisamerican/index.html']],
 gondii:[['CDC · Toxoplasmose','https://www.cdc.gov/dpdx/toxoplasmosis/index.html']],
 influenza:[['CDC · Tipos de influenza','https://www.cdc.gov/flu/about/viruses-types.html'],['CDC · Variação antigênica','https://www.cdc.gov/flu/about/viruses/change.html'],['Genoma do vírus influenza','https://pmc.ncbi.nlm.nih.gov/articles/PMC7119911/']]
};
