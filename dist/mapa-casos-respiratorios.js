// Taller 14, guía de la cursada y fuentes de cada ficha.
// Influenza se cuenta como un tema en el banco. La cifra no se reparte por tipo.
export const cursos={
 'influenza-a':{
  subtitulo:'Orthomyxoviridae · ocho segmentos de ARN negativo',
  fuentes:[
   ['CDC · Deriva y salto','https://www.cdc.gov/flu/php/viruses/change.html'],
   ['CDC · Tipos y subtipos','https://www.cdc.gov/flu/es/about/tipos-virus-influenza.html'],
   ['Influenza Virus Infections · Estructura y ciclo','https://pmc.ncbi.nlm.nih.gov/articles/PMC7173425/']
  ],
  ejes:[
   ['Variación','Cambiá lo que detectó la vigilancia','¿Qué podés concluir sobre el cambio antigénico?',
    ['Salto antigénico','Deriva antigénica','Faltan datos sobre los antígenos'],[
     ['Entre temporadas','Se acumulan mutaciones en HA. Los anticuerpos previos reconocen peor la variante del mismo subtipo.','Cambios puntuales','Deriva antigénica',1,'La deriva o drift modifica el reconocimiento de HA o NA. Ayuda a explicar epidemias estacionales y la revisión de la vacuna.','mutacion','anticuerpo'],
     ['Subtipo nuevo','Aparece de golpe en humanos una influenza A con una HA de otro subtipo y poca inmunidad poblacional.','Cambio mayor en HA','Salto antigénico',0,'El salto o shift puede resultar del reordenamiento de segmentos. Que ocurra una pandemia depende también de la transmisión sostenida entre personas.','arn','alerta'],
     ['Más consultas','La cantidad de casos se duplica en una semana. Solo se conoce el número de consultas.','Aumento de casos','Cambio sin determinar',2,'Una curva epidémica indica cuántos enferman. Para distinguir deriva de salto hace falta conocer las características del virus.','calendario','lupa']
    ]],
   ['Proteínas','Cambiá el paso del ciclo','¿Qué proteína de influenza A explica el evento?',
    ['Neuraminidasa (NA)','Canal M2','Hemaglutinina (HA)'],[
     ['Contacto inicial','Una espícula reconoce el ácido siálico del epitelio respiratorio. Después facilita la fusión en el endosoma.','Unión al receptor','Acción de HA',2,'La hemaglutinina reconoce el receptor y media la fusión. Los anticuerpos que impiden esa unión pueden neutralizar el virus.','receptor','fusion'],
     ['Desnudamiento','El interior del virión se acidifica y las ribonucleoproteínas se separan de la matriz.','Entran protones','Canal M2',1,'M2 conduce protones hacia el interior del virión. La separación de la matriz facilita que se liberen los complejos de ARN viral.','envoltura','arn'],
     ['Brotación','Durante la brotación se cortan residuos de ácido siálico y se liberan los nuevos viriones.','Corte de ácido siálico','Liberación por NA',0,'La neuraminidasa corta esos residuos y facilita que los viriones se desprendan. La N del subtipo identifica esta proteína.','celula','salida']
    ]],
   ['Replicación','Cambiá el proceso celular','¿En qué lugar ocurre este paso de influenza A?',
    ['Núcleo','Ribosomas del citoplasma','Membrana plasmática'],[
     ['Copia del genoma','La polimerasa viral trabaja sobre los segmentos de ARN de polaridad negativa.','Síntesis de ARN','Núcleo',0,'La transcripción y la replicación del ARN de influenza ocurren en el núcleo. Es una excepción útil para compararla con el VSR.','arn','nucleo'],
     ['Nueva partícula','Las espículas ya están en la superficie de la célula. El virión adquiere su envoltura por brotación.','Salida del virión','Membrana plasmática',2,'El genoma se copia en el núcleo, pero las partículas se ensamblan y brotan en la membrana de la célula respiratoria.','proteina','envoltura'],
     ['Síntesis de NP','El mensajero viral que codifica la nucleoproteína ya salió del núcleo.','Traducción del ARN','Ribosomas citosólicos',1,'La célula traduce el ARN mensajero viral. El genoma de polaridad negativa requiere una transcripción previa.','arn','proteina']
    ]]
  ],
  oral:['Potencial pandémico','¿Por qué la segmentación favorece la aparición de nuevos subtipos pero no basta para causar una pandemia?','Los ocho segmentos permiten reordenamientos. Una combinación antigénica nueva solo tiene potencial pandémico si infecta a personas con poca inmunidad y se transmite eficazmente entre ellas.','arn','alerta']
 },
 'influenza-b':{
  subtitulo:'Orthomyxoviridae · gripe estacional y linajes',
  fuentes:[
   ['CDC · Tipos y linajes','https://www.cdc.gov/flu/es/about/tipos-virus-influenza.html'],
   ['Influenza B infections in children · Revisión pediátrica','https://pmc.ncbi.nlm.nih.gov/articles/PMC7769779/'],
   ['CDC · Variación antigénica','https://www.cdc.gov/flu/php/viruses/change.html']
  ],
  ejes:[
   ['Clasificación','Cambiá el dato del informe','¿Qué nivel de clasificación expresa ese dato?',
    ['Linaje de influenza B','Tipo de influenza','Subtipo de influenza A'],[
     ['Informe histórico','Un informe antiguo distingue Victoria y Yamagata dentro de la gripe B.','Variantes dentro de B','Linajes históricos',0,'Victoria y Yamagata son linajes de B. Los nombres históricos no implican que ambos circulen hoy.','calendario','mutacion'],
     ['Panel respiratorio','El resultado distingue gripe A de gripe B, sin otra caracterización.','Distinción entre A y B','Tipo viral',1,'La letra B por sí sola identifica el tipo. Hacen falta datos adicionales para asignar un linaje.','test','virus'],
     ['Informe comparado','En un segundo informe aparece H3N2. ¿A qué categoría pertenece esta combinación?','Combinación de H y N','Subtipo de A',2,'Influenza B también tiene HA y NA, pero la denominación por subtipos H y N se utiliza para influenza A.','proteina','virus']
    ]],
   ['Cambios','Cambiá la evidencia genética','¿Qué proceso describe mejor el informe?',
    ['Reordenamiento de segmentos','Salto de influenza A','Deriva antigénica'],[
     ['Anticuerpos previos','Dentro de un linaje B, mutaciones acumuladas en HA reducen el reconocimiento por anticuerpos.','Cambio gradual en HA','Deriva en influenza B',2,'La deriva ocurre en A y B. La inmunidad previa puede proteger menos cuando cambian los antígenos reconocidos.','mutacion','anticuerpo'],
     ['Árboles distintos','En influenza B, distintos segmentos completos muestran ascendencia de dos variantes B diferentes.','Segmentos de dos orígenes','Reordenamiento en B',0,'Los ocho segmentos de B permiten el reordenamiento entre variantes. Eso por sí solo no constituye el salto pandémico clásico de A.','arn','mutacion'],
     ['Comparación con A','En la población humana emerge de golpe influenza A con un subtipo de HA antigénicamente nuevo.','Cambio brusco de subtipo','Salto en influenza A',1,'El salto clásico corresponde a influenza A. La distinción depende del cambio antigénico mayor, además de la segmentación.','virus','alerta']
    ]],
   ['Clínica infantil','Cambiá el hallazgo en un niño con gripe B','¿Qué complicación explica mejor el cambio?',
    ['Neumonía','Miositis aguda','Otitis media'],[
     ['Al ceder la fiebre','El niño refiere dolor intenso en ambas pantorrillas al caminar y tiene creatina quinasa elevada.','Lesión muscular','Miositis aguda',1,'La miositis aguda infantil se asocia a influenza B. El dolor localizado y la elevación enzimática orientan a compromiso muscular.','musculo','inflamacion'],
     ['Respiración rápida','Aparecen dificultad respiratoria e infiltrados en el parénquima pulmonar.','Compromiso pulmonar','Neumonía',0,'La gripe B también puede ser grave. El compromiso del parénquima orienta a neumonía, cuya causa viral o bacteriana requiere más datos.','pulmon','inflamacion'],
     ['Dolor de oído','Después del cuadro respiratorio aparece dolor de oído con tímpano abombado.','Derrame e inflamación','Otitis media',2,'La afectación del oído medio puede complicar una infección respiratoria. El hallazgo local permite distinguirla de la mialgia general de la gripe.','oido','inflamacion']
    ]]
  ],
  oral:['Gripe estacional','¿Cómo explicás epidemias de influenza B si el salto pandémico clásico corresponde a A?','La deriva modifica los antígenos de B y reduce el reconocimiento por anticuerpos previos. Las epidemias estacionales pueden aparecer sin que surja un nuevo subtipo H y N.','mutacion','anticuerpo']
 },
 'influenza-c':{
  subtitulo:'Orthomyxoviridae · siete segmentos y proteína HEF',
  fuentes:[
   ['CDC · Influenza A, B y C','https://www.cdc.gov/flu/es/about/tipos-virus-influenza.html'],
   ['Influenza Virus Infections · Genoma y replicación','https://pmc.ncbi.nlm.nih.gov/articles/PMC7173425/'],
   ['Viral surface glycoproteins · Funciones de HEF','https://pmc.ncbi.nlm.nih.gov/articles/PMC7158330/']
  ],
  ejes:[
   ['Comparación','Compará los tipos humanos A, B y C','¿Qué tipo de influenza encaja con todas las pistas?',
    ['Influenza B','Influenza A','Influenza C'],[
     ['Mapa genómico','El virión presenta ARN negativo en siete segmentos y una glicoproteína que reúne tres funciones.','Siete segmentos y HEF','Influenza C',2,'En C, HEF reúne unión, actividad esterasa y fusión. A y B poseen ocho segmentos y espículas HA y NA separadas.','arn','proteina'],
     ['Registro de linajes','Hay ocho segmentos y el informe histórico clasifica las variantes como Victoria y Yamagata.','Dos linajes históricos','Influenza B',0,'El número de segmentos permite separar C de A y B. Los nombres de los linajes identifican el tipo B.','calendario','virus'],
     ['Registro de subtipos','El genoma tiene ocho segmentos y el informe caracteriza una variante H1N1.','Subtipo según HA y NA','Influenza A',1,'La clasificación por combinaciones H y N es característica del tipo A entre los tres virus comparados.','antigeno','virus']
    ]],
   ['HEF','Cambiá la función observada','¿Qué actividad de la misma glicoproteína interviene?',
    ['Unión al receptor','Fusión de membranas','Actividad esterasa'],[
     ['Reconocimiento','Una espícula se fija al ácido siálico 9-O-acetilado de la célula respiratoria.','Reconocimiento de azúcar','Unión por HEF',0,'La porción de HEF que reconoce el receptor favorece la adhesión inicial. Es la función comparable a la unión por HA en A y B.','receptor','celula'],
     ['Separación','Se retira un grupo O-acetilo y el receptor pierde afinidad por el virión.','Pérdida del acetilo','Esterasa de HEF',2,'La esterasa modifica el receptor y facilita la separación. En influenza C esta función se integra en HEF en lugar de una NA independiente.','proteina','salida'],
     ['Entrada','La envoltura viral y la membrana del endosoma se unen y permiten el paso del contenido viral.','Continuidad de membranas','Fusión por HEF',1,'HEF también acerca y fusiona las membranas durante la entrada. La actividad esterasa actúa sobre el receptor.','envoltura','fusion']
    ]],
   ['Epidemiología','Cambiá la escala del evento','¿Qué grupo de virus se asocia típicamente con este patrón?',
    ['Influenza A y B','Influenza C','Solo influenza A'],[
     ['Circulación habitual','Tipo que suele dar cuadros leves y queda fuera de la vacuna estacional dirigida a A y B.','Cuadro usualmente leve','Influenza C',1,'La infección por C suele ser leve. La intensidad del cuadro por sí sola no identifica el tipo de influenza.','nariz','virus'],
     ['Temporada de gripe','Se estudian los dos tipos que causan las epidemias estacionales humanas de gripe.','Circulación estacional','Influenza A y B',0,'A y B explican las ondas estacionales de gripe. La detección de C en una persona no atribuye a ese tipo la epidemia.','calendario','virus'],
     ['Pandemia documentada','La pregunta se limita al tipo de influenza con antecedentes confirmados de pandemias humanas.','Subtipo nuevo y contagio','Influenza A',2,'Entre los tipos comparados, solo A ha causado pandemias conocidas. La segmentación de C por sí sola no predice ese comportamiento.','alerta','virus']
    ]]
  ],
  oral:['Polaridad del ARN','¿Cómo afecta la polaridad de los siete segmentos a la producción de proteínas de influenza C?','Los ribosomas requieren ARN mensajero. El virión lleva una polimerasa que transcribe su ARN negativo en el núcleo y los mensajeros se traducen en el citoplasma.','arn','nucleo']
 },
 'virus-sincicial-respiratorio':{
  subtitulo:'Pneumoviridae · bronquiolitis y formación de sincitios',
  fuentes:[
   ['ICTV · Familia Pneumoviridae','https://ictv.global/report/chapter/pneumoviridae/pneumoviridae'],
   ['Respiratory Viruses · Lesión bronquiolar','https://pmc.ncbi.nlm.nih.gov/articles/PMC7149556/'],
   ['Argentina · Vacunación durante el embarazo','https://www.argentina.gob.ar/salud/vacunas/embarazadas'],
   ['CDC · Anticuerpos frente al VSR','https://www.cdc.gov/rsv/hcp/vaccine-clinical-guidance/infants-young-children.html']
  ],
  ejes:[
   ['Bronquiolitis','Cambiá la zona afectada por el VSR','¿Qué consecuencia explica mejor la lesión?',
    ['Congestión nasal','Obstrucción bronquiolar','Menor intercambio gaseoso alveolar'],[
     ['Vía aérea pequeña','En un lactante, el edema, el moco y los restos celulares reducen la luz de los bronquiolos.','Tapones en vías finas','Obstrucción bronquiolar',1,'En una vía de pequeño calibre, un tapón ocupa gran parte de la luz. La dificultad para vaciar el pulmón explica sibilancias y atrapamiento de aire.','bebe','pulmon'],
     ['Mucosa nasal','Al principio predominan el edema y las secreciones en la nariz, sin extensión a las vías bajas.','Inflamación de mucosa','Congestión nasal',0,'La lesión localizada en vías altas puede dar un cuadro de resfrío. Para hablar de bronquiolitis se requiere compromiso de vías pequeñas.','nariz','inflamacion'],
     ['Alvéolos','En una neumonía por VSR, el exudado ocupa espacios normalmente llenos de aire.','Alvéolos poco ventilados','Menor oxigenación',2,'Si el aire llega mal a zonas perfundidas, disminuye la oxigenación de la sangre. El mismo agente puede causar bronquiolitis o neumonía.','pulmon','sangre']
    ]],
   ['Proteínas','Cambiá el evento observado','¿Qué componente del VSR explica ese evento?',
    ['Proteína F','Complejo L y P','Proteína G'],[
     ['Célula gigante','Varias células vecinas del epitelio comparten citoplasma, pero conservan varios núcleos.','Fusión entre células','Sincitio por F',0,'F permite unir membranas. Si actúa entre una célula infectada y sus vecinas, se forma una célula multinucleada llamada sincitio.','celula','fusion'],
     ['Adhesión clásica','La consigna pide la glicoproteína de adhesión del VSR, distinta de la proteína de fusión.','Reconocimiento celular','Adhesión por G',2,'G contribuye a la unión del VSR a la célula. F es la responsable de la fusión y el principal blanco de anticuerpos neutralizantes.','receptor','proteina'],
     ['Primer mensajero','El genoma es ARN negativo no segmentado. El virus debe transcribirlo en el citoplasma.','Polimerasa y cofactor','Transcripción por L y P',1,'L aporta la actividad enzimática y P es su cofactor. El virión los lleva porque el ribosoma no puede traducir directamente el genoma negativo.','arn','replicacion']
    ]],
   ['Inmunidad','Cambiá quién recibe la protección','¿Qué mecanismo protege a la persona indicada?',
    ['Inmunidad activa por vacuna','Anticuerpo monoclonal administrado','IgG materna por la placenta'],[
     ['Recién nacido','La madre se vacunó durante el embarazo. El bebé ya tiene anticuerpos específicos al nacer.','Transferencia placentaria','IgG materna en el bebé',2,'La gestante produce IgG que atraviesa la placenta. El recién nacido recibe protección temporal ante formas graves sin tener que fabricar primero esos anticuerpos.','placenta','bebe'],
     ['Gestante vacunada','Ahora analizá a la madre que reconoce el antígeno vacunal y genera su propia respuesta.','Respuesta adaptativa','Inmunidad activa',0,'La vacunación estimula al sistema inmunitario de la gestante. Una misma intervención produce inmunidad activa en ella y pasiva en el bebé.','vacuna','memoria'],
     ['Anticuerpo listo','El lactante recibe directamente un anticuerpo específico que reconoce la proteína F.','Neutralización directa','Protección pasiva',1,'El anticuerpo monoclonal ofrece protección inmediata y temporal. El lactante no necesita producirlo a partir de un antígeno vacunal.','anticuerpo','barrera']
    ]]
  ],
  oral:['Reinfección','¿Por qué un adulto puede volver a infectarse y tener síntomas más leves que un lactante?','La infección previa deja inmunidad incompleta. En el lactante, el menor calibre bronquiolar agrava el efecto del edema y el moco. Los adultos mayores también pueden sufrir enfermedad grave.','memoria','pulmon']
 },
 'parainfluenza-1':{
  subtitulo:'Paramyxoviridae · cuatro tipos y crup infantil',
  fuentes:[
   ['CDC · Cuatro tipos de parainfluenza','https://www.cdc.gov/parainfluenza/hcp/clinical-overview/index.html'],
   ['ICTV · Familia Paramyxoviridae','https://ictv.global/report/chapter/paramyxoviridae/paramyxoviridae'],
   ['Respiratory Viruses · Crup y proteínas virales','https://pmc.ncbi.nlm.nih.gov/articles/PMC7149556/']
  ],
  ejes:[
   ['Localización','Cambiá la lesión respiratoria','¿Qué cuadro anticipás si predomina esa lesión?',
    ['Bronquiolitis','Rinitis','Crup'],[
     ['Región subglótica','Un niño tiene edema debajo de las cuerdas vocales, disfonía y tos perruna.','Estrechamiento laríngeo','Crup con estridor',2,'En el crup, la inflamación de la laringe y la tráquea dificulta el paso del aire. El estridor suele ser más evidente al inspirar.','garganta','aire'],
     ['Bronquiolos','Un lactante presenta obstrucción de las vías aéreas pequeñas con espiración prolongada y sibilancias.','Menor flujo espiratorio','Bronquiolitis',0,'El compromiso bronquiolar puede acompañar a la parainfluenza, sobre todo por el tipo 3. Las sibilancias orientan a obstrucción de vías bajas.','bebe','pulmon'],
     ['Fosas nasales','La infección se limita al epitelio nasal, con estornudos y secreción acuosa.','Inflamación nasal','Rinitis',1,'Muchos episodios de parainfluenza se limitan a un resfrío. El estridor se vincula con una localización más baja, en la región laríngea.','nariz','gotas']
    ]],
   ['Tipos','Cambiá la pista epidemiológica','¿Qué tipo o grupo de parainfluenza encaja mejor?',
    ['Tipo 3','Tipos 1 y 2','Tipo 4'],[
     ['Crup infantil','Buscás el par de tipos que se asocia clásicamente a brotes de laringotraqueítis infantil.','Predominio laríngeo','Tipos 1 y 2',1,'Los tipos 1 y 2 se asocian con frecuencia al crup. La clínica orienta al síndrome, pero no determina por sí sola el tipo.','garganta','virus'],
     ['Vía baja en bebés','Buscás el tipo con asociación clásica a bronquiolitis y neumonía en lactantes.','Compromiso de vía baja','Tipo 3',0,'El tipo 3 destaca por la afectación respiratoria inferior en la infancia. También puede producir enfermedad de vías altas.','bebe','pulmon'],
     ['Subtipos a y b','El informe menciona dos subtipos, a y b, dentro de un tipo menos buscado en la vigilancia.','Dos subtipos reconocidos','Tipo 4',2,'El tipo 4 incluye 4a y 4b. Puede causar cuadros leves o compromiso de vías bajas, de modo que la gravedad aislada no lo identifica.','analisis','virus']
    ]],
   ['Ciclo','Cambiá la función viral','¿Qué proteína o complejo de parainfluenza cumple esa función?',
    ['Hemaglutinina-neuraminidasa (HN)','Proteína F','Polimerasa L y cofactor P'],[
     ['Unión a la célula','Una misma espícula reconoce ácido siálico y posee actividad neuraminidasa.','Unión y corte','Proteína HN',0,'En parainfluenza esas funciones se reúnen en HN. En influenza A y B se distribuyen entre HA y NA.','receptor','proteina'],
     ['Copia del ARN','El ARN negativo no segmentado requiere transcripción antes de la síntesis de proteínas.','Transcripción citosólica','Complejo L y P',2,'La polimerasa del virión produce mensajeros en el citoplasma. Influenza, en cambio, transcribe sus segmentos en el núcleo.','arn','replicacion'],
     ['Paso de membranas','La envoltura se une a la membrana celular y la nucleocápside pasa al citoplasma.','Fusión de membranas','Proteína F',1,'La unión mediada por HN precede a la fusión. F acerca las membranas y permite la entrada del contenido viral.','envoltura','fusion']
    ]]
  ],
  oral:['Vía alta o baja','¿Cómo diferenciás un crup de una bronquiolitis antes de conocer el virus?','Tos perruna, disfonía y estridor inspiratorio orientan al crup. Las sibilancias espiratorias con dificultad para vaciar los bronquiolos orientan a bronquiolitis.','garganta','pulmon']
 },
 'metapneumovirus-humano':{
  subtitulo:'Pneumoviridae · ARN negativo no segmentado',
  fuentes:[
   ['CDC · Metapneumovirus humano','https://www.cdc.gov/human-metapneumovirus/about/'],
   ['ICTV · Géneros y genomas de Pneumoviridae','https://ictv.global/report/chapter/pneumoviridae/pneumoviridae'],
   ['Respiratory Viruses · Síndromes respiratorios','https://pmc.ncbi.nlm.nih.gov/articles/PMC7149556/']
  ],
  ejes:[
   ['Comparación','Cambiá el dato genómico','¿Qué podés diferenciar entre metapneumovirus humano y VSR?',
    ['Es compatible con ambos','Orienta al VSR','Orienta al metapneumovirus'],[
     ['Ocho genes','Un solo ARN negativo contiene ocho genes. No aparecen los genes NS1 y NS2.','Genoma sin NS1 ni NS2','Metapneumovirus',2,'El metapneumovirus tiene ocho genes en una molécula de ARN. Ocho genes y ocho segmentos describen organizaciones distintas.','arn','virus'],
     ['Una hebra','El virus es envuelto, de ARN negativo no segmentado y presenta proteínas F y G.','Estructura compartida','Ambos son posibles',0,'Ambos pertenecen actualmente a Pneumoviridae. La clasificación anterior los situaba dentro de Paramyxoviridae.','envoltura','virus'],
     ['Diez genes','El genoma incluye dos genes para proteínas no estructurales llamadas NS1 y NS2.','Presencia de NS1 y NS2','VSR',1,'El VSR humano pertenece al género Orthopneumovirus. Los genes NS1 y NS2 ayudan a distinguirlo del género Metapneumovirus.','arn','proteina']
    ]],
   ['Ciclo viral','Cambiá la etapa del ciclo','¿Qué función necesita el metapneumovirus en ese momento?',
    ['Fusión mediada por F','Traducción por ribosomas','Transcripción por la polimerasa viral'],[
     ['Genoma liberado','Ya llegó al citoplasma el ARN negativo asociado a la nucleoproteína. Todavía faltan mensajeros.','ARN negativo como molde','Síntesis de mensajeros',2,'La polimerasa que acompaña al genoma transcribe ARN mensajero. Así el virus puede aprovechar después los ribosomas de la célula.','arn','replicacion'],
     ['Antes de entrar','El virión está adherido al epitelio y su envoltura aún lo separa del citoplasma.','Unión de las membranas','Entrada por F',0,'La glicoproteína F media la fusión de la envoltura con la membrana celular. Es también un blanco importante de anticuerpos neutralizantes.','envoltura','fusion'],
     ['Mensajero listo','La célula ya dispone del ARN mensajero que codifica la proteína de la nucleocápside.','Lectura del mensajero','Producción de proteína N',1,'El ribosoma celular traduce el mensajero. La proteína N se asocia al ARN genómico y participa en la nucleocápside.','celula','proteina']
    ]],
   ['Diagnóstico','Cambiá el dato disponible','¿Cuál es la interpretación más precisa?',
    ['Se detectó ARN de metapneumovirus','La clínica sola no distingue el virus','Se detectó un antígeno viral'],[
     ['Sibilancias','Un lactante tiene tos y dificultad respiratoria. Circulan VSR y metapneumovirus en su comunidad.','Síndromes superpuestos','Etiología incierta',1,'Ambos virus pueden causar bronquiolitis o neumonía. La edad, el cuadro y la circulación local orientan sin identificar al agente.','bebe','lupa'],
     ['Panel molecular','El panel de RT-PCR informa un resultado positivo específico para metapneumovirus humano.','Detección molecular','ARN de metapneumovirus',0,'El panel identifica material genético del agente. La relación de ese hallazgo con el episodio se interpreta junto con la clínica.','pcr','arn'],
     ['Inmunofluorescencia','El informe describe proteínas del metapneumovirus reconocidas por anticuerpos marcados.','Reconocimiento específico','Antígeno viral',2,'La inmunofluorescencia directa detecta componentes virales. Los anticuerpos usados en la prueba son reactivos, no una respuesta del paciente.','anticuerpo','antigeno']
    ]]
  ],
  oral:['Susceptibilidad','¿Por qué importa el contexto del huésped si el metapneumovirus suele parecer un resfrío?','Puede extenderse a vías bajas y causar neumonía. Los niños pequeños, los adultos mayores y las personas inmunocomprometidas tienen mayor riesgo de enfermedad grave.','nariz','pulmon']
 },
 'rinovirus':{
  subtitulo:'Picornaviridae · ARN positivo y cápside desnuda',
  fuentes:[
   ['CDC · Rinovirus y resfrío común','https://www.cdc.gov/rhinoviruses/about/'],
   ['ICTV · Familia Picornaviridae','https://ictv.global/report/chapter/picornaviridae/picornaviridae'],
   ['Rhinoviruses and Their Receptors · Revisión','https://pmc.ncbi.nlm.nih.gov/articles/PMC6533451/']
  ],
  ejes:[
   ['Clínica','Cambiá el contexto del resfrío','¿Qué cuadro explica mejor el nuevo hallazgo?',
    ['Exacerbación asmática','Otitis media','Resfrío común'],[
     ['Cuadro habitual','Predominan estornudos, rinorrea y congestión, sin dificultad respiratoria ni dolor de oído.','Inflamación de vía alta','Resfrío común',2,'El rinovirus es la causa más frecuente del resfrío. Los síntomas orientan al síndrome, pero varios agentes pueden producirlo.','nariz','gotas'],
     ['Asma previa','Tras la rinorrea, una persona con asma desarrolla sibilancias y limitación del flujo espiratorio.','Obstrucción bronquial','Exacerbación asmática',0,'La infección puede desencadenar inflamación y broncoconstricción en personas con asma. El efecto del rinovirus puede extenderse más allá de la nariz.','aire','pulmon'],
     ['Dolor localizado','Un niño con resfrío desarrolla dolor de oído y líquido detrás del tímpano abombado.','Inflamación del oído','Otitis media',1,'La inflamación nasofaríngea puede dificultar la ventilación del oído medio. Los hallazgos locales orientan a una complicación del resfrío.','nariz','oido']
    ]],
   ['Ciclo','Cambiá el material disponible','¿Qué evento permite avanzar en el ciclo del rinovirus?',
    ['Traducción de una poliproteína','Corte por proteasas virales','Síntesis de nuevos ARN positivos'],[
     ['Genoma libre','El ARN monocatenario positivo acaba de llegar al citoplasma y todavía no hay proteínas virales nuevas.','ARN con función de ARNm','Traducción inicial',0,'El ARN del rinovirus se puede traducir directamente en una poliproteína. Esto lo diferencia de los virus respiratorios de ARN negativo.','arn','proteina'],
     ['Proteína precursora','Hay una gran cadena de aminoácidos que contiene varias proteínas virales todavía unidas.','Procesamiento proteico','Proteínas individuales',1,'Las proteasas virales separan la poliproteína en componentes estructurales y funcionales, entre ellos la polimerasa.','proteina','capsula'],
     ['Molde negativo','La polimerasa ya produjo una copia complementaria del genoma. ¿Qué puede fabricar a partir de ella?','Copia del intermediario','Nuevos genomas de ARN',2,'El ARN negativo es un intermediario de replicación. La partícula del rinovirus contiene ARN positivo en una cápside icosaédrica sin envoltura.','replicacion','arn']
    ]],
   ['Receptores','Cambiá el grupo de rinovirus','¿Qué receptor celular se asocia con este grupo?',
    ['Familia del receptor de LDL','ICAM-1','CDHR3'],[
     ['Grupo mayor','Se consideran los tipos del grupo mayor, que incluye a todos los rinovirus B y a gran parte de los A.','Interacción con cápside','Unión a ICAM-1',1,'Muchos rinovirus se fijan a ICAM-1 mediante proteínas de su cápside. Al carecer de envoltura no utilizan una espícula de fusión.','capsula','receptor'],
     ['Especie C','Se estudian los rinovirus C, asociados a episodios de sibilancias y exacerbaciones asmáticas.','Reconocimiento celular','Unión a CDHR3',2,'La especie C utiliza CDHR3, un receptor distinto del que usa el grupo mayor de los rinovirus A y B.','pulmon','receptor'],
     ['Grupo menor','Se analiza el grupo menor de rinovirus A, que reconoce receptores relacionados con lipoproteínas.','Adhesión del grupo menor','Receptores de LDL',0,'Algunos rinovirus A se unen a miembros de la familia de receptores de LDL. La especie A por sí sola no define un receptor único.','virus','receptor']
    ]]
  ],
  oral:['Reinfecciones','¿Por qué alguien puede tener varios resfríos por rinovirus en el mismo año?','Hay numerosos tipos antigénicos. La protección frente a uno puede ser insuficiente frente a otros. Además, otros virus respiratorios producen cuadros parecidos.','anticuerpo','virus']
 },
 'adenovirus':{
  subtitulo:'Adenoviridae · ADN bicatenario lineal y cápside desnuda',
  fuentes:[
   ['ICTV · Familia Adenoviridae','https://ictv.global/report/chapter/adenoviridae/adenoviridae'],
   ['CDC · Manifestaciones y persistencia','https://www.cdc.gov/adenovirus/hcp/clinical-overview/index.html'],
   ['CDC · Brotes por distintos tipos','https://www.cdc.gov/adenovirus/hcp/outbreaks/index.html'],
   ['Adenovirus entry · Cápside y entrada nuclear','https://pmc.ncbi.nlm.nih.gov/articles/PMC9790413/']
  ],
  ejes:[
   ['Tropismo','Cambiá los órganos afectados','¿Qué presentación de adenovirus explica el conjunto?',
    ['Gastroenteritis','Fiebre faringoconjuntival','Cistitis hemorrágica'],[
     ['Pileta compartida','En un brote infantil predominan fiebre, faringitis y ojos rojos tras actividades acuáticas.','Faringe y conjuntiva','Fiebre faringoconjuntival',1,'La combinación de faringitis y conjuntivitis febril es característica de adenovirus. La exposición acuática es una pista epidemiológica.','agua','ojo'],
     ['Vejiga','Un niño presenta ardor al orinar y hematuria con inflamación vesical durante una infección por adenovirus.','Daño del urotelio','Cistitis hemorrágica',2,'Algunos adenovirus afectan la vejiga. La localización de la inflamación explica los síntomas urinarios y la sangre en la orina.','tejido','orina'],
     ['Intestino','En un niño con diarrea se detecta un adenovirus entérico del tipo 40 o 41.','Lesión del epitelio','Gastroenteritis',0,'Los tipos 40 y 41 se asocian especialmente a gastroenteritis infantil. El tropismo varía entre los tipos de adenovirus.','intestino','diarrea']
    ]],
   ['Cápside','Cambiá la función estructural','¿Qué parte del adenovirus interviene de forma directa?',
    ['Base de la pentona','Hexona','Fibra'],[
     ['Primer contacto','Una proyección de un vértice reconoce al receptor CAR en una célula susceptible.','Reconocimiento inicial','Unión por la fibra',2,'En muchos adenovirus la punta de la fibra reconoce CAR. Otros tipos usan receptores diferentes. La cápside desnuda contacta directamente con la célula.','receptor','capsula'],
     ['Internalización','Después de la adhesión inicial, una estructura del vértice interacciona con integrinas celulares.','Contacto con integrinas','Base de la pentona',0,'La base de la pentona puede unirse a integrinas y favorecer la endocitosis. Es un paso distinto del reconocimiento inicial por la fibra.','celula','receptor'],
     ['Caras del icosaedro','Buscás la proteína mayoritaria que forma las caras planas de la cápside.','Cubierta proteica','Hexonas',1,'Las hexonas forman la mayor parte de la cápside icosaédrica. En los doce vértices se ubican las bases de las pentonas y sus fibras.','proteina','capsula']
    ]],
   ['Infección','Cambiá la etapa de la infección','¿Qué proceso explica mejor la observación?',
    ['Persistencia y eliminación prolongada','Expresión temprana en el núcleo','Producción tardía de partículas'],[
     ['ADN recién llegado','El ADN bicatenario lineal alcanzó el núcleo. Se producen proteínas que regulan el ciclo celular.','Transcripción temprana','Regulación de la célula',1,'Los genes tempranos modifican el entorno celular y preparan la replicación del ADN. El ensamblaje de las cápsides ocurre más adelante.','adn','nucleo'],
     ['ADN ya copiado','Se acumulan hexonas, pentonas y fibras y se observan partículas completas en el núcleo.','Proteínas estructurales','Ensamblaje nuclear',2,'Tras la replicación del ADN se expresan proteínas tardías. El ensamblaje nuclear precede a la liberación por lisis en el ciclo productivo.','nucleo','salida'],
     ['Sin síntomas','Semanas después del episodio se sigue detectando adenovirus en una persona ya recuperada.','Virus aún detectable','Eliminación prolongada',0,'El adenovirus puede persistir en tejido linfoide y eliminarse sin síntomas. Un resultado positivo aislado no demuestra que explique un nuevo cuadro.','reloj','latencia']
    ]]
  ],
  oral:['Virus desnudos','¿Cómo distinguís adenovirus de rinovirus si ambos tienen cápside icosaédrica sin envoltura?','El adenovirus tiene fibras y ADN lineal de doble cadena que se replica en el núcleo. El rinovirus tiene ARN positivo, se traduce de inmediato y se replica en el citoplasma.','capsula','adn']
 },
 'sars-cov-2':{
  subtitulo:'Coronaviridae · ARN positivo y proteína S',
  fuentes:[
   ['SARS-CoV-2 · Entrada y síntesis de proteínas','https://pmc.ncbi.nlm.nih.gov/articles/PMC8552795/'],
   ['SARS-CoV-2 Assembly · Funciones de S, E, M y N','https://pmc.ncbi.nlm.nih.gov/articles/PMC11598957/'],
   ['COVID-19 · Revisión de la fisiopatología multiorgánica','https://pmc.ncbi.nlm.nih.gov/articles/PMC8381637/'],
   ['CDC · Interpretación de las pruebas','https://www.cdc.gov/covid/hcp/clinical-care/overview-testing-sars-cov-2.html']
  ],
  ejes:[
   ['Estructura','Cambiá la función de interés','¿Qué componente del SARS-CoV-2 explica esta función?',
    ['Proteína S','Proteína N','Proteínas M y E'],[
     ['Reconocimiento','Una espícula del virus reconoce ACE2. Una proteasa celular como TMPRSS2 puede facilitar la entrada.','Unión a ACE2','Entrada mediada por S',0,'S reconoce al receptor y media la fusión tras su activación. ACE2 y TMPRSS2 pertenecen al huésped y cumplen funciones diferentes.','receptor','fusion'],
     ['Ensamblaje','Buscás las dos proteínas de membrana que cooperan para organizar la envoltura y la brotación.','Membranas internas','Ensamblaje con M y E',2,'M organiza el ensamblaje y E contribuye a la formación y salida de partículas. La envoltura se adquiere en membranas internas de la vía secretora.','celula','envoltura'],
     ['Genoma empaquetado','Una proteína se asocia directamente al ARN viral y forma con él la nucleocápside.','Unión al ARN positivo','Nucleocápside con N',1,'N organiza el genoma en complejos de ARN y proteína. Es distinta de S, que está expuesta en la superficie del virión.','arn','proteina']
    ]],
   ['Patogenia','Cambiá el proceso predominante','¿Cuál es la consecuencia más directa de ese proceso?',
    ['Menor perfusión de tejidos','Control de la infección','Menor oxigenación de la sangre'],[
     ['Inflamación pulmonar','En una neumonía grave aumenta la permeabilidad de la barrera alveolocapilar y se acumula líquido.','Edema alveolar','Hipoxemia',2,'La inflamación desregulada puede lesionar la barrera y llenar alvéolos de líquido. El intercambio gaseoso se deteriora y baja el oxígeno en sangre.','inflamacion','pulmon'],
     ['Defensa eficaz','La respuesta antiviral temprana limita la replicación y los linfocitos eliminan células infectadas.','Menos células infectadas','Control viral',1,'Una defensa coordinada reduce la carga viral. La inflamación intensa y persistente puede, en cambio, amplificar el daño de los tejidos.','linfocito','barrera'],
     ['Microcirculación','La activación de la coagulación favorece la formación de microtrombos en vasos de varios órganos.','Obstrucción vascular','Perfusión reducida',0,'Los microtrombos limitan el flujo sanguíneo. Este mecanismo puede contribuir a lesión extrapulmonar junto con la inflamación y la hipoxemia.','vasos','trombo']
    ]],
   ['Diagnóstico','Cambiá el resultado disponible','¿Qué conclusión está mejor respaldada?',
    ['La infección todavía es posible','Se detectó ARN viral','Hay una respuesta inmunitaria previa'],[
     ['Antígeno negativo','Una persona con síntomas recientes y exposición compatible tiene un único test de antígeno negativo.','Sensibilidad limitada','Infección posible',0,'El antígeno detecta proteínas virales y suele tener menor sensibilidad que una prueba molecular. Un negativo aislado no excluye la infección.','test','lupa'],
     ['IgG frente a S','Solo se informa IgG contra la espícula en una persona vacunada.','Anticuerpos detectables','Respuesta inmunitaria',2,'La IgG contra S puede aparecer por vacunación o infección. Este dato por sí solo no confirma un episodio agudo ni distingue el origen de los anticuerpos.','igg','memoria'],
     ['RT-PCR positiva','La prueba molecular sigue siendo positiva después de la recuperación clínica.','Detección molecular','ARN detectable',1,'La RT-PCR puede detectar ARN persistente. El resultado por sí solo no demuestra la presencia de virus viable ni permite establecer contagiosidad.','pcr','arn']
    ]]
  ],
  oral:['Primer paso','Una vez liberado el ARN, ¿qué diferencia a SARS-CoV-2 de un virus respiratorio de ARN negativo?','El ARN positivo de SARS-CoV-2 funciona como mensajero. Primero se traducen poliproteínas que dan lugar a la maquinaria de replicación. Un virus de ARN negativo debe transcribir mensajeros antes de traducirlos.','arn','replicacion']
 }
};
