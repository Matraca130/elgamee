// Claves de mapa-curso-indice.js. En los virus se compara el genoma del virión.
// El ADN celular de parásitos y vectores queda fuera de los grupos de Baltimore.
const ictv=family=>{
 const id=family.toLowerCase();
 return ['ICTV · '+family,'https://ictv.global/report/chapter/'+id+'/'+id];
};

const positivo={
 label:'ARN positivo (+)',
 note:'Tiene la polaridad de un mensajero. En el grupo IV puede traducirse al entrar en la célula. Los retrovirus siguen otra vía.',
 children:[
  {
   label:'Picornaviridae',
   note:'Grupo IV. Una hebra de ARN (+) se traduce en una poliproteína. El rinovirus y el VHA comparten esta estrategia.',
   sources:[ictv('Picornaviridae')],
   members:[
    ['rinovirus','Cápside sin envoltura. El ARN funciona como mensajero y la hebra negativa es un intermediario.'],
    ['hepatitis-a','El VHA es un picornavirus, como el rinovirus. Se elimina sin envoltura en heces y puede circular recubierto de membrana en sangre.']
   ]
  },
  {
   label:'Flaviviridae',
   note:'Grupo IV. Tienen envoltura y un ARN (+) sin segmentos que codifica una poliproteína. La familia incluye al virus de la hepatitis C.',
   sources:[ictv('Flaviviridae')],
   members:[
    ['dengue-1','Orthoflavivirus. Los cuatro serotipos de dengue comparten el tipo de genoma. Cada uno lleva una sola molécula de ARN.'],
    ['fiebre-amarilla','Orthoflavivirus. Comparte familia, polaridad y envoltura con dengue y Zika.'],
    ['zika','Orthoflavivirus. Comparte su organización genómica con el dengue. Son virus distintos.'],
    ['hepatitis-c','Hepacivirus. Usa un intermediario de ARN negativo para copiar su genoma, sin pasar por ADN.']
   ]
  },
  {
   label:'Coronaviridae',
   note:'Grupo IV. El ARN genómico funciona como mensajero para la replicasa. Otros mensajeros más cortos codifican proteínas estructurales.',
   sources:[ictv('Coronaviridae')],
   members:[['sars-cov-2','Un ARN (+) no segmentado. Los genes de S, E, M y N se encuentran en el mismo genoma.']]
  },
  {
   label:'Retroviridae',
   note:'Grupo VI. Dos copias de ARN (+) en cada virión. La transcriptasa reversa forma ADN y la integrasa permite establecer el provirus.',
   sources:[ictv('Retroviridae')],
   members:[
    ['vih-1','Dos copias de ARN monocatenario. Los genes gag, pol y env codifican componentes internos, enzimas y proteínas de envoltura.'],
    ['vih-2','También es un lentivirus. Las dos copias de ARN son genomas completos, a diferencia de los segmentos de influenza.']
   ]
  }
 ]
};

const negativo={
 label:'ARN negativo (−)',
 note:'Grupo V. El ARN es complementario al mensajero. El virión aporta la polimerasa que transcribe los primeros mensajeros.',
 children:[
  {
   label:'Segmentado',
   note:'El genoma se reparte en varias moléculas de ARN. Un segmento puede codificar más de una proteína.',
   sources:[['Influenza · segmentos de A, B y C','https://pmc.ncbi.nlm.nih.gov/articles/PMC7173425/'],ictv('Hantaviridae')],
   members:[
    ['influenza-a','Orthomyxoviridae. Ocho segmentos. Los subtipos se distinguen por HA y NA, como en H1N1.'],
    ['influenza-b','Orthomyxoviridae. También tiene ocho segmentos y proteínas HA y NA separadas. Se distinguen linajes.'],
    ['influenza-c','Orthomyxoviridae. Siete segmentos y una glicoproteína HEF que reúne varias funciones.'],
    ['virus-andes','Hantaviridae. Tres segmentos, S, M y L, que codifican la nucleoproteína, el precursor de glicoproteínas y la polimerasa, respectivamente.']
   ]
  },
  {
   label:'No segmentado',
   note:'Una sola molécula de ARN (−) contiene varios genes. El número de genes y el número de segmentos se cuentan por separado.',
   sources:[ictv('Pneumoviridae'),ictv('Paramyxoviridae')],
   members:[
    ['virus-sincicial-respiratorio','Pneumoviridae. El VSR posee los genes NS1 y NS2 en su única cadena de ARN.'],
    ['metapneumovirus-humano','Pneumoviridae. Ocho genes en una sola molécula de ARN. A diferencia del VSR, carece de NS1 y NS2.'],
    ['parainfluenza-1','Paramyxoviridae. Comparte polaridad y ausencia de segmentación con los neumovirus, aunque pertenece a otra familia.']
   ]
  }
 ]
};

const adn={
 label:'ADN viral',
 note:'Compará la forma y el número de hebras del ADN que lleva la partícula viral. El VHB tiene una de las dos hebras incompleta.',
 children:[
  {
   label:'Lineal bicatenario',
   note:'Grupo I. Adenovirus y herpesvirus llevan ADN lineal de doble cadena. La presencia de envoltura permite distinguirlos.',
   children:[
    {
     label:'Adenoviridae',
     note:'Cápside icosaédrica sin envoltura y ADN lineal de doble cadena.',
     sources:[ictv('Adenoviridae')],
     members:[['adenovirus','El ADN tiene repeticiones invertidas en sus extremos. Comparte la ausencia de envoltura con el rinovirus, cuyo genoma es ARN.']]
    },
    {
     label:'Herpesvirus',
     note:'Orthoherpesviridae. Tienen envoltura y establecen latencia. El ADN es lineal dentro del virión.',
     sources:[ictv('Orthoherpesviridae')],
     children:[
      {label:'Alfaherpesvirus',note:'En los tres ejemplos del Atlas el ADN viral puede persistir en neuronas sensitivas.',members:[
       ['herpes-simple-1','VHS-1. Género Simplexvirus, como el VHS-2. Ambos comparten la organización de ADN bicatenario.'],
       ['herpes-simple-2','VHS-2. El genoma persiste en la neurona durante la latencia y puede reactivarse.'],
       ['varicela-zoster','VVZ. El mismo virus causa la varicela en la primoinfección y el zóster en la reactivación.']
      ]},
      {label:'Betaherpesvirus',note:'El citomegalovirus y los roseolovirus comparten la subfamilia beta.',sources:[['CMV · Latencia','https://pmc.ncbi.nlm.nih.gov/articles/PMC7039680/'],['Roseolovirus · Integración','https://pmc.ncbi.nlm.nih.gov/articles/PMC13170970/']],members:[
       ['citomegalovirus','CMV o VHH-5. Su ADN puede persistir en células de la línea mieloide.'],
       ['herpesvirus-humano-6','VHH-6A y VHH-6B son roseolovirus. Su ADN puede integrarse en los telómeros de cromosomas celulares.'],
       ['herpesvirus-humano-7','VHH-7. Comparte género con VHH-6A y VHH-6B y tiene afinidad por linfocitos T CD4.']
      ]},
      {label:'Gammaherpesvirus',note:'Ambos virus pueden mantener su ADN en células linfoides durante la latencia.',members:[
       ['epstein-barr','VEB o VHH-4. El ADN puede persistir en forma circular independiente de los cromosomas en linfocitos B de memoria.'],
       ['herpesvirus-humano-8','VHH-8. Pertenece al género Rhadinovirus y se asocia con el sarcoma de Kaposi.']
      ]}
     ]
    }
   ]
  },
  {
   label:'Circular incompleto',
   note:'Grupo VII. El VHB lleva ADN circular parcialmente bicatenario y utiliza un ARN pregenómico como intermediario.',
   sources:[ictv('Hepadnaviridae')],
   members:[['hepatitis-b','Hepadnaviridae. La polimerasa P tiene actividad de transcriptasa reversa. VHB y VIH comparten esa actividad, pero el VIH lleva ARN y el VHB lleva ADN.']]
  }
 ]
};

const celular={
 label:'ADN celular',
 note:'Los parásitos y vectores del Atlas son eucariotas. Su ADN nuclear de doble cadena se organiza en cromosomas. La polaridad del ARN viral no se aplica a estos organismos.',
 sources:[['NHGRI · ADN y núcleo','https://www.genome.gov/about-genomics/fact-sheets/Deoxyribonucleic-Acid-Fact-Sheet'],['CDC · Grupos de parásitos','https://www.cdc.gov/parasites/es/about/acerca-de-los-parasitos.html']],
 children:[
  {
   label:'Protozoos',
   note:'Son unicelulares. Compará cuántos núcleos tiene cada forma y en qué otros compartimentos puede haber ADN.',
   sources:[['CDC · Núcleos de Giardia','https://www.cdc.gov/dpdx/giardiasis/'],['ADN del cinetoplasto de T. cruzi','https://pmc.ncbi.nlm.nih.gov/articles/PMC6234542/'],['Genomas de T. gondii','https://pmc.ncbi.nlm.nih.gov/articles/PMC9420914/']],
   members:[
    ['giardia-intestinalis-trofozoito','El trofozoíto tiene dos núcleos y el quiste maduro tiene cuatro. Cada núcleo contiene ADN.'],
    ['chagas','Trypanosoma cruzi posee ADN nuclear y ADN mitocondrial organizado en el cinetoplasto.'],
    ['toxoplasma-gondii-taquizoito','Además del ADN nuclear, posee ADN en la mitocondria y en un orgánulo llamado apicoplasto.']
   ]
  },
  {
   label:'Helmintos',
   note:'Son animales pluricelulares con ADN nuclear y mitocondrial. Los cambios de forma durante el ciclo son etapas del desarrollo.',
   children:[
    {label:'Cestodos',note:'Los dos cestodos del Atlas poseen ADN celular en las fases larvaria y adulta.',members:[
     ['taenia-solium-adulto','El cisticerco y la tenia adulta son estadios de la misma especie. Ambos poseen ADN nuclear.'],
     ['hidatidosis','La larva del quiste hidatídico y el adulto intestinal del perro son formas del mismo cestodo.']
    ]},
    {label:'Nematodos',note:'Los huevos, las larvas y los adultos de estos gusanos redondos tienen material genético de tipo ADN.',members:[
     ['ascaris-lumbricoides-adulto','La larva migratoria y el adulto intestinal comparten la organización del genoma en cromosomas.'],
     ['trichuris-trichiura-adulto','Los tapones polares son rasgos del huevo. El embrión contiene ADN nuclear.'],
     ['ancylostoma-duodenale','Comparte con Necator la organización del ADN propia de los nematodos. Son especies distintas.'],
     ['necator-americanus','La fase larvaria y la adulta tienen ADN nuclear y mitocondrial, como en Ancylostoma.'],
     ['strongyloides-stercoralis','Tanto la generación de vida libre como la parasitaria tienen ADN organizado en cromosomas.'],
     ['enterobius-vermicularis','El huevo perianal contiene material genético del parásito, que es un nematodo.'],
     ['trichinella-spiralis','La larva muscular posee ADN propio, distinto del ADN de la célula muscular que la aloja.']
    ]}
   ]
  },
  {
   label:'Artrópodos',
   note:'Separá el ADN de cada artrópodo del genoma de los agentes que puede transmitir.',
   children:[
    {label:'Insectos',note:'Piojos, pulgas, vinchucas y mosquitos son insectos con ADN nuclear y mitocondrial.',members:[
     ['triatoma-infestans','La vinchuca tiene su propio ADN y Trypanosoma cruzi tiene el suyo. El cinetoplasto corresponde al protozoo.'],
     ['aedes-aegypti','El mosquito posee ADN celular. Los virus del dengue, Zika y fiebre amarilla que puede transmitir llevan ARN (+).'],
     ['pediculus-humanus','Las formas de la cabeza y del cuerpo son insectos con ADN nuclear.'],
     ['pthirus-pubis','La ladilla es un insecto con cromosomas propios, al igual que Pediculus.'],
     ['pulex-irritans','Larva, pupa y adulto son fases sucesivas del mismo insecto con ADN celular.']
    ]},
    {label:'Arácnidos',note:'Los ácaros y las garrapatas son arácnidos con cromosomas nucleares.',members:[
     ['sarcoptes-scabiei','El ácaro que produce la escabiosis tiene ADN propio, distinto del de las células de la piel.'],
     ['ixodidae','Familia de garrapatas duras. Su ADN pertenece al artrópodo y se distingue del de otros organismos que transporte.'],
     ['argasidae','Familia de garrapatas blandas. Comparte con Ixodidae la organización celular del material genético.']
    ]}
   ]
  }
 ]
};

export const genomas={
 label:'Genomas',
 note:'Los grupos de Baltimore clasifican los virus según el genoma y la vía para producir ARN mensajero. En parásitos y vectores, localizá el ADN dentro de la célula.',
 sources:[['ICTV · Genomas por familia','https://ictv.global/report/information/virus-properties'],['Clasificación de Baltimore','https://pmc.ncbi.nlm.nih.gov/articles/PMC7157452/']],
 children:[
  {label:'ARN viral',note:'Los virus de ARN de esta cursada son monocatenarios. El signo indica si tiene la misma polaridad que el ARN mensajero (+) o la complementaria (−).',children:[positivo,negativo]},
  adn,celular
 ]
};
