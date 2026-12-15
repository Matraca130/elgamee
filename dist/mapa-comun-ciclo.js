// Las categorías corresponden a los ciclos habituales de la cursada.
// Los cruces por migración y vector usan las mismas claves que la ficha del curso.
import {gruposCiclos} from './mapa-ciclos-datos.js';

const grupo=id=>gruposCiclos.find(g=>g.id===id);
const dpdx=(nombre,slug)=>['CDC · '+nombre,'https://www.cdc.gov/dpdx/'+slug+'/index.html'];
const ictv=nombre=>['ICTV · '+nombre,'https://ictv.global/report/chapter/'+nombre.toLowerCase()+'/'+nombre.toLowerCase()];
const ascaris=dpdx('Ascaris','ascariasis');
const uncinarias=dpdx('Uncinarias','hookworm');
const strongyloides=dpdx('Strongyloides','strongyloidiasis');
const chagas=dpdx('Chagas','trypanosomiasisamerican');
const arbovirus=[
 ['OMS · Dengue','https://www.who.int/es/news-room/fact-sheets/detail/dengue-and-severe-dengue'],
 ['CDC · Fiebre amarilla','https://www.cdc.gov/yellow-fever/causes-and-spread/index.html'],
 ['OMS · Zika','https://www.who.int/es/news-room/fact-sheets/detail/zika-virus']
];
const herpes=['Herpesviridae · Sitios de latencia','https://pmc.ncbi.nlm.nih.gov/articles/PMC3063196/#T1'];

const parasitos={
 label:'Endoparásitos',
 note:'Identificá la forma que entra, el hospedador donde cambia y la forma que sale. El paso por el pulmón permite comparar ciclos distintos.',
 children:[
  {
   label:'Directo · monoxenos',note:grupo('monoxeno').definicion,
   children:[
    {
     label:'Ingesta de huevos',
     note:'El huevo de Ascaris y el de Trichuris maduran en el suelo. El de Enterobius se vuelve infectante en la región perianal.',
     members:[
      ['ascaris-lumbricoides-adulto','Huevo embrionado → intestino delgado → hígado → pulmón → deglución → adulto en el delgado. Los huevos salen con las heces.'],
      ['trichuris-trichiura-adulto','Huevo embrionado → eclosión en el delgado → adulto en ciego y colon ascendente → huevos en heces. Todo el recorrido interno es digestivo.'],
      ['enterobius-vermicularis','Huevos ingeridos → larvas en el delgado → adultos en colon → puesta perianal nocturna. El contacto mano-boca favorece la reinfección.']
     ],
     sources:[ascaris,dpdx('Trichuris','trichuriasis'),dpdx('Enterobius','enterobiasis')]
    },
    {
     label:'Larva por la piel',
     note:'La larva filariforme L3 atraviesa la piel. Las uncinarias eliminan huevos en las heces y Strongyloides suele eliminar larvas.',
     members:[
      ['ancylostoma-duodenale','L3 → piel → pulmón → deglución → adulto en intestino delgado → huevos en heces. También se ha descrito la vía oral.'],
      ['necator-americanus','L3 → piel → pulmón → deglución → adulto hematófago en intestino delgado → huevos en heces. Las larvas se desarrollan en el suelo.'],
      ['strongyloides-stercoralis','L3 → piel → hembra en el delgado → larvas rabditiformes. Pueden salir al suelo o transformarse en L3 y reinfectar al mismo hospedador.']
     ],
     sources:[uncinarias,strongyloides]
    },
    {
     label:'Ingesta de quistes',note:'El quiste resiste en el ambiente. El trofozoíto se multiplica en el intestino.',
     members:[['giardia-intestinalis-trofozoito','Quiste ingerido → desenquistamiento en el delgado → dos trofozoítos por quiste → multiplicación → enquistamiento → quistes en heces.']],
     sources:[dpdx('Giardia','giardiasis')]
    }
   ]
  },
  {
   label:'Indirecto · heteroxenos',
   note:'En el ciclo habitual, distintos hospedadores albergan etapas diferentes del parásito.',
   children:[
    {
     label:'Cestodos',
     note:'El adulto vive en el intestino del hospedador definitivo. La larva se desarrolla en tejidos del intermediario.',
     members:[
      ['taenia-solium-adulto','Cerdo con cisticercos → humano definitivo con tenia adulta → huevos en heces. Si el humano ingiere huevos, actúa como intermediario y desarrolla cisticercosis.'],
      ['hidatidosis','Perro con adultos → huevos en heces → quiste hidatídico en la oveja → perro que ingiere vísceras con quistes fértiles. El humano es intermediario accidental.']
     ],
     sources:[dpdx('Teniasis','taeniasis'),dpdx('Cisticercosis','cysticercosis'),dpdx('Hidatidosis','echinococcosis')]
    },
    {
     label:'Protozoos',
     note:'En Toxoplasma, el felino alberga la fase sexual. En Chagas, el parásito alterna entre mamífero y vinchuca.',
     members:[
      ['toxoplasma-gondii-taquizoito','El felino elimina ooquistes que esporulan en el ambiente. En el humano, ingerir ooquistes esporulados o quistes tisulares da paso a taquizoítos y luego a quistes con bradizoítos.'],
      ['chagas','Tripomastigote metacíclico en heces de la vinchuca → piel lesionada o mucosa → amastigote intracelular que se multiplica → tripomastigote sanguíneo → vinchuca.']
     ],
     sources:[dpdx('Toxoplasmosis','toxoplasmosis'),chagas]
    }
   ]
  },
  {
   label:grupo('autoheteroxeno').titulo,
   note:'El mismo hospedador cumple dos papeles. Alberga al adulto intestinal y a la larva muscular. La transmisión a otro animal mantiene el ciclo.',
   members:[['trichinella-spiralis','Larva enquistada en carne → adulto en el delgado → larvas recién nacidas → circulación → músculo estriado. Este ciclo también se llama autoxeno.']],
   sources:[dpdx('Triquinosis','trichinellosis')]
  },
  {
   label:'Migración pulmonar',
   note:'El paso larvario por el pulmón puede provocar síndrome de Löffler antes de que haya adultos intestinales.',
   members:[
    ['ascaris-lumbricoides-adulto','La larva sale de un huevo ingerido. Durante la migración pulmonar inicial, todavía puede faltar la oviposición y el coproparasitario ser negativo.'],
    ['ancylostoma-duodenale','En la vía cutánea, la larva pasa de la circulación al alvéolo, asciende a la faringe y se deglute.'],
    ['necator-americanus','Comparte la ruta piel → circulación → pulmón → intestino con la otra uncinaria de la cursada.'],
    ['strongyloides-stercoralis','El trayecto clásico incluye pulmón y deglución. También se describen caminos alternativos hasta el intestino y autoinfección.']
   ],
   sources:[ascaris,uncinarias,strongyloides,['Manual MSD · Síndrome de Löffler','https://www.msdmanuals.com/es/professional/trastornos-pulmonares/enfermedades-pulmonares-intersticiales/s%C3%ADndrome-de-l%C3%B6ffler']]
  }
 ]
};

const virus={
 label:'Virus',
 note:'Unión y entrada → liberación del genoma → síntesis de proteínas y copias del genoma → ensamblaje → salida. Compará cómo se obtiene el ARN mensajero.',
 children:[
  {
   label:'Traducción directa',
   note:'En estos virus de ARN positivo, los ribosomas pueden leer el genoma que llega a la célula. Una copia de polaridad negativa sirve de molde para nuevos genomas.',
   children:[
    {
     label:'Picornaviridae',note:'El ARN se traduce en una poliproteína que luego se corta en proteínas funcionales. Cambia el órgano donde se desarrolla la infección.',
     members:[
      ['rinovirus','En el epitelio respiratorio, el ARN se libera en el citoplasma. La traducción y la copia del ARN preceden al ensamblaje de nuevas cápsides.'],
      ['hepatitis-a','Vía fecal-oral → replicación en el hígado → eliminación en heces. La infección es aguda y autolimitada.']
     ],
     sources:[ictv('Picornaviridae'),['CDC · Hepatitis A','https://www.cdc.gov/std/treatment-guidelines/hav.htm']]
    },
    {
     label:'Flaviviridae',note:'El ARN positivo codifica una poliproteína. La hepatitis C comparte esta estrategia con tres virus transmitidos por mosquitos.',
     members:[
      ['dengue-1','El ciclo urbano alterna entre personas con virus en sangre y mosquitos Aedes. En las células infectadas, el ARN sirve como mensajero.'],
      ['fiebre-amarilla','El ciclo selvático incluye primates no humanos y mosquitos. En el ciclo urbano intervienen personas y Aedes aegypti.'],
      ['zika','La transmisión principal ocurre por mosquitos Aedes. También puede pasar de la persona gestante al feto o por vía sexual.'],
      ['hepatitis-c','En el hepatocito, el ARN positivo se traduce y se copia en el citoplasma. La infección puede persistir y volverse crónica.']
     ],
     sources:[ictv('Flaviviridae'),['OMS · Hepatitis C','https://www.who.int/es/news-room/fact-sheets/detail/hepatitis-c'],...arbovirus]
    },
    {
     label:'Coronaviridae',note:'El genoma permite la síntesis inicial de las proteínas que copian el ARN. Los ARN mensajeros subgenómicos permiten producir proteínas estructurales.',
     members:[['sars-cov-2','Entrada → traducción del ARN genómico → síntesis de ARN genómico y subgenómico → ensamblaje de nuevas partículas → salida.']],
     sources:[ictv('Coronaviridae')]
    }
   ]
  },
  {
   label:'Transcripción de ARN',
   note:'Estos virus de ARN negativo llevan una ARN polimerasa que transcribe primero ARN mensajero. El sitio de transcripción ayuda a distinguirlos.',
   children:[
    {
     label:'En el núcleo',note:'En influenza, la transcripción y la copia del ARN ocurren en el núcleo. La síntesis de proteínas ocurre en el citoplasma.',
     members:[
      ['influenza-a','La hemaglutinina (HA) participa en la unión y la fusión. Al final del ciclo, la neuraminidasa (NA) facilita la liberación.'],
      ['influenza-b','Comparte con influenza A la entrada mediada por HA, la fase nuclear y la salida favorecida por NA.'],
      ['influenza-c','Una sola proteína, HEF, reúne las funciones de unión, fusión y actividad esterasa que facilita la salida.']
     ],
     sources:[['Influenza · Ciclo nuclear','https://pmc.ncbi.nlm.nih.gov/articles/PMC7173425/'],['Influenza · HA, NA y HEF','https://pmc.ncbi.nlm.nih.gov/articles/PMC7120183/']]
    },
    {
     label:'En el citoplasma',note:'El ARN negativo da origen a mensajeros y a una copia complementaria completa que sirve de molde para nuevos genomas.',
     members:[
      ['virus-sincicial-respiratorio','La proteína F favorece la fusión de membranas. También puede unir células vecinas y formar sincitios.'],
      ['metapneumovirus-humano','Comparte con el virus sincicial la fusión mediada por F y la transcripción citoplasmática del ARN no segmentado.'],
      ['parainfluenza-1','La proteína HN participa en la unión y la F en la fusión. La polimerasa del virus transcribe el ARN en el citoplasma.'],
      ['virus-andes','La polimerasa transcribe tres segmentos de ARN. El reservorio es un roedor. En ocasiones hay transmisión entre personas con contacto estrecho.']
     ],
     sources:[ictv('Pneumoviridae'),ictv('Paramyxoviridae'),ictv('Hantaviridae'),['CDC · Virus Andes','https://www.cdc.gov/hantavirus/about/andesvirus.html']]
    }
   ]
  },
  {
   label:'Copia nuclear de ADN',
   note:'Estos virus copian su ADN en el núcleo. Los herpesvirus pueden alternar entre producción de partículas y latencia, cuando persiste el genoma con expresión limitada.',
   children:[
    {
     label:'Cápside sin envoltura',note:'La transcripción, la replicación del ADN y el ensamblaje de las partículas ocurren en el núcleo.',
     members:[['adenovirus','Entrada → transporte del ADN al núcleo → expresión temprana → copia del ADN → expresión tardía → ensamblaje nuclear y liberación.']],
     sources:[ictv('Adenoviridae')]
    },
    {
     label:'Alfaherpesvirus',note:'La latencia se establece en neuronas de ganglios sensitivos. La reactivación puede producir lesiones en el territorio inervado.',
     members:[
      ['herpes-simple-1','Infección orofacial → transporte por el axón → latencia en el ganglio trigémino → posible recurrencia labial.'],
      ['herpes-simple-2','En la infección genital, el virus puede quedar latente en los ganglios sacros y reactivarse con o sin lesiones visibles.'],
      ['varicela-zoster','Primoinfección con varicela → latencia en ganglios sensitivos → posible reactivación como herpes zóster.']
     ],
     sources:[herpes,['Latencia neuronal','https://pmc.ncbi.nlm.nih.gov/articles/PMC4635449/']]
    },
    {
     label:'Betaherpesvirus',note:'La persistencia involucra células de la sangre o sus precursores. Cambia el tipo celular según el virus.',
     members:[
      ['citomegalovirus','El ADN persiste en progenitores hematopoyéticos y monocitos. La diferenciación celular puede acompañar la reactivación.'],
      ['herpesvirus-humano-6','La infección productiva afecta a linfocitos T. El ADN viral también puede persistir integrado en regiones teloméricas.'],
      ['herpesvirus-humano-7','La saliva participa en la transmisión. Puede establecer latencia en linfocitos T.']
     ],
     sources:[herpes,['HHV-6 · Persistencia','https://pmc.ncbi.nlm.nih.gov/articles/PMC5537686/'],['HHV-7 · Saliva','https://pubmed.ncbi.nlm.nih.gov/8212853/']]
    },
    {
     label:'Gammaherpesvirus',note:'Ambos pueden mantener el ADN viral latente en linfocitos B y reanudar el ciclo productivo.',
     members:[
      ['epstein-barr','La infección de linfocitos B permite la persistencia en células B de memoria. La reactivación puede dar lugar a eliminación en saliva.'],
      ['herpesvirus-humano-8','El virus puede persistir en linfocitos B. En las lesiones de sarcoma de Kaposi predomina la infección latente de células fusiformes.']
     ],
     sources:[herpes,['Epstein-Barr · Latencia','https://pmc.ncbi.nlm.nih.gov/articles/PMC3021204/'],['HHV-8 · Latencia','https://pmc.ncbi.nlm.nih.gov/articles/PMC112774/']]
    }
   ]
  },
  {
   label:'Retrotranscripción',
   note:'VIH y hepatitis B convierten ARN en ADN en distintas fases. El VIH parte de ARN y el virus de la hepatitis B lleva ADN en la partícula.',
   members:[
    ['vih-1','ARN → ADN por transcriptasa inversa → integración como provirus → ARN y proteínas → ensamblaje → gemación y maduración.'],
    ['vih-2','Comparte con VIH-1 la retrotranscripción inicial, la integración del ADN y la formación de nuevas partículas a partir del provirus.'],
    ['hepatitis-b','ADN parcialmente bicatenario → ADN circular cerrado en el núcleo (cccDNA) → ARN pregenómico → retrotranscripción a ADN dentro de la cápside.']
   ],
   sources:[['NIH · Ciclo del VIH','https://hivinfo.nih.gov/es/understanding-hiv/fact-sheets/el-ciclo-de-vida-del-vih'],ictv('Retroviridae'),ictv('Hepadnaviridae')]
  }
 ]
};

const artropodos={
 label:'Artrópodos',note:'Compará las etapas de desarrollo del artrópodo con las etapas del agente que puede transmitir.',
 children:[
  {
   label:'Insectos sin pupa',note:'Huevo → ninfa → adulto. Las ninfas se parecen al adulto y crecen por mudas.',
   members:[
    ['pediculus-humanus','Liendre → ninfa → adulto. El piojo de la cabeza fija los huevos al pelo y el del cuerpo los deposita en la ropa.'],
    ['pthirus-pubis','Las liendres se adhieren sobre todo al vello púbico. Las ninfas pasan por tres estadios antes de llegar a adultas.'],
    ['triatoma-infestans','Huevo → ninfas → vinchuca adulta. Tanto las ninfas como los adultos se alimentan de sangre y pueden transmitir T. cruzi.']
   ],
   sources:[dpdx('Pediculosis','pediculosis'),dpdx('Pthirus','pthiriasis'),['Salud Argentina · Vinchuca','https://www.argentina.gob.ar/salud/chagas/chagas-y-la-vinchuca']]
  },
  {
   label:'Insectos con pupa',note:'La metamorfosis completa incluye huevo, larva, pupa y adulto. El medio en que viven las larvas permite distinguir estos insectos.',
   members:[
    ['pulex-irritans','Huevos en el ambiente → larvas que ingieren restos orgánicos → pupa en un capullo → pulga adulta hematófaga.'],
    ['aedes-aegypti','Huevo adherido al recipiente → larva y pupa acuáticas → mosquito adulto. La hembra adulta puede transmitir virus al picar.']
   ],
   sources:[dpdx('Pulgas','fleas'),['CDC · Aedes','https://www.cdc.gov/mosquitoes/about/life-cycle-of-aedes-mosquitoes.html']]
  },
  {
   label:'Ácaros y garrapatas',note:'Huevo → larva de seis patas → ninfa de ocho patas → adulto. El número de estadios ninfales varía.',
   members:[
    ['sarcoptes-scabiei','La hembra excava surcos en el estrato córneo y deposita huevos. Las larvas emergen, mudan a ninfas y luego a adultos.'],
    ['ixodidae','Las garrapatas duras pasan por un estadio ninfal. Según la especie, el ciclo incluye uno, dos o tres hospedadores.'],
    ['argasidae','Las garrapatas blandas suelen pasar por varios estadios ninfales con comidas de sangre sucesivas.']
   ],
   sources:[dpdx('Sarna','scabies'),dpdx('Garrapatas','ticks')]
  },
  {
   label:'Vector y agente',note:'Compará cómo llega el agente al humano en la transmisión por mosquito y por vinchuca.',
   children:[
    {
     label:'Picadura de Aedes',note:'La hembra adquiere el virus al tomar sangre y, tras la multiplicación viral, puede transmitirlo por la saliva en otra picadura.',
     members:[
      ['aedes-aegypti','La hembra adulta actúa como vector biológico de dengue, Zika y fiebre amarilla urbana.'],
      ['dengue-1','El ciclo urbano vincula a una persona con viremia, un mosquito y otra persona susceptible.'],
      ['fiebre-amarilla','Aedes aegypti interviene en el ciclo urbano. En el selvático participan otros mosquitos y primates no humanos.'],
      ['zika','Además de la vía vectorial, hay transmisión sexual y maternofetal.']
     ],sources:arbovirus
    },
    {
     label:'Heces de la vinchuca',note:'Los tripomastigotes metacíclicos salen en las heces y pueden penetrar por una lesión de piel o por una mucosa.',
     members:[
      ['triatoma-infestans','En el intestino de la vinchuca, el tripomastigote ingerido pasa a epimastigote, se multiplica y se transforma en tripomastigote metacíclico.'],
      ['chagas','En el mamífero se multiplican los amastigotes dentro de las células. Los tripomastigotes circulantes pueden pasar a otra vinchuca.']
     ],sources:[chagas]
    }
   ]
  }
 ]
};

export const ciclo={
 label:'Ciclo',note:'Seguí las formas de los parásitos, la replicación de los virus y los cambios de los artrópodos. Buscá un agente para comparar sus recorridos.',
 children:[parasitos,virus,artropodos]
};
