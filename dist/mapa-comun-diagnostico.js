// Los ID son los de entradas (mapa-curso-indice). Un mismo agente puede
// aparecer en varios métodos. El texto de cada relación explica qué cambia.
// Referencias de mapa-casos-* y lecturas de apoyo, sin cargar los bancos de casos.
const cdc=(tema,ruta)=>['CDC · '+tema,'https://www.cdc.gov/'+ruta];
const dpdx=(tema,ruta)=>cdc(tema,'dpdx/'+ruta+'/index.html');
const hepatitis=tipo=>cdc('Hepatitis '+tipo,'hepatitis-'+tipo.toLowerCase()+'/hcp/diagnosis-testing/index.html');
const chagas=cdc('Chagas agudo y crónico','chagas/es/hcp/diagnosis-testing/pruebas-y-diagnostico-clinicos-para-la-enfermedad-de-chagas.html');
const vertical=['Argentina · Chagas congénito','https://www.argentina.gob.ar/sites/default/files/2025_algoritmo_chagas_1ernivelatencion_50x70-91225.pdf'];
const vih=['Universidad de Washington · Diagnóstico de VIH','https://www.hiv.uw.edu/go/screening-diagnosis/diagnostic-testing/core-concept/all'];
const vih2=['NIH · VIH-2','https://clinicalinfo.hiv.gov/en/guidelines/hiv-clinical-guidelines-adult-and-adolescent-arv/special-populations-hiv-2-infection'];
const dengue=['Argentina · Diagnóstico de dengue','https://www.argentina.gob.ar/sites/default/files/2019/10/algoritmos-dengue-laboratorio-11-2024.pdf'];
const fiebre=cdc('Fiebre amarilla','yellow-book/hcp/travel-associated-infections-diseases/yellow-fever.html');
const zika=cdc('Zika','zika/hcp/diagnosis-testing/index.html');
const hanta=cdc('Hantavirus','hantavirus/hcp/clinical-overview/hps.html');
const cmv=cdc('Citomegalovirus','cytomegalovirus/php/laboratories/index.html');
const vhs=cdc('Herpes simple','std/treatment-guidelines/herpes.htm');
const toxo=['ARUP Consult · Toxoplasmosis','https://arupconsult.com/content/toxoplasma-gondii'];
const triquinosis=dpdx('Triquinosis','trichinellosis');
const estrongiloides=cdc('Estrongiloidiasis','strongyloides/hcp/clinical-overview/index.html');
const cisticercosis=dpdx('Cisticercosis','cysticercosis');
const hidatidosis=['OMS · Equinococosis','https://www.who.int/es/news-room/fact-sheets/detail/echinococcosis'];
const giardia=cdc('Giardiasis','giardia/hcp/diagnosis-testing/index.html');
const covid=cdc('COVID-19','covid/testing/');
const vsr=cdc('VSR','rsv/hcp/clinical-overview/diagnostic-testing.html');

const observacion={
 label:'Observación directa',
 note:'Buscá el parásito o una de sus formas. El sitio donde aparece depende de la etapa del ciclo.',
 children:[
  {
   label:'Huevos en heces',
   note:'En el coproparasitológico, la forma del huevo orienta la identificación. A veces varias especies comparten el mismo aspecto.',
   members:[
    ['ascaris-lumbricoides-adulto','Durante la migración pulmonar inicial aún no hay adultos que pongan huevos. El copro puede ser negativo.'],
    ['trichuris-trichiura-adulto','El huevo tiene forma de barril y un tapón en cada polo.'],
    ['ancylostoma-duodenale','Los huevos de pared fina se parecen a los de Necator. Permiten reconocer uncinarias.'],
    ['necator-americanus','El huevo se confunde con el de Ancylostoma. Para distinguirlos hacen falta otros rasgos.'],
    ['taenia-solium-adulto','Los huevos indican teniasis. Para diferenciar T. solium de T. saginata sirven las proglótides grávidas o el escólex.']
   ],
   sources:[dpdx('Ascariasis','ascariasis'),dpdx('Tricuriasis','trichuriasis'),dpdx('Uncinarias','hookworm'),dpdx('Teniasis','taeniasis')]
  },
  {
   label:'Otras formas en heces',
   note:'En materia fecal también pueden aparecer larvas, quistes o trofozoítos. Su eliminación puede ser intermitente.',
   members:[
    ['strongyloides-stercoralis','Lo típico es encontrar larvas rabditiformes. Un examen aislado negativo puede pasar por alto la infección.'],
    ['giardia-intestinalis-trofozoito','Pueden verse quistes o trofozoítos. Los quistes predominan en heces formadas.']
   ],
   sources:[estrongiloides,dpdx('Giardiasis','giardiasis')]
  },
  {
   label:'Cinta de Graham',
   note:'El sitio de la puesta explica por qué la cinta perianal es más útil que el examen de materia fecal.',
   members:[['enterobius-vermicularis','La hembra deposita los huevos en los pliegues perianales, sobre todo de noche.']],
   sources:[dpdx('Enterobiasis','enterobiasis')]
  },
  {
   label:'Sangre y tejidos',
   note:'La forma circulante puede ser distinta de la que habita un tejido.',
   members:[
    ['chagas','En la fase aguda de Chagas pueden verse tripomastigotes en sangre. En la fase crónica baja la parasitemia.'],
    ['trichinella-spiralis','La identificación de larvas en una biopsia muscular confirma triquinosis. La serología también aporta evidencia.'],
    ['toxoplasma-gondii-taquizoito','Los quistes tisulares pueden persistir tras la infección. Su presencia aislada no demuestra reactivación.']
   ],
   sources:[chagas,triquinosis,dpdx('Toxoplasmosis','toxoplasmosis')]
  },
  {
   label:'Piel, pelo y ropa',
   note:'La ubicación y la morfología ayudan a identificar al ectoparásito. Una picadura aislada rara vez distingue la especie.',
   members:[
    ['sarcoptes-scabiei','Ver ácaros, huevos o restos fecales al microscopio confirma la escabiosis. Un examen negativo no la excluye.'],
    ['pediculus-humanus','Una ninfa o un adulto vivo indica infestación activa. En la pediculosis corporal también se examinan las costuras.'],
    ['pthirus-pubis','La ladilla tiene cuerpo ancho y garras robustas. Suele encontrarse adherida al vello púbico.'],
    ['pulex-irritans','La pulga adulta carece de alas y está comprimida lateralmente. La lesión por sí sola no identifica a Pulex.'],
    ['ixodidae','Las garrapatas duras tienen escudo dorsal y piezas bucales visibles desde arriba.'],
    ['argasidae','Las garrapatas blandas carecen de escudo dorsal. En los adultos, las piezas bucales están en la cara ventral.']
   ],
   sources:[dpdx('Escabiosis','scabies'),dpdx('Pediculosis','pediculosis'),dpdx('Ladillas','pthiriasis'),dpdx('Pulgas','fleas'),dpdx('Garrapatas','ticks')]
  }
 ]
};

const antigenos={
 label:'Antígenos',
 note:'Una prueba que usa anticuerpos del laboratorio para reconocer una proteína del agente sigue siendo directa.',
 children:[
  {
   label:'En sangre',
   note:'Un ELISA puede buscar antígenos o anticuerpos. Lo que se detecta determina si el diagnóstico es directo o indirecto.',
   members:[
    ['dengue-1','NS1 es una proteína viral detectable en los primeros días. La IgM puede seguir negativa al inicio.'],
    ['hepatitis-b','HBsAg es el antígeno de superficie. Su persistencia durante al menos seis meses indica infección crónica.'],
    ['vih-1','La p24 es una proteína de la cápside. La prueba de cuarta generación combina p24 de VIH-1 y anticuerpos contra VIH-1 y VIH-2.']
   ],
   sources:[dengue,cdc('Marcadores del VHB','std/treatment-guidelines/hbv.htm'),vih]
  },
  {
   label:'Antígenos respiratorios',
   note:'Los ensayos rápidos de antígeno pueden ser menos sensibles que las pruebas moleculares. Importa qué virus incluye cada prueba.',
   members:[
    ['influenza-a','Una prueba rápida puede identificar el tipo A sin distinguir subtipos como H1N1 y H3N2.'],
    ['influenza-b','Hay pruebas rápidas que distinguen antígenos de influenza A y B.'],
    ['virus-sincicial-respiratorio','Los antígenos del VSR se pueden detectar en secreciones respiratorias.'],
    ['metapneumovirus-humano','La inmunofluorescencia directa reconoce antígenos en células respiratorias.'],
    ['sars-cov-2','Una prueba de antígeno negativa aislada puede pasar por alto una infección reciente.']
   ],
   sources:[cdc('Influenza','flu/php/laboratories/rapidlab.html'),vsr,cdc('Metapneumovirus','human-metapneumovirus/about/index.html'),covid]
  },
  {
   label:'En heces y tejidos',
   note:'Se puede reconocer una proteína del agente aun cuando el examen no muestre un organismo entero.',
   members:[
    ['giardia-intestinalis-trofozoito','La detección de antígenos fecales aporta evidencia de giardiasis.'],
    ['herpesvirus-humano-8','La detección de LANA por inmunohistoquímica en una lesión con histología compatible confirma sarcoma de Kaposi.']
   ],
   sources:[giardia,['NIH · Sarcoma de Kaposi','https://clinicalinfo.hiv.gov/en/guidelines/hiv-clinical-guidelines-adult-and-adolescent-opportunistic-infections/human-herpesvirus']]
  }
 ]
};

const adn={
 label:'ADN por PCR',
 note:'La PCR detecta material genético. En virus que persisten en el huésped, el contexto ayuda a distinguir latencia de enfermedad.',
 children:[
  {
   label:'Lesiones de piel',
   note:'En lesiones parecidas, el ADN presente en la lesión ayuda a distinguir los herpesvirus.',
   members:[
    ['herpes-simple-1','La PCR de la lesión puede identificar VHS-1. Una IgG positiva en sangre no localiza la infección.'],
    ['herpes-simple-2','La PCR de una úlcera puede diferenciar VHS-2 de VHS-1. La IgM distingue mal ambos tipos.'],
    ['varicela-zoster','La PCR en material de las lesiones permite confirmar el virus de la varicela y el zóster.']
   ],
   sources:[vhs,cdc('Varicela y zóster','chickenpox/php/laboratories/index.html')]
  },
  {
   label:'Infección congénita',
   note:'La IgG materna atraviesa la placenta. La búsqueda directa permite estudiar al feto o al recién nacido.',
   members:[
    ['toxoplasma-gondii-taquizoito','La PCR en líquido amniótico busca ADN del parásito ante sospecha de infección fetal.'],
    ['chagas','En el bebé expuesto a T. cruzi, la PCR o el examen parasitológico permiten detectar infección temprana. Un negativo inicial requiere seguimiento.'],
    ['citomegalovirus','Para demostrar infección congénita se usa PCR en saliva con confirmación en orina durante las primeras tres semanas de vida.']
   ],
   sources:[toxo,vertical,cmv]
  },
  {
   label:'ADN y actividad',
   note:'La presencia del genoma puede reflejar persistencia. La cantidad, el sitio y los síntomas modifican su interpretación.',
   members:[
    ['hepatitis-b','El ADN del VHB en sangre permite evaluar la replicación viral. El HBsAg responde a otra pregunta.'],
    ['herpesvirus-humano-6','El ADN viral en sangre puede deberse a latencia o a integración cromosómica heredada.'],
    ['herpesvirus-humano-7','El ADN puede detectarse incluso en personas sanas. Hace falta más evidencia para atribuirle un exantema.']
   ],
   sources:[cdc('VHB y replicación','pinkbook/hcp/table-of-contents/chapter-10-hepatitis-b.html'),['Estudio · VHH-6 integrado','https://pubmed.ncbi.nlm.nih.gov/19856545/'],['Estudio · VHH-6 y VHH-7 en personas sanas','https://pubmed.ncbi.nlm.nih.gov/30762483/']]
  },
  {
   label:'Panel respiratorio',
   note:'Un mismo panel puede buscar virus de ADN y virus de ARN.',
   members:[['adenovirus','La PCR detecta ADN de adenovirus. Puede persistir la eliminación del virus después de la mejoría clínica.']],
   sources:[cdc('Adenovirus','adenovirus/hcp/clinical-overview/index.html'),['ARUP Consult · Panel respiratorio','https://arupconsult.com/ati/respiratory-pathogen-molecular-panel-testing']]
  }
 ]
};

const arn={
 label:'ARN viral',
 note:'La RT-PCR detecta ARN mediante transcripción reversa. El período de detección varía según el virus y el sitio estudiado.',
 children:[
  {
   label:'ARN respiratorio',
   note:'Los síntomas se superponen. Antes de interpretar un panel negativo, comprobá qué virus y tipos abarca.',
   members:[
    ['influenza-a','Una prueba molecular identifica el tipo A. Solo algunos ensayos informan además el subtipo.'],
    ['influenza-b','Un panel para influenza A y B distingue ambos tipos aun cuando la clínica sea similar.'],
    ['influenza-c','La detección de influenza C requiere una prueba que la incluya. Un panel limitado a A y B no la evalúa.'],
    ['virus-sincicial-respiratorio','La detección molecular del VSR suele ser más sensible que la de antígenos.'],
    ['parainfluenza-1','Algunos paneles diferencian los cuatro tipos de parainfluenza. El crup por sí solo no identifica el tipo.'],
    ['metapneumovirus-humano','El ARN del metapneumovirus permite distinguirlo del VSR en un cuadro de bronquiolitis.'],
    ['rinovirus','Los paneles respiratorios que incluyen rinovirus buscan su ARN. El resfrío por sí solo no identifica la causa.'],
    ['sars-cov-2','Una prueba molecular detecta ARN viral y puede seguir positiva tras la fase contagiosa.']
   ],
   sources:[['ARUP Consult · Panel respiratorio','https://arupconsult.com/ati/respiratory-pathogen-molecular-panel-testing'],['Estudio · Influenza C','https://pubmed.ncbi.nlm.nih.gov/23445084/'],vsr,covid]
  },
  {
   label:'Síndromes febriles',
   note:'Durante la viremia puede detectarse ARN en sangre. Un resultado tardío negativo puede coincidir con el ascenso de anticuerpos.',
   members:[
    ['dengue-1','En los primeros días la RT-PCR busca ARN. En la transición de los días 4 a 6, el esquema argentino combina detección directa e IgM.'],
    ['fiebre-amarilla','La RT-PCR tiene mayor utilidad al comienzo. Al aparecer ictericia, el ARN circulante puede haber disminuido.'],
    ['zika','La detección de ARN distingue Zika de dengue cuando los anticuerpos presentan reacciones cruzadas. La viremia puede ser breve.'],
    ['virus-andes','La detección del ARN del virus Andes aporta evidencia directa de infección por este hantavirus.']
   ],
   sources:[dengue,fiebre,zika,hanta]
  },
  {
   label:'Hepatitis y VIH',
   note:'El ARN puede aparecer antes que los anticuerpos. En la exposición perinatal al VIH se priorizan pruebas virológicas.',
   members:[
    ['hepatitis-a','El ARN del VHA también puede documentar infección actual. La IgM es la prueba serológica habitual en casos sintomáticos.'],
    ['hepatitis-c','El ARN detectable indica infección actual. Puede estar presente antes de que aparezcan anticuerpos contra el VHC.'],
    ['vih-1','En menores de 18 meses con exposición perinatal se buscan ácidos nucleicos del VIH. La IgG materna puede persistir.'],
    ['vih-2','Una prueba dirigida al ARN de VIH-1 no descarta VIH-2. Incluso el ARN específico de VIH-2 puede ser indetectable.']
   ],
   sources:[hepatitis('A'),hepatitis('C'),vih2,['Argentina · VIH perinatal','https://www.argentina.gob.ar/sites/default/files/06-25-algoritmos_vih_sifilis_hepatitis_b_y_chagas_2025.pdf#page=19']]
  }
 ]
};

const aislamiento={
 label:'Aislamiento viral',
 note:'El cultivo viral es un método directo clásico que suele demorar más que la PCR. Un resultado negativo puede tener varias explicaciones.',
 members:[
  ['herpes-simple-1','El aislamiento a partir de una lesión puede identificar el virus. La tipificación permite distinguir VHS-1 de VHS-2.'],
  ['herpes-simple-2','El cultivo puede ser negativo en episodios recurrentes aun cuando la causa sea el VHS-2.'],
  ['varicela-zoster','La PCR de la lesión suele brindar resultados más rápidos y tiene mayor sensibilidad que el cultivo.']
 ],
 sources:[vhs,cdc('Varicela y zóster','chickenpox/php/laboratories/index.html')]
};

const indirecto={
 label:'Indirecto',
 note:'Detecta la respuesta del huésped. Un anticuerpo puede reflejar una infección reciente, una exposición pasada, vacunación o transferencia materna.',
 children:[
  {
   label:'IgM',
   note:'Suele aparecer temprano, aunque puede faltar al inicio o persistir meses. Interpretala junto con el tiempo de evolución.',
   members:[
    ['hepatitis-a','La IgM anti-VHA con síntomas compatibles orienta a infección reciente. El anticuerpo total por sí solo no permite fecharla.'],
    ['hepatitis-b','La IgM anti-HBc sugiere infección reciente y puede persistir durante la ventana serológica. También puede reaparecer en una reactivación.'],
    ['dengue-1','La IgM puede ser negativa los primeros días. Una reacción cruzada con otros flavivirus puede dificultar la interpretación.'],
    ['fiebre-amarilla','En etapas posteriores se buscan anticuerpos. Para interpretar la IgM importan la vacuna previa y la exposición a otros flavivirus.'],
    ['zika','La IgM puede persistir y reaccionar de forma cruzada con el dengue. Un positivo aislado puede ser ambiguo.'],
    ['virus-andes','La IgM específica contra hantavirus por ELISA aporta evidencia de infección reciente en un cuadro compatible.']
   ],
   sources:[hepatitis('A'),hepatitis('B'),dengue,fiebre,zika,hanta]
  },
  {
   label:'IgG y persistencia',
   note:'En algunas infecciones crónicas se buscan anticuerpos persistentes. En otras, la IgG solo demuestra contacto previo.',
   members:[
    ['chagas','En Chagas crónico se buscan dos serologías concordantes de distinto principio o con antígenos diferentes, por ejemplo ELISA e inmunofluorescencia indirecta.'],
    ['strongyloides-stercoralis','La serología ayuda si el examen de heces es negativo. Los anticuerpos pueden persistir o reaccionar con otros helmintos.'],
    ['hidatidosis','Los anticuerpos contra Echinococcus complementan las imágenes. Una serología negativa no excluye un quiste hidatídico.'],
    ['taenia-solium-adulto','En neurocisticercosis, la detección de anticuerpos por inmunoblot complementa la tomografía y la resonancia.'],
    ['herpes-simple-1','La IgG anti-VHS-1 indica contacto previo, pero no permite distinguir infección oral de genital.'],
    ['herpes-simple-2','La IgG específica confirmada indica infección por VHS-2 sin fechar el contagio.'],
    ['varicela-zoster','La IgG puede reflejar infección pasada o vacunación. Para atribuir una lesión actual al VVZ se prefiere la PCR.']
   ],
   sources:[chagas,estrongiloides,dpdx('Equinococosis','echinococcosis'),cisticercosis,vhs,cdc('Varicela y zóster','chickenpox/php/laboratories/index.html')]
  },
  {
   label:'Seroconversión',
   note:'Pasar de anticuerpos indetectables a detectables en dos muestras sucesivas permite situar mejor la infección en el tiempo.',
   members:[
    ['trichinella-spiralis','La IgG puede faltar al inicio del cuadro. La seroconversión posterior respalda una infección reciente.'],
    ['toxoplasma-gondii-taquizoito','La aparición confirmada de IgG específica en una gestante antes seronegativa documenta primoinfección materna.'],
    ['citomegalovirus','La aparición de IgG después de un resultado negativo en la madre apoya primoinfección. La infección del bebé se estudia por separado.']
   ],
   sources:[triquinosis,toxo,cmv]
  },
  {
   label:'Avidez de IgG',
   note:'La avidez refleja la fuerza de unión de los anticuerpos y suele aumentar con el tiempo. Su interpretación depende del agente y de la etapa del embarazo.',
   members:[
    ['toxoplasma-gondii-taquizoito','La avidez alta en el primer trimestre orienta a infección previa al embarazo. Una avidez baja puede persistir y no fecha el contagio.'],
    ['citomegalovirus','La combinación de IgM positiva y baja avidez de IgG apoya primoinfección materna reciente. La IgM sola es insuficiente.']
   ],
   sources:[toxo,cmv]
  },
  {
   label:'Perfiles de anticuerpos',
   note:'Compará los anticuerpos y después sumá la evidencia directa disponible. Los antígenos y el ARN conservan su carácter directo.',
   members:[
    ['hepatitis-b','Con HBsAg negativo, anti-HBs aislado tras vacunación indica respuesta a la vacuna. Anti-HBs junto con anti-HBc total sugiere infección resuelta.'],
    ['hepatitis-c','Un anti-VHC reactivo puede corresponder a infección actual, pasada o a un falso positivo. El ARN aclara si hay infección actual.'],
    ['epstein-barr','IgM anti-VCA positiva sin anti-EBNA orienta a primoinfección. IgG anti-VCA y anti-EBNA juntos suelen indicar infección pasada.'],
    ['vih-1','El tamizaje combinado detecta anticuerpos contra ambos tipos de VIH y el antígeno p24 de VIH-1. Un resultado reactivo requiere confirmación.'],
    ['vih-2','Una prueba suplementaria de diferenciación identifica anticuerpos de VIH-1 y VIH-2. El tamizaje reactivo por sí solo no distingue el tipo.']
   ],
   sources:[hepatitis('B'),hepatitis('C'),cdc('Epstein-Barr','epstein-barr/php/laboratories/index.html'),vih,vih2]
  }
 ]
};

const apoyo={
 label:'Datos de apoyo',
 note:'Las imágenes muestran dónde está la lesión. Los antecedentes ayudan a orientar la sospecha y elegir el estudio adecuado.',
 children:[
  {
   label:'Imágenes',
   note:'En las parasitosis tisulares, la ubicación y el aspecto de las lesiones son claves para el diagnóstico.',
   members:[
    ['taenia-solium-adulto','La tomografía y la resonancia cerebral permiten evaluar neurocisticercosis. Un copro negativo no descarta larvas en el encéfalo.'],
    ['hidatidosis','La ecografía permite reconocer y estadificar quistes hidatídicos hepáticos. La tomografía o la resonancia pueden complementar el estudio.']
   ],
   sources:[cisticercosis,hidatidosis]
  },
  {
   label:'Momento del estudio',
   note:'El valor de un resultado depende de cuándo se tomó la muestra. Compará qué marcador aparece primero y cuál puede persistir.',
   members:[
    ['hepatitis-b','Durante la ventana serológica, el HBsAg ya desapareció y el anti-HBs aún es indetectable. La IgM anti-HBc puede seguir positiva.'],
    ['hepatitis-c','Tras la exposición, el ARN suele ser detectable a las 1–2 semanas y los anticuerpos a las 8–11 semanas.'],
    ['dengue-1','Según el esquema de la cursada, primero predominan ARN y NS1. Entre los días 4 y 6 se suma IgM y desde el día 7 se prioriza la serología.'],
    ['chagas','En un bebé expuesto con estudios tempranos negativos, el esquema argentino indica serología a partir de los 10 meses.']
   ],
   sources:[cdc('Serología del VHB','mmwr/volumes/72/rr/rr7201a1.htm'),hepatitis('C'),dengue,vertical]
  },
  {
   label:'Exposición a vectores',
   note:'Encontrar un vector indica una posible exposición. La infección humana requiere evidencia propia.',
   members:[
    ['triatoma-infestans','La presencia de vinchucas en la vivienda orienta a investigar Chagas. El riesgo surge del contacto con deyecciones infectadas.'],
    ['aedes-aegypti','La exposición a Aedes en una zona de circulación de arbovirus orienta la sospecha. La picadura no identifica qué virus se transmitió.']
   ],
   sources:[cdc('Transmisión de Chagas','chagas/spreads/index.html'),cdc('Transmisión de dengue','dengue/transmission/index.html')]
  }
 ]
};

export const diagnostico={
 label:'Diagnóstico',
 note:'¿Qué detecta el estudio? El método directo busca al agente o sus componentes. El indirecto busca la respuesta del huésped.',
 children:[
  {
   label:'Directo',
   note:'Permite observar al agente o detectar sus antígenos, ADN o ARN. Un resultado negativo depende de dónde y cuándo se buscó.',
   children:[observacion,antigenos,adn,arn,aislamiento]
  },
  indirecto,
  apoyo
 ]
};
