// La rama compara mecanismos y el alcance del calendario argentino de 2026.
// Los nombres de los agentes provienen del padrón y las fichas del calendario del Atlas.
import {calendario,enlaceCalendario} from './mapa-calendario-ar.js';

const cnv=['Argentina · Calendario 2026',enlaceCalendario];
const ficha=id=>{
 const vacuna=calendario.find(v=>v.id===id);
 return ['Argentina · '+vacuna.nombre,vacuna.fuente];
};
const principios=['CDC · Principios de vacunación','https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-1-principles-of-vaccination.html'];
const vsr=['OMS · Inmunización frente al VSR','https://www.who.int/es/news-room/questions-and-answers/item/respiratory-syncytial-virus-%28rsv%29-immunization-products'];
const antigripal=['Argentina · Antigripal 2026','https://www.argentina.gob.ar/sites/default/files/2018/02/lineamientos_vacuna_antigripal_-_2026.pdf'];
const cepas=['ANMAT · Composición antigripal 2026','https://www.argentina.gob.ar/anmat/regulados/medicamentos/nuevas-cepas-recomendadas-vacunas-antigripales-2026'];
const dengue=['Argentina · Dengue 2026','https://www.argentina.gob.ar/sites/default/files/2018/02/liineamientos_dengue_sept_2026.pdf'];
const covid=['Argentina · Vacuna de ARNm','https://www.argentina.gob.ar/sites/default/files/lineamiento-tecnico-pfizer-monovariante.pdf'];
const vhb=['CDC · Anticuerpos frente al VHB','https://www.cdc.gov/std/treatment-guidelines/table-5.htm'];

const activa={
 label:'Inmunización activa',
 note:'La vacuna presenta un antígeno o la información para producirlo. El sistema inmunitario de quien la recibe genera una respuesta propia y puede formar memoria.',
 sources:[principios],
 children:[
  {
   label:'Vivas atenuadas',
   note:'Contienen virus debilitados que conservan la capacidad de replicarse. Los tres ejemplos ilustran distintas estrategias de vacunación.',
   sources:[ficha('varicela'),['CDC · Fiebre amarilla','https://www.cdc.gov/yellow-book/hcp/travel-associated-infections-diseases/yellow-fever.html'],dengue],
   members:[
    ['varicela-zoster','La vacuna infantil contra la varicela contiene virus varicela-zóster atenuado. Se dirige a la primoinfección.'],
    ['fiebre-amarilla','Las vacunas derivadas de la cepa 17D contienen virus vivo atenuado. En Argentina, el lugar de residencia influye en el esquema.'],
    ['dengue-1','La vacuna tetravalente usada en la estrategia argentina contiene virus atenuados y se dirige a los cuatro serotipos del dengue.']
   ]
  },
  {
   label:'Inactivadas',
   note:'El virus se inactiva y pierde la capacidad de replicarse. La vacuna puede contener el virus inactivado entero o componentes de él.',
   sources:[principios,antigripal,cepas],
   members:[
    ['hepatitis-a','La vacuna de virus entero inactivado induce anticuerpos contra el VHA. La IgG también puede aparecer tras una infección pasada.'],
    ['influenza-a','La antigripal trivalente argentina de 2026 incluye dos componentes de influenza A, H1N1 y H3N2.'],
    ['influenza-b','La misma antigripal incluye un componente B del linaje Victoria. Tres componentes cubren dos tipos de influenza, A y B.']
   ]
  },
  {
   label:'Proteínas recombinantes',
   note:'La vacuna presenta una proteína viral seleccionada. Compará qué antígeno reconoce el sistema inmunitario en cada caso.',
   sources:[principios,vhb,vsr],
   members:[
    ['hepatitis-b','La vacuna aporta el antígeno de superficie HBsAg. Una respuesta vacunal aislada produce anti-HBs sin inducir anti-HBc.'],
    ['virus-sincicial-respiratorio','La vacuna materna presenta la proteína F en su forma de prefusión. La persona gestante genera anticuerpos que pueden cruzar la placenta.']
   ]
  },
  {
   label:'ARN mensajero',
   note:'Las células traducen el ARN de la vacuna y producen el antígeno. Es una de las plataformas utilizadas contra la COVID-19.',
   sources:[covid],
   members:[['sars-cov-2','El ARNm de estas vacunas codifica la proteína S. El genoma del virus incluye, además, las instrucciones para otras proteínas.']]
  }
 ]
};

const pasiva={
 label:'Inmunización pasiva',
 note:'El receptor obtiene anticuerpos ya formados. La protección es transitoria y no genera por sí misma memoria específica. Recibir anticuerpos es distinto de vacunarse.',
 sources:[principios,vsr],
 children:[
  {
   label:'Por la placenta',
   note:'Una misma vacuna puede generar inmunidad activa en la persona gestante y protección pasiva en el bebé.',
   sources:[vsr],
   members:[['virus-sincicial-respiratorio','La IgG materna cruza la placenta. El bebé recibe anticuerpos específicos contra el VSR durante la gestación.']]
  },
  {
   label:'Inmunoglobulinas',
   note:'Se administran anticuerpos procedentes de donantes. El antecedente de inmunización pasiva puede ser relevante para interpretar una serología.',
   sources:[vhb,['CDC · Inmunoglobulina frente al VVZ','https://www.cdc.gov/chickenpox/hcp/clinical-guidance/index.html']],
   members:[
    ['hepatitis-b','La inmunoglobulina específica aporta anti-HBs preformado. Un anti-HBs detectable puede reflejar esa transferencia reciente.'],
    ['varicela-zoster','La inmunoglobulina contra el VVZ aporta anticuerpos específicos. La vacuna infantil, en cambio, estimula una respuesta propia.']
   ]
  },
  {
   label:'Anticuerpos monoclonales',
   note:'El receptor obtiene un anticuerpo dirigido a un blanco específico del virus.',
   sources:[vsr],
   members:[['virus-sincicial-respiratorio','Nirsevimab es un anticuerpo monoclonal contra el VSR. Brinda inmunidad pasiva al lactante que lo recibe.']]
  }
 ]
};

const argentina={
 label:'Argentina 2026',
 note:'Selección de vacunas para los virus de la cursada. Los esquemas de calendario dependen de la edad y el riesgo. Las campañas tienen lineamientos propios.',
 sources:[cnv,['Ministerio de Salud · Lineamientos','https://www.argentina.gob.ar/salud/inmunoprevenibles/recomendaciones-manuales-y-lineamientos']],
 children:[
  {
   label:'Infancia',
   note:'En el esquema habitual, distinguí la dosis al nacer, la del primer cumpleaños y las dos de varicela.',
   sources:[ficha('hepatitis-b'),ficha('hepatitis-a'),ficha('varicela')],
   members:[
    ['hepatitis-b','Dosis neonatal en las primeras 12 horas de vida. La quíntuple incluye hepatitis B a los 2, 4 y 6 meses y en el refuerzo de los 15 a 18 meses.'],
    ['hepatitis-a','Una dosis a los 12 meses en el esquema infantil habitual. Hay esquemas específicos para grupos de riesgo.'],
    ['varicela-zoster','La primera dosis contra la varicela corresponde a los 15 meses y la segunda a los 5 años.']
   ]
  },
  {
   label:'Embarazo y temporada',
   note:'La antigripal es anual para los grupos definidos en el calendario. La vacuna materna contra el VSR tiene una ventana gestacional y una campaña estacional.',
   sources:[antigripal,cepas,['Argentina · Vacuna materna contra el VSR','https://www.argentina.gob.ar/salud/vacunas/virus-sincicial-respiratorio-vsr']],
   members:[
    ['virus-sincicial-respiratorio','Durante la campaña, una dosis por embarazo desde la semana 32 hasta las 36 semanas y 6 días. Los anticuerpos maternos ayudan a proteger al bebé en sus primeros meses.'],
    ['influenza-a','La antigripal cubre A y B. El calendario contempla una dosis en cada embarazo, en cualquier trimestre.'],
    ['influenza-b','La misma vacuna anual incluye un componente B. También abarca a niños de 6 a 24 meses, personas de 65 años o más y otros grupos definidos por riesgo.']
   ]
  },
  {
   label:'Zonas de riesgo',
   note:'El calendario contempla la fiebre amarilla para residentes en zonas de riesgo. Existen criterios específicos para viajeros.',
   sources:[ficha('fiebre-amarilla')],
   members:[['fiebre-amarilla','En el esquema infantil para residentes en zonas de riesgo, la primera dosis es a los 18 meses y el refuerzo a los 11 años.']]
  },
  {
   label:'Otras estrategias',
   note:'La existencia de una vacuna y su inclusión en el calendario nacional de rutina son cuestiones distintas.',
   sources:[dengue,['Argentina · Vacunación contra COVID-19','https://www.argentina.gob.ar/sites/default/files/31-10-lt-covid19.pdf']],
   members:[
    ['dengue-1','La estrategia argentina es focalizada. La población destinataria depende de los criterios epidemiológicos y la jurisdicción.'],
    ['sars-cov-2','La vacunación contra la COVID-19 tiene lineamientos específicos que distinguen grupos según su riesgo.']
   ]
  }
 ]
};

const otros={
 label:'Sin vacuna de rutina',
 note:'Este grupo se limita al calendario humano argentino de 2026. Una vacuna puede existir en otro país o para una población específica.',
 sources:[cnv],
 children:[
  {
   label:'Virus respiratorios',
   note:'Compartir síntomas respiratorios con la gripe o el VSR no implica que una vacuna contra esos virus cubra a los demás.',
   sources:[cnv,cepas,['CDC · Vacuna de adenovirus','https://www.cdc.gov/vaccines/hcp/current-vis/adenovirus.html']],
   members:[
    ['influenza-c','La antigripal trivalente de 2026 incluye componentes de A y B. Influenza C queda fuera de esa formulación.'],
    ['adenovirus','En Estados Unidos existe una vacuna para los tipos 4 y 7 de uso militar. El calendario argentino de rutina no la incluye.'],
    ['parainfluenza-1','Aunque su nombre recuerda a influenza, la vacuna antigripal no está dirigida a los virus parainfluenza.'],
    ['metapneumovirus-humano','Comparte familia con el VSR. La indicación de la vacuna materna del calendario corresponde al VSR.'],
    ['rinovirus','El calendario no contempla una vacuna específica contra el rinovirus, uno de los agentes del resfrío común.']
   ]
  },
  {
   label:'Otros virus de ARN',
   note:'Los nombres de las enfermedades y las vías de transmisión pueden coincidir sin que haya protección cruzada.',
   sources:[cnv,['Argentina · Virus Junín','https://www.argentina.gob.ar/node/517597']],
   members:[
    ['hepatitis-c','Las vacunas contra la hepatitis A y la hepatitis B se dirigen a virus diferentes del VHC.'],
    ['vih-1','La vacunación indicada en personas con VIH puede prevenir otras infecciones. Es distinto de vacunarse contra el propio VIH.'],
    ['vih-2','Al igual que para VIH-1, el calendario no incluye una vacuna dirigida a VIH-2.'],
    ['zika','Comparte vector con el dengue. La estrategia de vacunación contra el dengue se dirige a sus cuatro serotipos.'],
    ['virus-andes','La vacuna del calendario contra la fiebre hemorrágica argentina se dirige al virus Junín. El virus Andes es un hantavirus.']
   ]
  },
  {
   label:'Otros herpesvirus',
   note:'La vacuna infantil contra la varicela tiene como blanco al VVZ. El resto de los herpesvirus de la cursada queda fuera de esa cobertura.',
   sources:[cnv,ficha('varicela')],
   members:[
    ['herpes-simple-1','El VHS-1 y el VVZ pertenecen a la subfamilia alfa, pero la vacuna contra la varicela se dirige al VVZ.'],
    ['herpes-simple-2','El VHS-2 tiene su propia identidad antigénica. El calendario no incluye una vacuna específica contra él.'],
    ['citomegalovirus','La vacunación materna contra el VSR y la prevención de la infección congénita por CMV son temas diferentes.'],
    ['herpesvirus-humano-6','La roséola asociada a VHH-6B y la varicela son exantemas de distinta causa.'],
    ['herpesvirus-humano-7','El VHH-7 es un roseolovirus y queda fuera de la cobertura de la vacuna contra la varicela.'],
    ['epstein-barr','La vacunación contra la varicela no cubre la mononucleosis causada por el VEB.'],
    ['herpesvirus-humano-8','El VHH-8 asociado al sarcoma de Kaposi es distinto del VPH, que sí tiene vacuna en el calendario.']
   ]
  },
  {
   label:'Parásitos',
   note:'El calendario argentino no incluye vacunas humanas contra estos parásitos. Para compararlos, identificá la vía de transmisión en la rama Ciclo.',
   sources:[cnv,['CDC · Parásitos','https://www.cdc.gov/parasites/es/about/acerca-de-los-parasitos.html']],
   children:[
    {
     label:'Protozoos',
     note:'Las vías digestiva, vectorial y congénita orientan la prevención según el parásito.',
     sources:[['CDC · Prevención del Chagas','https://www.cdc.gov/chagas/es/prevention/como-prevenir-la-enfermedad-de-chagas.html'],['CDC · Toxoplasmosis','https://www.cdc.gov/dpdx/toxoplasmosis/']],
     members:[
      ['giardia-intestinalis-trofozoito','La prevención se relaciona con el agua y la transmisión fecal-oral de quistes.'],
      ['chagas','El control del vector y la detección de la transmisión congénita son estrategias diferentes de la vacunación.'],
      ['toxoplasma-gondii-taquizoito','La búsqueda de anticuerpos durante el embarazo es una prueba serológica. No equivale a una inmunización.']
     ]
    },
    {
     label:'Helmintos',
     note:'Para distinguir medidas preventivas, compará las formas infectantes y sus vías de entrada.',
     sources:[['OMS · Geohelmintiasis','https://www.who.int/news-room/fact-sheets/detail/soil-transmitted-helminth-infections'],['CDC · Prevención de la triquinosis','https://www.cdc.gov/trichinellosis/prevention/index.html']],
     members:[
      ['taenia-solium-adulto','Distinguí la ingestión de cisticercos en la teniasis de la ingestión de huevos en la cisticercosis.'],
      ['hidatidosis','La prevención de la hidatidosis humana se vincula con el ciclo del parásito entre perros y ganado.'],
      ['trichinella-spiralis','La prevención de la triquinosis se relaciona con el control sanitario y la cocción de las carnes.'],
      ['ascaris-lumbricoides-adulto','La transmisión por huevos en suelo contaminado vincula la prevención con el saneamiento.'],
      ['trichuris-trichiura-adulto','Comparte con Ascaris la vía digestiva por ingestión de huevos embrionados.'],
      ['ancylostoma-duodenale','La exposición cutánea al suelo contaminado es una vía de entrada de larvas de esta uncinaria.'],
      ['necator-americanus','La prevención se relaciona con el contacto de la piel con suelos contaminados.'],
      ['strongyloides-stercoralis','Además de la entrada cutánea de larvas, el ciclo incluye autoinfección.'],
      ['enterobius-vermicularis','La transmisión de huevos por manos y objetos explica la importancia de la higiene.']
     ]
    }
   ]
  },
  {
   label:'Artrópodos',
   note:'La vacunación frente a una infección transmitida por un vector y el control del artrópodo tienen blancos diferentes.',
   sources:[cnv,['CDC · Ectoparásitos y vectores','https://www.cdc.gov/parasites/es/about/acerca-de-los-parasitos.html']],
   members:[
    ['aedes-aegypti','Las vacunas contra dengue y fiebre amarilla están dirigidas a los virus. El control del mosquito es una medida complementaria.'],
    ['triatoma-infestans','El control de la vinchuca busca disminuir la transmisión de Trypanosoma cruzi.'],
    ['sarcoptes-scabiei','La escabiosis se debe a la infestación por un ácaro. El contacto estrecho importa en su transmisión.'],
    ['pediculus-humanus','La pediculosis es una infestación. El calendario no incluye una vacuna humana contra estos piojos.'],
    ['pthirus-pubis','La transmisión de ladillas se asocia al contacto estrecho. Este insecto queda fuera de la cobertura vacunal.'],
    ['pulex-irritans','El control de la pulga y de su entorno es distinto de la inmunización contra un agente transmitido por ella.'],
    ['ixodidae','El calendario no incluye una vacuna humana contra la infestación por garrapatas duras.'],
    ['argasidae','La prevención de las picaduras de garrapatas blandas se relaciona con la exposición al artrópodo.']
   ]
  }
 ]
};

export const vacunacion={
 label:'Vacunación',
 note:'Compará quién genera los anticuerpos, qué antígeno se reconoce y qué vacunas figuran en el calendario argentino de 2026 para los temas del Atlas.',
 sources:[cnv,principios],
 children:[activa,pasiva,argentina,otros]
};
