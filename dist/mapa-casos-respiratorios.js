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
     ['Dos inviernos','En dos temporadas predomina H3N2. Varias sustituciones en HA reducen el reconocimiento por los anticuerpos del invierno anterior.','Cambios puntuales','Deriva antigénica',1,'La deriva o drift modifica el reconocimiento de HA o NA. Ayuda a explicar epidemias estacionales y la revisión de la vacuna.','mutacion','anticuerpo'],
     ['Primeros casos','Se detecta en personas una variante A cuya HA pertenece a un subtipo que nunca había circulado en humanos. No hay cadenas de contagio.','Cambio mayor en HA','Salto antigénico',0,'Una HA antigénicamente nueva para la población indica un salto o shift. Puede deberse al reordenamiento de segmentos. Que ocurra una pandemia depende también de la transmisión sostenida entre personas.','arn','alerta'],
     ['Pico de consultas','Se duplicaron los casos positivos tras ampliar los centros de vigilancia. El informe solo distingue influenza A de B.','Aumento de casos','Cambio sin determinar',2,'Al ampliar la vigilancia pueden detectarse más casos sin que cambie el virus. Para distinguir deriva de salto hay que caracterizar sus antígenos.','calendario','lupa']
    ]],
   ['Proteínas','Cambiá el paso del ciclo','¿Qué proteína de influenza A explica el evento?',
    ['Neuraminidasa (NA)','Canal M2','Hemaglutinina (HA)'],[
     ['Neutralización','Un anticuerpo reconoce la espícula que interviene tanto en la fijación al epitelio como en la fusión de membranas.','Unión al receptor','Acción de HA',2,'La hemaglutinina reconoce el receptor y media la fusión. Los anticuerpos que impiden esa unión pueden neutralizar el virus.','receptor','fusion'],
     ['Interior del virión','Al acidificarse el endosoma, también baja el pH dentro de la partícula. Las ribonucleoproteínas se separan de la matriz.','Entran protones','Canal M2',1,'M2 conduce protones hacia el interior del virión. La separación de la matriz facilita que se liberen los complejos de ARN viral.','envoltura','arn'],
     ['Salida del epitelio','Los viriones recién formados siguen unidos a la superficie por ácido siálico. Identificá la enzima que facilita su liberación.','Corte de ácido siálico','Liberación por NA',0,'La neuraminidasa corta esos residuos y facilita que los viriones se desprendan. La N del subtipo identifica esta proteína.','celula','salida']
    ]],
   ['Replicación','Cambiá el proceso celular','¿En qué lugar ocurre este paso de influenza A?',
    ['Núcleo','Ribosomas del citoplasma','Membrana plasmática'],[
     ['Primer mensajero','Una célula acaba de recibir las ocho ribonucleoproteínas. ¿Dónde transcribe la polimerasa viral los primeros mensajeros?','Síntesis de ARN','Núcleo',0,'La transcripción y la replicación del ARN de influenza ocurren en el núcleo. Es una excepción útil para compararla con el VSR.','arn','nucleo'],
     ['Nueva partícula','El ARN ya se copió y se asoció con NP. ¿En qué sitio adquiere la partícula su envoltura al salir?','Salida del virión','Membrana plasmática',2,'El genoma se copia en el núcleo, pero las partículas se ensamblan y brotan en la membrana de la célula respiratoria.','proteina','envoltura'],
     ['Síntesis de NP','Distinguí la copia del genoma de la producción de proteínas. ¿Dónde se lee el mensajero para sintetizar NP?','Traducción del ARN','Ribosomas citosólicos',1,'La célula traduce el ARN mensajero viral. El genoma de polaridad negativa requiere una transcripción previa.','arn','proteina']
    ]]
  ],
  oral:['Potencial pandémico','H3N2 cambia gradualmente y otro subtipo de A aparece en humanos sin contagios secundarios. Distinguí drift y shift. ¿Alguno demuestra que hay una pandemia?','El drift modifica antígenos por mutaciones acumuladas y favorece epidemias estacionales. La aparición de una HA radicalmente nueva corresponde al shift, posible por reordenamiento de segmentos. Ninguno prueba una pandemia. También hace falta transmisión sostenida a escala mundial.','arn','alerta']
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
     ['Archivo histórico','Un registro antiguo separa los casos B/Victoria y B/Yamagata. ¿Qué representa el dato que figura después de la barra?','Variantes dentro de B','Linajes históricos',0,'Victoria y Yamagata son linajes de B. Los nombres históricos no implican que ambos circulen hoy.','calendario','mutacion'],
     ['Panel respiratorio','Dos informes dicen «influenza B detectada». ¿Qué nivel comparten con certeza aunque los virus difieran en sus antígenos?','Distinción entre A y B','Tipo viral',1,'La letra B por sí sola identifica el tipo. Hacen falta datos adicionales para asignar un linaje.','test','virus'],
     ['Segundo informe','El laboratorio reemplaza «influenza A» por «A(H3N2)». ¿Qué nivel de clasificación aporta el dato entre paréntesis?','Combinación de H y N','Subtipo de A',2,'Influenza B también tiene HA y NA, pero la denominación por subtipos H y N se utiliza para influenza A.','proteina','virus']
    ]],
   ['Cambios','Cambiá la evidencia genética','¿Qué proceso describe mejor el informe?',
    ['Reordenamiento de segmentos','Salto de influenza A','Deriva antigénica'],[
     ['Reinfección','Una persona vuelve a enfermar por el mismo linaje B. Cambios puntuales acumulados en HA reducen el reconocimiento inmunitario.','Cambio gradual en HA','Deriva en influenza B',2,'La deriva ocurre en A y B. La inmunidad previa puede proteger menos cuando cambian los antígenos reconocidos.','mutacion','anticuerpo'],
     ['Árboles distintos','Dos segmentos completos de un virus B pertenecen a un linaje histórico y los seis restantes al otro. Clasificá el hallazgo genético.','Segmentos de dos orígenes','Reordenamiento en B',0,'Los ocho segmentos de B permiten el reordenamiento entre variantes. Eso por sí solo no constituye el salto pandémico clásico de A.','arn','mutacion'],
     ['Comparación con A','La vigilancia registra las primeras infecciones humanas por un subtipo de A con una HA radicalmente distinta de las estacionales.','Cambio brusco de subtipo','Salto en influenza A',1,'El salto clásico corresponde a influenza A. La distinción depende del cambio antigénico mayor, además de la segmentación.','virus','alerta']
    ]],
   ['Clínica infantil','Cambiá el hallazgo en un niño con gripe B','¿Qué complicación explica mejor el cambio?',
    ['Neumonía','Miositis aguda','Otitis media'],[
     ['Al ceder la fiebre','Tras varios días de gripe, un chico se niega a caminar. Tiene dolor bilateral en las pantorrillas y creatina quinasa elevada.','Lesión muscular','Miositis aguda',1,'La miositis aguda infantil se asocia a influenza B. El dolor localizado y la elevación enzimática orientan a compromiso muscular.','musculo','inflamacion'],
     ['Segunda consulta','Tras una mejoría breve, reaparecen fiebre y tos. Hay taquipnea, menor saturación y una opacidad pulmonar nueva.','Compromiso pulmonar','Neumonía',0,'La gripe B también puede ser grave. El compromiso del parénquima orienta a neumonía, cuya causa viral o bacteriana requiere más datos.','pulmon','inflamacion'],
     ['Llanto nocturno','Después de la gripe, un niño vuelve a tener fiebre y llora al acostarse. Se observa un tímpano abombado con escasa movilidad.','Derrame e inflamación','Otitis media',2,'La afectación del oído medio puede complicar una infección respiratoria. El hallazgo local permite distinguirla de la mialgia general de la gripe.','oido','inflamacion']
    ]]
  ],
  oral:['Gripe estacional','Dos variantes B intercambian segmentos y una tercera acumula cambios en HA. ¿Cuál muestra deriva? ¿Alcanza el intercambio para hablar de salto pandémico?','La tercera muestra deriva si cambia el reconocimiento antigénico. La segmentación permite reordenamientos en B. El salto clásico implica un cambio antigénico mayor en A, mientras que B puede causar epidemias estacionales por deriva.','mutacion','anticuerpo']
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
     ['Mapa genómico','Un informe menciona una sola clase de espícula con actividad esterasa y un segmento menos que H3N2.','Siete segmentos y HEF','Influenza C',2,'En C, HEF reúne unión, actividad esterasa y fusión. A y B poseen ocho segmentos y espículas HA y NA separadas.','arn','proteina'],
     ['Informe histórico','En el archivo, dos variantes tienen tantas moléculas de ARN como H1N1, pero se denominan Victoria y Yamagata.','Dos linajes históricos','Influenza B',0,'El número de segmentos permite separar C de A y B. Los nombres de los linajes identifican el tipo B.','calendario','virus'],
     ['Boletín de invierno','Dos virus poseen HA y NA separadas. Solo uno se informa como H1N1. ¿Cuál admite esa nomenclatura?','Subtipo según HA y NA','Influenza A',1,'La clasificación por combinaciones H y N es característica del tipo A entre los tres virus comparados.','antigeno','virus']
    ]],
   ['HEF','Cambiá la función observada','¿Qué actividad de la misma glicoproteína interviene?',
    ['Unión al receptor','Fusión de membranas','Actividad esterasa'],[
     ['Primer contacto','La espícula reconoce ácido siálico 9-O-acetilado antes de que la célula incorpore la partícula. El azúcar aún está intacto.','Reconocimiento de azúcar','Unión por HEF',0,'La porción de HEF que reconoce el receptor favorece la adhesión inicial. Es la función comparable a la unión por HA en A y B.','receptor','celula'],
     ['Partícula liberada','Al salir del epitelio, el virión deja atrás receptores que perdieron su grupo O-acetilo. ¿Qué actividad de HEF explica el cambio?','Pérdida del acetilo','Esterasa de HEF',2,'La esterasa modifica el receptor y facilita la separación. En influenza C esta función se integra en HEF en lugar de una NA independiente.','proteina','salida'],
     ['Después de la unión','El receptor ya fue reconocido. ¿Qué función de HEF permite que las ribonucleoproteínas dejen el endosoma?','Continuidad de membranas','Fusión por HEF',1,'HEF también acerca y fusiona las membranas durante la entrada. La actividad esterasa actúa sobre el receptor.','envoltura','fusion']
    ]],
   ['Epidemiología','Cambiá la escala del evento','¿Qué tipo o tipos encajan con estos datos?',
    ['Influenza A y B','Influenza C','Solo influenza A'],[
     ['Hallazgo aislado','Se identifica un virus con HEF en un niño con catarro. ¿Cuál de los tipos comparados suele quedar fuera de la vacuna estacional?','Cuadro usualmente leve','Influenza C',1,'La infección por C suele ser leve. La intensidad del cuadro por sí sola no identifica el tipo de influenza.','nariz','virus'],
     ['Campaña anual','La vigilancia sigue virus definidos por subtipos H y N y otros por linajes. ¿Qué tipos explican las ondas estacionales de gripe?','Circulación estacional','Influenza A y B',0,'A y B explican las ondas estacionales de gripe. La detección de C en una persona no atribuye a ese tipo la epidemia.','calendario','virus'],
     ['Registro mundial','Hay circulación sostenida en varios continentes de un subtipo nuevo para la población. ¿Qué tipo tiene este antecedente pandémico?','Subtipo nuevo y contagio','Influenza A',2,'Entre los tipos comparados, solo A ha causado pandemias conocidas. La segmentación de C por sí sola no predice ese comportamiento.','alerta','virus']
    ]]
  ],
  oral:['Polaridad del ARN','Un informe describe siete segmentos de ARN negativo y una sola clase de espícula. Identificá el tipo entre A, B y C. ¿Qué hace esa espícula y por qué se necesita una polimerasa en el virión?','Es influenza C. HEF reúne unión, actividad esterasa y fusión. Sus siete ARN negativos no sirven como mensajeros. La polimerasa viral los transcribe en el núcleo y los ribosomas traducen los mensajeros en el citoplasma.','arn','nucleo']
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
   ['Bronquiolitis','Cambiá el cuadro del lactante','¿Qué alteración explica mejor el cuadro?',
    ['Congestión nasal','Obstrucción bronquiolar','Menor intercambio gaseoso alveolar'],[
     ['Primer episodio','Un bebé de tres meses pasó de rinorrea a tiraje, sibilancias y espiración prolongada. La radiografía muestra hiperinsuflación.','Tapones en vías finas','Obstrucción bronquiolar',1,'En una vía de pequeño calibre, un tapón ocupa gran parte de la luz. La dificultad para vaciar el pulmón explica sibilancias y atrapamiento de aire.','bebe','pulmon'],
     ['Primer día','El bebé interrumpe las tomas y mejora al despejar las narinas. Presenta rinorrea, sin tiraje ni sibilancias.','Inflamación de mucosa','Congestión nasal',0,'La lesión localizada en vías altas puede dar un cuadro de resfrío. Para hablar de bronquiolitis se requiere compromiso de vías pequeñas.','nariz','inflamacion'],
     ['Nuevo infiltrado','Un lactante con neumonía tiene unidades pulmonares ocupadas por exudado que siguen recibiendo sangre, pero casi nada de aire.','Alvéolos poco ventilados','Menor oxigenación',2,'Si el aire llega mal a zonas perfundidas, disminuye la oxigenación de la sangre. El mismo agente puede causar bronquiolitis o neumonía.','pulmon','sangre']
    ]],
   ['Proteínas','Cambiá el evento observado','¿Qué componente del VSR explica ese evento?',
    ['Proteína F','Complejo L y P','Proteína G'],[
     ['Hallazgo celular','Se ven varios núcleos intactos dentro de un mismo contorno celular tras perderse los límites entre células vecinas.','Fusión entre células','Sincitio por F',0,'F permite unir membranas. Si actúa entre una célula infectada y sus vecinas, se forma una célula multinucleada llamada sincitio.','celula','fusion'],
     ['Contacto inicial','En la ficha del VSR falta la glicoproteína de adhesión clásica. Cumple parte de la función de HN en parainfluenza, sin actividad neuraminidasa.','Reconocimiento celular','Adhesión por G',2,'G contribuye a la unión del VSR a la célula. F es la responsable de la fusión y el principal blanco de anticuerpos neutralizantes.','receptor','proteina'],
     ['Primer mensajero','La partícula ya ingresó. ¿Qué componente del virión permite pasar de un genoma que el ribosoma no puede leer a un ARNm?','Polimerasa y cofactor','Transcripción por L y P',1,'L aporta la actividad enzimática y P es su cofactor. El virión los lleva porque el ribosoma no puede traducir directamente el genoma negativo.','arn','replicacion']
    ]],
   ['Inmunidad','Cambiá quién recibe la protección','¿Qué mecanismo protege a la persona indicada?',
    ['Inmunidad activa por vacuna','Anticuerpo monoclonal administrado','IgG materna por la placenta'],[
     ['Recién nacido','Tras la vacunación de la gestante, se detectan anticuerpos anti-F en sangre de cordón. El bebé todavía no recibió ninguna intervención.','Transferencia placentaria','IgG materna en el bebé',2,'La gestante produce IgG que atraviesa la placenta. El recién nacido recibe protección temporal ante formas graves sin tener que fabricar primero esos anticuerpos.','placenta','bebe'],
     ['Gestante','Tras recibir el antígeno de VSR en el embarazo, una mujer desarrolla linfocitos B de memoria. Clasificá la protección de ella.','Respuesta adaptativa','Inmunidad activa',0,'La vacunación estimula al sistema inmunitario de la gestante. Una misma intervención produce inmunidad activa en ella y pasiva en el bebé.','vacuna','memoria'],
     ['Lactante','Sin vacunación materna, el bebé recibe nirsevimab. Ya cuenta con protección específica antes de generar una respuesta propia.','Neutralización directa','Protección pasiva',1,'El nirsevimab es un anticuerpo monoclonal dirigido contra la proteína F. Ofrece protección inmediata y temporal. El lactante no necesita producirlo a partir de un antígeno vacunal.','anticuerpo','barrera']
    ]]
  ],
  oral:['Protección del lactante','La madre se vacunó contra el VSR y el bebé tiene IgG al nacer. Clasificá la inmunidad de ambos. Si el bebé se infecta, ¿por qué puede tener sibilancias pese a esos anticuerpos?','La gestante adquiere inmunidad activa. El bebé recibe IgG por la placenta, una protección pasiva y temporal que reduce el riesgo de enfermedad grave sin impedir toda infección. El edema y el moco estrechan los bronquiolos del lactante y dificultan la espiración.','memoria','pulmon']
 },
 'parainfluenza-1':{
  subtitulo:'Paramyxoviridae · cuatro tipos y crup infantil',
  fuentes:[
   ['CDC · Cuatro tipos de parainfluenza','https://www.cdc.gov/parainfluenza/hcp/clinical-overview/index.html'],
   ['ICTV · Familia Paramyxoviridae','https://ictv.global/report/chapter/paramyxoviridae/paramyxoviridae'],
   ['Respiratory Viruses · Crup y proteínas virales','https://pmc.ncbi.nlm.nih.gov/articles/PMC7149556/']
  ],
  ejes:[
   ['Localización','Cambiá el cuadro respiratorio','¿Qué cuadro explica mejor estos signos?',
    ['Bronquiolitis','Rinitis','Crup'],[
     ['Guardia nocturna','Un chico de dos años presenta disfonía y tos perruna. Al inspirar se oye un ruido áspero más intenso en el cuello.','Estrechamiento laríngeo','Crup con estridor',2,'En el crup, la inflamación de la laringe y la tráquea dificulta el paso del aire. El estridor suele ser más evidente al inspirar.','garganta','aire'],
     ['Primer episodio','Un bebé de cuatro meses tiene tiraje y un silbido al espirar que se escucha en ambos campos pulmonares. Conserva la voz.','Menor flujo espiratorio','Bronquiolitis',0,'El compromiso bronquiolar puede acompañar a la parainfluenza, sobre todo por el tipo 3. Las sibilancias orientan a obstrucción de vías bajas.','bebe','pulmon'],
     ['Cuadro ambulatorio','El niño estornuda y respira por la boca. Tiene secreción acuosa, voz conservada, buena entrada de aire y ningún ruido agregado.','Inflamación nasal','Rinitis',1,'Muchos episodios de parainfluenza se limitan a un resfrío. El estridor se vincula con una localización más baja, en la región laríngea.','nariz','gotas']
    ]],
   ['Tipos','Cambiá la pista epidemiológica','¿Qué tipo o grupo de parainfluenza encaja mejor?',
    ['Tipo 3','Tipos 1 y 2','Tipo 4'],[
     ['Brote en el jardín','En varios chicos predomina la tos perruna con estridor inspiratorio. ¿Qué tipos se asocian clásicamente con este síndrome?','Predominio laríngeo','Tipos 1 y 2',1,'Los tipos 1 y 2 se asocian con frecuencia al crup. La clínica orienta al síndrome, pero no determina por sí sola el tipo.','garganta','virus'],
     ['Sala de lactantes','Predominan primeras sibilancias e infiltrados pulmonares en bebés. ¿Qué tipo tiene la asociación más fuerte con estos cuadros?','Compromiso de vía baja','Tipo 3',0,'El tipo 3 destaca por la afectación respiratoria inferior en la infancia. También puede producir enfermedad de vías altas.','bebe','pulmon'],
     ['Vigilancia','El informe separa dos subtipos, a y b, del mismo tipo de parainfluenza, que suele quedar fuera de los paneles más limitados.','Dos subtipos reconocidos','Tipo 4',2,'El tipo 4 incluye 4a y 4b. Puede causar cuadros leves o compromiso de vías bajas, de modo que la gravedad aislada no lo identifica.','analisis','virus']
    ]],
   ['Ciclo','Cambiá la función viral','¿Qué proteína o complejo de parainfluenza cumple esa función?',
    ['Hemaglutinina-neuraminidasa (HN)','Proteína F','Polimerasa L y cofactor P'],[
     ['Comparación con gripe','En influenza A, dos espículas distintas reconocen y cortan residuos de ácido siálico. ¿Qué proteína de parainfluenza reúne esas funciones?','Unión y corte','Proteína HN',0,'En parainfluenza esas funciones se reúnen en HN. En influenza A y B se distribuyen entre HA y NA.','receptor','proteina'],
     ['Genoma liberado','El ARN que llega al citoplasma tiene polaridad opuesta a la de los mensajeros. Identificá el componente que produce los primeros ARNm.','Transcripción citosólica','Complejo L y P',2,'La polimerasa del virión produce mensajeros en el citoplasma. Influenza, en cambio, transcribe sus segmentos en el núcleo.','arn','replicacion'],
     ['Tras la adhesión','El virus ya reconoció su receptor. La continuidad entre su envoltura y la membrana celular permite el ingreso de la nucleocápside.','Fusión de membranas','Proteína F',1,'La unión mediada por HN precede a la fusión. F acerca las membranas y permite la entrada del contenido viral.','envoltura','fusion']
    ]]
  ],
  oral:['Vía alta o baja','Un chico presenta tos perruna y estridor al inspirar. Otro tiene sibilancias al espirar. Localizá ambas lesiones, proponé los tipos de parainfluenza más asociados y justificá el límite del diagnóstico.','El edema subglótico estrecha la laringe y produce crup, típico de los tipos 1 y 2. La obstrucción de bronquiolos dificulta la espiración y sugiere bronquiolitis, asociada al tipo 3. Hay superposición clínica con otros virus y los síntomas no identifican el tipo.','garganta','pulmon']
 },
 'metapneumovirus-humano':{
  subtitulo:'Pneumoviridae · ARN negativo no segmentado',
  fuentes:[
   ['CDC · Metapneumovirus humano','https://www.cdc.gov/human-metapneumovirus/about/'],
   ['ICTV · Géneros y genomas de Pneumoviridae','https://ictv.global/report/chapter/pneumoviridae/pneumoviridae'],
   ['Respiratory Viruses · Síndromes respiratorios','https://pmc.ncbi.nlm.nih.gov/articles/PMC7149556/']
  ],
  ejes:[
   ['Comparación','Compará los informes genómicos','¿Qué podés inferir al comparar el metapneumovirus humano con el VSR?',
    ['Es compatible con ambos','Orienta al VSR','Orienta al metapneumovirus'],[
     ['Informe A','El informe enumera ocho genes en una sola molécula de ARN y destaca la ausencia de NS1 y NS2. Circulan VSR y metapneumovirus.','Genoma sin NS1 ni NS2','Metapneumovirus',2,'El metapneumovirus tiene ocho genes en una molécula de ARN. Ocho genes y ocho segmentos describen organizaciones distintas.','arn','virus'],
     ['Informe B','Un bebé con bronquiolitis tiene un virus envuelto con ARN negativo no segmentado y glicoproteínas F y G. No hay otros datos.','Estructura compartida','Ambos son posibles',0,'Ambos pertenecen actualmente a Pneumoviridae. La clasificación anterior los situaba dentro de Paramyxoviridae.','envoltura','virus'],
     ['Informe C','El esquema del genoma muestra dos genes previos al de la nucleoproteína. Codifican las proteínas no estructurales NS1 y NS2.','Presencia de NS1 y NS2','VSR',1,'El VSR humano pertenece al género Orthopneumovirus. Los genes NS1 y NS2 ayudan a distinguirlo del género Metapneumovirus.','arn','proteina']
    ]],
   ['Ciclo viral','Cambiá la etapa del ciclo','¿Qué función necesita el metapneumovirus en ese momento?',
    ['Fusión mediada por F','Traducción por ribosomas','Transcripción por la polimerasa viral'],[
     ['Primera lectura','El ARN del virión ya llegó al citoplasma. ¿Qué paso explica que la primera molécula que lee el ribosoma sea otra distinta?','ARN negativo como molde','Síntesis de mensajeros',2,'La polimerasa que acompaña al genoma transcribe ARN mensajero. Así el virus puede aprovechar después los ribosomas de la célula.','arn','replicacion'],
     ['Contacto celular','La partícula ya se adhirió al epitelio. ¿Qué paso permite que el contenido del virión alcance el citoplasma?','Unión de las membranas','Entrada por F',0,'La glicoproteína F media la fusión de la envoltura con la membrana celular. Es también un blanco importante de anticuerpos neutralizantes.','envoltura','fusion'],
     ['Proteína N','El transcripto que codifica la proteína N ya está disponible. ¿Qué proceso forma los enlaces entre sus aminoácidos?','Lectura del mensajero','Producción de proteína N',1,'El ribosoma celular traduce el mensajero. La proteína N se asocia al ARN genómico y participa en la nucleocápside.','celula','proteina']
    ]],
   ['Diagnóstico','Cambiá el dato disponible','¿Cuál es la interpretación más precisa?',
    ['Se detectó ARN de metapneumovirus','La clínica sola no distingue el virus','Se detectó un antígeno viral'],[
     ['Guardia pediátrica','Dos hermanos tienen sibilancias, tiraje y fiebre. Hay circulación simultánea de VSR y metapneumovirus, sin estudios individuales.','Síndromes superpuestos','Etiología incierta',1,'Ambos virus pueden causar bronquiolitis o neumonía. La edad, el cuadro y la circulación local orientan sin identificar al agente.','bebe','lupa'],
     ['Informe molecular','El panel respiratorio por RT-PCR resulta positivo para metapneumovirus y negativo para VSR. ¿Qué demuestra el primer resultado?','Detección molecular','ARN de metapneumovirus',0,'El panel identifica material genético del agente. La relación de ese hallazgo con el episodio se interpreta junto con la clínica.','pcr','arn'],
     ['Fluorescencia','Un anticuerpo fluorescente del laboratorio se une a material del metapneumovirus en células respiratorias. ¿Qué detecta en el paciente?','Reconocimiento específico','Antígeno viral',2,'La inmunofluorescencia directa detecta componentes virales. Los anticuerpos usados en la prueba son reactivos, no una respuesta del paciente.','anticuerpo','antigeno']
    ]]
  ],
  oral:['Diagnóstico diferencial','Dos lactantes tienen bronquiolitis. Uno da positivo para metapneumovirus por RT-PCR y el otro para VSR por inmunofluorescencia directa. ¿Qué detecta cada prueba y por qué la clínica no alcanza?','La RT-PCR detecta ARN de metapneumovirus. La inmunofluorescencia directa reconoce antígenos del VSR mediante anticuerpos del ensayo. Ambos pueden afectar los bronquiolos y dar sibilancias. La clínica localiza la lesión sin distinguir los agentes.','nariz','pulmon']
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
     ['Consulta escolar','Un escolar con asma tiene estornudos, rinorrea y odinofagia leve. Su flujo espiratorio máximo se mantiene en el valor habitual.','Inflamación de vía alta','Resfrío común',2,'El rinovirus es la causa más frecuente del resfrío. Los síntomas orientan al síndrome, pero varios agentes pueden producirlo.','nariz','gotas'],
     ['Cambio funcional','Después de una semana de catarro, un escolar con asma se despierta por tos y sibilancias. Cae su flujo espiratorio máximo.','Obstrucción bronquial','Exacerbación asmática',0,'La infección puede desencadenar inflamación y broncoconstricción en personas con asma. El efecto del rinovirus puede extenderse más allá de la nariz.','aire','pulmon'],
     ['Irritabilidad','Un niño con catarro vuelve a tener fiebre y se lleva la mano a la oreja. La otoscopia muestra abombamiento del tímpano.','Inflamación del oído','Otitis media',1,'La inflamación nasofaríngea puede dificultar la ventilación del oído medio. Los hallazgos locales orientan a una complicación del resfrío.','nariz','oido']
    ]],
   ['Ciclo','Cambiá el material disponible','¿Qué evento permite avanzar en el ciclo del rinovirus?',
    ['Traducción de una poliproteína','Corte por proteasas virales','Síntesis de nuevos ARN positivos'],[
     ['ARN entrante','El rinovirus carece de una polimerasa en el virión. ¿Cuál es el primer paso para producirla cuando libera el genoma?','ARN con función de ARNm','Traducción inicial',0,'El ARN del rinovirus se puede traducir directamente en una poliproteína. Esto lo diferencia de los virus respiratorios de ARN negativo.','arn','proteina'],
     ['Cadena única','La primera lectura del ARN produjo una sola cadena, pero el virión contiene varias proteínas distintas. ¿Qué proceso lo explica?','Procesamiento proteico','Proteínas individuales',1,'Las proteasas virales separan la poliproteína en componentes estructurales y funcionales, entre ellos la polimerasa.','proteina','capsula'],
     ['Hebra intermedia','En la célula aparece una hebra de polaridad opuesta al ARN del virión. ¿Qué proceso la utiliza como molde?','Copia del intermediario','Nuevos genomas de ARN',2,'El ARN negativo es un intermediario de replicación. La partícula del rinovirus contiene ARN positivo en una cápside icosaédrica sin envoltura.','replicacion','arn']
    ]],
   ['Receptores','Cambiá el grupo de rinovirus','¿Qué receptor celular se asocia con este grupo?',
    ['Familia del receptor de LDL','ICAM-1','CDHR3'],[
     ['Grupo mayor','Dos rinovirus pertenecen a especies diferentes, A y B, pero ambos se clasifican en el grupo mayor.','Interacción con cápside','Unión a ICAM-1',1,'Muchos rinovirus se fijan a ICAM-1 mediante proteínas de su cápside. Al carecer de envoltura no utilizan una espícula de fusión.','capsula','receptor'],
     ['Tercer grupo','El informe de una exacerbación asmática identifica rinovirus C. ¿Qué receptor lo diferencia de los grupos mayor y menor de A?','Reconocimiento celular','Unión a CDHR3',2,'La especie C utiliza CDHR3, un receptor distinto del que usa el grupo mayor de los rinovirus A y B.','pulmon','receptor'],
     ['Grupo menor','Dos rinovirus pertenecen a la especie A. Uno reconoce ICAM-1 y el otro es del grupo menor. ¿Qué receptor usa este último?','Adhesión del grupo menor','Receptores de LDL',0,'Algunos rinovirus A se unen a miembros de la familia de receptores de LDL. La especie A por sí sola no define un receptor único.','virus','receptor']
    ]]
  ],
  oral:['Reinfecciones','Una persona tuvo dos resfríos por rinovirus y un tercero sin estudio. ¿Cómo explicás la reinfección y qué dato del genoma lo distingue del VSR pese al cuadro similar?','Hay numerosos tipos antigénicos y la protección cruzada puede ser incompleta. El tercer episodio podría deberse a otro virus. El rinovirus tiene ARN positivo que funciona como mensajero. El ARN negativo del VSR requiere transcripción previa.','anticuerpo','virus']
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
     ['Pileta compartida','Tras un torneo de natación, varios chicos tienen fiebre, dolor al tragar y lagrimeo bilateral con hiperemia conjuntival.','Faringe y conjuntiva','Fiebre faringoconjuntival',1,'La combinación de faringitis y conjuntivitis febril es característica de adenovirus. La exposición acuática es una pista epidemiológica.','agua','ojo'],
     ['Guardia pediátrica','Un niño con infección por adenovirus consulta por disuria y orina rojiza. El sedimento muestra numerosos eritrocitos y el urocultivo es negativo.','Daño del urotelio','Cistitis hemorrágica',2,'Algunos adenovirus afectan la vejiga. La localización de la inflamación explica los síntomas urinarios y la sangre en la orina.','tejido','orina'],
     ['Brote familiar','Dos hermanos tienen vómitos y deposiciones acuosas. En uno se identifica un adenovirus del tipo 41, sin síntomas respiratorios.','Lesión del epitelio','Gastroenteritis',0,'Los tipos 40 y 41 se asocian especialmente a gastroenteritis infantil. El tropismo varía entre los tipos de adenovirus.','intestino','diarrea']
    ]],
   ['Cápside','Cambiá la función estructural','¿Qué parte del adenovirus interviene de forma directa?',
    ['Base de la pentona','Hexona','Fibra'],[
     ['Primer contacto','Un apunte atribuye a una misma pieza la unión a CAR y el contacto con integrinas. ¿Cuál reconoce CAR en los tipos que usan este receptor?','Reconocimiento inicial','Unión por la fibra',2,'En muchos adenovirus la punta de la fibra reconoce CAR. Otros tipos usan receptores diferentes. La cápside desnuda contacta directamente con la célula.','receptor','capsula'],
     ['Segundo contacto','Un adenovirus ya se unió a CAR. ¿Qué componente de la cápside interactúa después con integrinas y facilita la endocitosis?','Contacto con integrinas','Base de la pentona',0,'La base de la pentona puede unirse a integrinas y favorecer la endocitosis. Es un paso distinto del reconocimiento inicial por la fibra.','celula','receptor'],
     ['Distribución','En un dibujo faltan las caras planas del icosaedro. Los doce vértices y sus proyecciones están intactos. Identificá la proteína que falta.','Cubierta proteica','Hexonas',1,'Las hexonas forman la mayor parte de la cápside icosaédrica. En los doce vértices se ubican las bases de las pentonas y sus fibras.','proteina','capsula']
    ]],
   ['Infección','Cambiá la etapa de la infección','¿Qué proceso explica mejor la observación?',
    ['Persistencia y eliminación prolongada','Expresión temprana en el núcleo','Producción tardía de partículas'],[
     ['Etapa A','La célula expresa reguladores virales del ciclo celular. Todavía no se detecta síntesis abundante de proteínas de la cápside.','Transcripción temprana','Regulación de la célula',1,'Los genes tempranos modifican el entorno celular y preparan la replicación del ADN. El ensamblaje de las cápsides ocurre más adelante.','adn','nucleo'],
     ['Etapa B','Después de copiarse el ADN, aparecen hexonas y fibras en abundancia. Se reconocen cápsides completas dentro del núcleo.','Proteínas estructurales','Ensamblaje nuclear',2,'Tras la replicación del ADN se expresan proteínas tardías. El ensamblaje nuclear precede a la liberación por lisis en el ciclo productivo.','nucleo','salida'],
     ['Control posterior','Un chico sin síntomas vuelve a dar positivo varias semanas después de un cuadro ya resuelto. ¿Qué posibilidad limita atribuirlo a una reinfección?','Virus aún detectable','Eliminación prolongada',0,'El adenovirus puede persistir en tejido linfoide y eliminarse sin síntomas. Un resultado positivo aislado no demuestra que explique un nuevo cuadro.','reloj','latencia']
    ]]
  ],
  oral:['Virus desnudos','En un brote de fiebre, odinofagia y ojos rojos se propone rinovirus porque el agente carece de envoltura. ¿Qué otro virus sospechás? Compará cápside, genoma y sitio de replicación.','La fiebre faringoconjuntival orienta a adenovirus. Ambos tienen cápsides icosaédricas desnudas. El adenovirus posee fibras en los vértices y ADN lineal bicatenario de replicación nuclear. El rinovirus tiene ARN positivo de replicación citoplasmática.','capsula','adn']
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
   ['Estructura','Cambiá el componente estudiado','¿Qué componente del SARS-CoV-2 cumple esa función?',
    ['Proteína S','Proteína N','Proteínas M y E'],[
     ['Dos moléculas','Un apunte presenta ACE2 como componente viral. ¿Qué proteína del virión reconoce ese receptor celular y media la fusión?','Unión a ACE2','Entrada mediada por S',0,'S reconoce al receptor y media la fusión tras su activación. ACE2 y TMPRSS2 pertenecen al huésped y cumplen funciones diferentes.','receptor','fusion'],
     ['Membranas internas','El ARN ya se asoció con N. ¿Qué componentes organizan la envoltura y favorecen la brotación en la vía secretora?','Membranas internas','Ensamblaje con M y E',2,'M organiza el ensamblaje y E contribuye a la formación y salida de partículas. La envoltura se adquiere en membranas internas de la vía secretora.','celula','envoltura'],
     ['Interior del virión','El ARN genómico se organiza en complejos con una proteína interna, ausente de la superficie de la partícula.','Unión al ARN positivo','Nucleocápside con N',1,'N organiza el genoma en complejos de ARN y proteína. Es distinta de S, que está expuesta en la superficie del virión.','arn','proteina']
    ]],
   ['Patogenia','Cambiá el proceso predominante','¿Cuál es la consecuencia más directa de ese proceso?',
    ['Menor perfusión de tejidos','Control de la infección','Menor oxigenación de la sangre'],[
     ['Compromiso pulmonar','En una neumonía grave, la barrera alveolocapilar deja pasar líquido hacia alvéolos que siguen recibiendo sangre.','Edema alveolar','Hipoxemia',2,'La inflamación desregulada puede lesionar la barrera y llenar alvéolos de líquido. El intercambio gaseoso se deteriora y baja el oxígeno en sangre.','inflamacion','pulmon'],
     ['Respuesta temprana','El interferón limita la replicación y los linfocitos citotóxicos eliminan células infectadas sin que se acumule daño pulmonar extenso.','Menos células infectadas','Control viral',1,'Una defensa coordinada reduce la carga viral. La inflamación intensa y persistente puede, en cambio, amplificar el daño de los tejidos.','linfocito','barrera'],
     ['Hallazgo vascular','En riñón y otros órganos se observan microtrombos que ocluyen capilares, aun con oxígeno arterial conservado.','Obstrucción vascular','Perfusión reducida',0,'Los microtrombos limitan el flujo sanguíneo. Este mecanismo puede contribuir a lesión extrapulmonar junto con la inflamación y la hipoxemia.','vasos','trombo']
    ]],
   ['Diagnóstico','Cambiá el resultado disponible','¿Qué conclusión está mejor respaldada?',
    ['La infección todavía es posible','Se detectó ARN viral','Hay una respuesta inmunitaria previa'],[
     ['Día uno','Un conviviente con síntomas de inicio reciente obtiene un resultado negativo en una única prueba rápida de antígeno.','Sensibilidad limitada','Infección posible',0,'El antígeno detecta proteínas virales y suele tener menor sensibilidad que una prueba molecular. Un negativo aislado no excluye la infección.','test','lupa'],
     ['Control serológico','Una persona vacunada contra COVID-19 tiene IgG anti-S. No se dispone de pruebas virológicas del episodio actual.','Anticuerpos detectables','Respuesta inmunitaria',2,'La IgG contra S puede aparecer por vacunación o infección. Este dato por sí solo no confirma un episodio agudo ni distingue el origen de los anticuerpos.','igg','memoria'],
     ['Tras la recuperación','A tres semanas de un episodio confirmado, una persona ya asintomática vuelve a tener RT-PCR positiva. ¿Qué demuestra el resultado?','Detección molecular','ARN detectable',1,'La RT-PCR puede detectar ARN persistente. El resultado por sí solo no demuestra la presencia de virus viable ni permite establecer contagiosidad.','pcr','arn']
    ]]
  ],
  oral:['Proteínas estructurales','En un esquema de SARS-CoV-2, N aparece unida a ACE2 y S rodea al ARN. Corregí ambas ubicaciones y explicá qué aportan M y E a la nueva partícula.','S se proyecta desde la envoltura, reconoce ACE2 y media la fusión. N organiza el ARN en la nucleocápside. M organiza el ensamblaje en membranas internas y E contribuye a la brotación y salida de las partículas.','arn','replicacion']
 }
};
