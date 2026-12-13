// Los números de Study.Orimed corresponden a las páginas impresas de
// Parásitos intestinales, 2025. Las consignas son de práctica y no se puntúan.
const loffler=['Manual MSD · Síndrome de Löffler','https://www.msdmanuals.com/es/professional/trastornos-pulmonares/enfermedades-pulmonares-intersticiales/s%C3%ADndrome-de-l%C3%B6ffler'];
const uncinarias=['CDC · Uncinarias intestinales','https://www.cdc.gov/dpdx/hookworm/index.html'];
const anemia=['Revisión · Geohelmintos y anemia','https://pmc.ncbi.nlm.nih.gov/articles/pmid/35630469/'];
export const cursos={
 // Study.Orimed 1–3, 8–9. Banco de preguntas 10 y 12, consignas 10, 11 y 15.
 'ascaris-lumbricoides-adulto':{
  subtitulo:'Geohelminto · migración pulmonar y fase intestinal',
  fuentes:[
   ['CDC · Ascariasis','https://www.cdc.gov/dpdx/ascariasis/index.html'],
   ['Manual MSD · Ascariasis','https://www.msdmanuals.com/professional/infectious-diseases/nematodes-roundworms/ascariasis'],
   loffler
  ],
  ejes:[
   ['Transmisión','Cambiá el estado del huevo','¿Qué pasaría si alguien lo ingiriera?',
    ['Aún le falta madurar en el suelo','Puede iniciar la infección','Nunca dará una larva viable'],
    [
     ['Verdura con tierra','En una verdura cruda se reconoce un huevo de pared gruesa con una larva viable en su interior.','Ingestión del huevo','Eclosión en el delgado',1,'La forma infectante es el huevo embrionado. La larva sale en el intestino delgado, atraviesa la mucosa y alcanza la circulación portal.','verduras','larva'],
     ['Recién eliminado','El coproparasitario muestra un huevo fértil de Ascaris que salió del intestino hace minutos.','Falta el desarrollo','Todavía no infecta',0,'La hembra libera huevos aún inmaduros. El desarrollo de la larva en el ambiente explica por qué Ascaris es un geohelminto.','heces','suelo'],
     ['Sin fecundar','El informe describe un huevo alargado con gránulos desordenados. Se confirmó que faltó fecundación.','No hay embrión viable','Sin transmisión',2,'Un huevo infértil puede revelar una infección intestinal en quien lo eliminó. Aunque pase tiempo en el suelo, no origina una nueva infección.','huevoInfertil','barrera']
    ]],
   ['Recorrido','Seguí el trayecto larvario','¿Qué paso viene después?',
    ['Ascenso bronquial y deglución','Paso por el hígado','Maduración en el delgado'],
    [
     ['Alvéolos','Una larva ya cruzó la pared alveolar. El paciente tose y todavía no elimina huevos. ¿Cómo volverá al tubo digestivo?','Ascenso a la faringe','Deglución',0,'La larva asciende por el árbol respiratorio. Al tragarla, el hospedador la devuelve al tubo digestivo.','pulmon','garganta'],
     ['Vena porta','La larva acaba de atravesar la mucosa del delgado. ¿Cuál es el primer destino del drenaje venoso intestinal?','Drenaje portal','Llegada al hígado',1,'La sangre portal pasa primero por el hígado. La larva sigue por la circulación venosa hasta el corazón derecho y los pulmones.','vasos','higado'],
     ['Tras la deglución','Tras ceder la tos, una larva fue deglutida. ¿Qué paso permitirá detectar huevos semanas después?','Crecimiento intestinal','Adultos en el delgado',2,'En la luz del intestino delgado madura el adulto de boca trilabiada. La puesta de huevos comienza unos dos a tres meses después de la infección.','garganta','adulto']
    ]],
   ['Daño','Cambiá la localización','¿Qué mecanismo explica el cuadro?',
    ['Obstrucción por adultos agrupados','Migración de un adulto a la vía biliar','Inflamación pulmonar por larvas'],
    [
     ['Tos precoz','Una nena presenta tos, eosinofilia e infiltrados que cambian de lugar. El coproparasitario inicial es negativo.','Migración alveolar','Síndrome de Löffler',2,'El paso larvario puede causar neumonitis eosinofílica. En esta fase temprana todavía no hay hembras adultas que produzcan huevos de esa infección.','larva','pulmon'],
     ['Distensión y vómitos','Hay vómitos, distensión y falta de eliminación de gases. Se observan numerosos gusanos en la luz del delgado.','Ovillo de adultos','Obstrucción intestinal',0,'Muchos adultos pueden bloquear la luz del delgado. El tamaño y la cantidad de gusanos explican el efecto mecánico.','adulto','intestino'],
     ['Dolor e ictericia','Una persona con ascariasis presenta ictericia y cólico en el hipocondrio derecho. La ecografía muestra una estructura móvil en el colédoco.','Migración ectópica','Obstrucción biliar',1,'Incluso un solo adulto puede entrar en la vía biliar y dificultar el drenaje. El paso larvario normal por el hígado ocurre antes.','higado','alerta']
    ]]
  ],
  oral:['Dos momentos','Primero hay tos con eosinofilia y heces negativas. Tres meses después aparecen huevos de Ascaris. Reconstruí el recorrido y justificá ambos resultados pese a la alta fecundidad.','Tras ingerir un huevo embrionado, la larva pasa del delgado al hígado, corazón derecho y pulmón. Ahí puede causar Löffler antes de la puesta. Asciende por los bronquios, se deglute y madura en el delgado. Recién a los 2 a 3 meses la hembra puede eliminar unos 200.000 huevos diarios.','adulto','huevo']
 },
 // Study.Orimed 3–4, 8–9. Banco de preguntas 10 y 12, consignas 10 y 14.
 'trichuris-trichiura-adulto':{
  subtitulo:'Geohelminto · adulto en forma de látigo',
  fuentes:[
   ['CDC · Tricuriasis','https://www.cdc.gov/dpdx/trichuriasis/index.html'],
   ['Manual MSD · Tricuriasis','https://www.msdmanuals.com/professional/infectious-diseases/nematodes-roundworms/trichuriasis'],
   anemia
  ],
  ejes:[
   ['Morfología','Cambiá el hallazgo microscópico','¿Qué nematodo sugiere el huevo?',
    ['Enterobius vermicularis','Ascaris lumbricoides','Trichuris trichiura'],
    [
     ['Dos extremos','En un chico con tenesmo aparecen huevos con forma de barril y dos protrusiones claras opuestas.','Tapones bipolares','Trichuris trichiura',2,'Los dos tapones orientan a Trichuris. El huevo sale sin embrionar en las heces y adquiere capacidad infectante después de madurar en el suelo.','lupa','huevo'],
     ['Asimetría','La cinta perianal muestra un huevo translúcido. Al girarlo se distingue una cara convexa y otra aplanada.','Perfil planoconvexo','Enterobius vermicularis',0,'La asimetría y el sitio de la puesta orientan a Enterobius. La hembra deposita los huevos en los pliegues perianales.','cinta','huevoPlano'],
     ['Relieve externo','Tras un episodio de tos con eosinofilia se observan en heces huevos ovales de pared gruesa y superficie mamelonada.','Cubierta mamelonada','Ascaris lumbricoides',1,'Es el aspecto del huevo fértil corticado de Ascaris. Si pierde la cubierta externa se denomina decorticado.','muestra','huevoMamelonado']
    ]],
   ['Ciclo','Cambiá la etapa de Trichuris','¿Dónde sucede este paso?',
    ['En el intestino delgado','En el ciego y colon ascendente','En el suelo'],
    [
     ['Fijación del adulto','En un niño con colitis se observa un gusano cuyo extremo fino está inserto en la mucosa. ¿Dónde buscarías más adultos?','Anclaje del extremo fino','Ciego y colon ascendente',1,'El adulto se hilvana en la mucosa del intestino grueso. El contraste entre sus dos extremos le da forma de látigo.','adulto','intestino'],
     ['Huevo recién salido','El huevo fértil de Trichuris recién eliminado todavía no transmite la infección. ¿Dónde adquiere esa capacidad?','Maduración ambiental','Huevo embrionado',2,'El desarrollo fuera del hospedador explica la transmisión por tierra que contamina manos o alimentos. El ciclo es monoxeno.','heces','suelo'],
     ['Tras la ingestión','Un escolar ingiere huevos maduros. ¿Dónde se libera la larva antes de alcanzar el sitio de fijación del adulto?','Eclosión','Larva en el delgado',0,'La larva eclosiona en el delgado y después llega al grueso. El ciclo intestinal de Trichuris carece de fase pulmonar.','boca','larva']
    ]],
   ['Clínica','Cambiá la intensidad del daño','¿Qué consecuencia esperás?',
    ['Colitis disentérica','Infección subclínica','Prolapso rectal'],
    [
     ['Mucosa inflamada','El chico tiene tenesmo, sangre y moco en las heces. El examen muestra numerosos huevos con tapones polares.','Lesión de la mucosa','Disentería',0,'La fijación de numerosos adultos provoca traumatismo e inflamación. El sangrado persistente también puede contribuir a la anemia.','inflamacion','diarrea'],
     ['Carga baja','En un control aparecen escasos huevos con tapones polares. La curva de peso es normal y no hay molestias digestivas.','Daño limitado','Curso asintomático',1,'Una infección leve puede pasar inadvertida y seguir produciendo huevos. La intensidad del daño depende en parte de la carga de adultos.','lupa','huevo'],
     ['Pujo persistente','Tras semanas de pujo y diarrea, la familia nota que al defecar sobresale un anillo de mucosa por el ano.','Tenesmo y pujo','Prolapso rectal',2,'El pujo repetido asociado a la colitis intensa puede exteriorizar la pared rectal. Es una complicación clásica en niños con alta carga parasitaria.','intestino','alerta']
    ]]
  ],
  oral:['Dos geohelmintos','Un escolar elimina huevos con tapones bipolares y tuvo tos con eosinofilia. Compará Trichuris y Ascaris por entrada, trayecto y daño. ¿Alcanza un solo agente para explicar todo?','Ambos ingresan como huevos embrionados. Los tapones identifican Trichuris. El adulto se fija en el ciego y puede causar colitis. Su ciclo carece de paso pulmonar. Ascaris sí migra por pulmón y podría explicar la tos, pero el síndrome de Löffler no identifica la especie.','huevo','pulmon']
 },
 // Study.Orimed 4–6, 8–9. Banco de preguntas 10–12, consignas 10, 12 y 15.
 'ancylostoma-duodenale':{
  subtitulo:'Uncinaria · dos pares de dientes',
  fuentes:[uncinarias,anemia,loffler],
  ejes:[
   ['Identificación','Cambiá la estructura observada','Entre las dos uncinarias de la cursada, ¿qué podés identificar?',
    ['Ancylostoma duodenale','Necator americanus','Uncinaria sin precisar especie'],
    [
     ['Cápsula bucal','En heces había huevos de pared fina. Ahora se dispone de un adulto con dos pares de dientes en la cápsula bucal.','Fijación con dientes','Ancylostoma duodenale',0,'Estos dientes permiten que el adulto se fije y lesione la mucosa del intestino delgado. Necator se fija con placas cortantes.','lupa','adulto'],
     ['Coproparasitológico','Solo se observan huevos ovales con cubierta fina y blastómeros. La persona tiene anemia intensa y vive en una zona con ambas especies.','Morfología compartida','Huevo de uncinaria',2,'Los huevos de ambas especies se parecen al microscopio. Para diferenciarlas hace falta otro dato, como la morfología bucal del adulto.','heces','huevo'],
     ['Borde de la boca','El informe previo decía «uncinarias». En el adulto se reconocen láminas cortantes en lugar de dientes.','Fijación con placas','Necator americanus',1,'Las placas distinguen a Necator entre estas dos uncinarias. Las dos pueden provocar anemia por pérdida crónica de sangre.','boca','placas']
    ]],
   ['Vías','Cambiá el destino de la larva','¿Qué particularidad del ciclo explica el caso?',
    ['Ingestión de larvas infectantes','Penetración cutánea de L3','Hipobiosis larvaria'],
    [
     ['Pies descalzos','Tras caminar sin calzado aparece una lesión pruriginosa en el pie. Más tarde se agrega tos con eosinofilia.','Entrada de filariformes','Dermatitis local',1,'La larva filariforme L3 atraviesa la piel. Por la sangre llega al corazón derecho y luego al pulmón, donde puede producir síndrome de Löffler.','suelo','piel'],
     ['Aparición tardía','Sin nuevas exposiciones, la eliminación de huevos se inicia tarde. Se documentó una pausa del desarrollo larvario en músculo.','Pausa en el desarrollo','Prepatencia prolongada',2,'En A. duodenale la hipobiosis puede retrasar la maduración y la aparición de huevos en heces. No implica que el parásito se haya multiplicado en el músculo.','musculo','reloj'],
     ['Vía alternativa','Se investiga una vía oral de A. duodenale. ¿Qué forma se habría ingerido, a diferencia de lo que ocurre con Ascaris?','Ingestión de L3','Infección por vía oral',0,'A. duodenale también puede adquirirse al ingerir larvas filariformes. En Ascaris y Trichuris la vía oral implica huevos embrionados.','boca','larva']
    ]],
   ['Anemia','Cambiá el punto de la lesión','¿Qué explica directamente el cambio?',
    ['Acción antihemostática','Traumatismo por fijación','Pérdida crónica de hierro'],
    [
     ['Meses de infección','Luego de meses con sangre oculta en heces, el paciente presenta microcitosis y ferritina baja.','Sangrado mantenido','Anemia ferropénica',2,'La hematofagia y el sangrado intestinal repetido agotan el hierro si las pérdidas superan el aporte. Así disminuye la producción de hemoglobina.','sangre','globulo'],
     ['Primer contacto','Un adulto acaba de sujetarse a la mucosa. ¿Qué mecanismo explica la rotura inicial de vasos bajo la cápsula bucal?','Dientes sobre la mucosa','Lesión mecánica',1,'Los dientes de la cápsula bucal lesionan tejido y vasos al anclar al adulto. La sangre que obtiene le sirve de alimento.','adulto','vasos'],
     ['Cambio de sitio','Una lesión del yeyuno sigue sangrando cuando el adulto ya se encuentra adherido a otro sitio.','Coagulación inhibida','Sangrado persistente',0,'Las sustancias antihemostáticas del parásito dificultan el cierre de la lesión. La pérdida total puede superar la sangre que ingiere el adulto.','tejido','sangre']
    ]]
  ],
  oral:['Fijación y daño','Una persona con uncinarias pierde más sangre de la que ingieren los adultos. Explicá el fenómeno, el tipo de anemia y cómo diferenciarías las dos especies.','La fijación rompe vasos y el adulto ingiere sangre. Sus sustancias antihemostáticas prolongan el sangrado aun después de que se desprende. La pérdida sostenida de hierro causa anemia ferropénica. Los huevos se parecen. En el adulto, Ancylostoma tiene dientes y Necator, placas cortantes.','piel','sangre']
 },
 // Study.Orimed 4–6, 8–9. Banco de preguntas 10–12, consignas 10, 12 y 15.
 'necator-americanus':{
  subtitulo:'Uncinaria · placas cortantes y hematofagia',
  fuentes:[uncinarias,anemia,loffler],
  ejes:[
   ['Formas','Cambiá el momento del ciclo','¿Qué forma de Necator corresponde?',
    ['Larva rabditiforme','Huevo de uncinaria','Larva filariforme L3'],
    [
     ['Contacto con tierra','En la fase previa a la tos, apareció una lesión donde el pie tocó la tierra. ¿Qué forma pudo atravesar la piel sana?','Penetración cutánea','Larva filariforme L3',2,'La L3 es la forma infectante. En Necator la vía característica es la piel. El huevo que llega al suelo todavía debe eclosionar.','piel','larva'],
     ['Salida del huésped','Un paciente con Necator y ferropenia presenta adultos adheridos al yeyuno. ¿Qué forma aporta al suelo al defecar?','Puesta intestinal','Huevos en heces',1,'Los huevos de cubierta fina salen en las heces. El hallazgo microscópico permite reconocer uncinarias sin separar Necator de Ancylostoma.','intestino','huevo'],
     ['Tras la eclosión','En el ambiente se identifica una forma móvil que acaba de salir del huevo y aún se alimenta. Todavía no penetra la piel.','Desarrollo en el suelo','Larva rabditiforme',0,'La larva rabditiforme se alimenta en el ambiente. Más adelante se transforma en la filariforme infectante que puede atravesar la piel.','huevo','suelo']
    ]],
   ['Localización','Desplazá el foco del daño','¿Qué manifestación se relaciona mejor con esta etapa?',
    ['Anemia ferropénica','Neumonitis eosinofílica','Dermatitis pruriginosa'],
    [
     ['Intestino delgado','Hace meses que los adultos lesionan vasos del yeyuno. La ferritina y el volumen corpuscular medio empiezan a disminuir.','Hematofagia sostenida','Anemia ferropénica',0,'Las placas lesionan vasos y los adultos consumen sangre. Con el tiempo, el hierro perdido puede superar al que se absorbe.','adulto','sangre'],
     ['Piel del pie','Una persona nota picazón limitada al lugar por donde una larva acaba de cruzar la piel. Todavía no hay adultos.','Invasión local','Prurito en la entrada',2,'El paso de la L3 desencadena una reacción inflamatoria local. La pérdida intestinal de hierro aparece más tarde, durante la fase adulta.','larva','piel'],
     ['Alvéolos','Hay eosinofilia e infiltrados fugaces tras una exposición al suelo. Las larvas aún no llegaron por deglución al delgado.','Migración pulmonar','Síndrome de Löffler',1,'El paso por los pulmones puede producir tos, infiltrados transitorios y eosinofilia. Las larvas ascienden a la faringe y son deglutidas.','corazon','pulmon']
    ]],
   ['Prevención','Cambiá la medida preventiva','¿Qué eslabón se interrumpe de forma más directa?',
    ['Entrada de L3 por la piel','Contaminación del suelo con huevos','Ingestión de huevos de otros helmintos'],
    [
     ['Calzado protector','Una familia empieza a usar calzado cerrado para trabajar. Las excretas siguen llegando a la tierra.','Barrera física','Menor entrada cutánea',0,'El calzado reduce la exposición del pie a las larvas filariformes de Necator. El suelo puede seguir contaminado.','suelo','barrera'],
     ['Lavado de verduras','Una escuela mejora el lavado de verduras crudas, pero los chicos siguen caminando descalzos en el patio.','Menor ingesta de tierra','Menos huevos ingeridos',2,'Esta medida apunta especialmente a Ascaris y Trichuris. En Necator la larva infectante llega principalmente a través de la piel.','verduras','huevo'],
     ['Saneamiento','El saneamiento evita que las excretas alcancen el patio. Quedan larvas en el suelo y los chicos todavía no usan calzado.','Contención de excretas','Menor aporte de huevos',1,'Al evitar la llegada de nuevos huevos al suelo se reduce el origen de futuras larvas infectantes. El beneficio alcanza a toda la comunidad.','heces','suelo']
    ]]
  ],
  oral:['Dos barreras','En una comunidad hay Necator y Trichuris. Compará qué previenen el calzado, el lavado de verduras y el saneamiento. ¿Qué forma se elimina en ambos ciclos?','Ambos eliminan huevos en heces, por eso el saneamiento reduce la contaminación del suelo. El calzado dificulta la entrada cutánea de la L3 de Necator. Lavar las verduras reduce la ingestión de huevos embrionados de Trichuris. Cada medida corta un paso distinto.','huevo','lupa']
 },
 // Study.Orimed 6–9. Banco de preguntas 11–12, consignas 13 y 15.
 'strongyloides-stercoralis':{
  subtitulo:'Geohelminto · autoinfección y generación de vida libre',
  fuentes:[
   ['CDC · Estrongiloidiasis','https://www.cdc.gov/dpdx/strongyloidiasis/index.html'],
   ['CDC · Manifestaciones y diagnóstico','https://www.cdc.gov/strongyloides/hcp/clinical-overview/index.html'],
   loffler
  ],
  ejes:[
   ['Tres ciclos','Cambiá el destino de la larva rabditiforme','¿Qué vía del ciclo se cumple?',
    ['Desarrollo directo','Autoinfección','Desarrollo indirecto'],
    [
     ['En el huésped','Años después de dejar una zona endémica persiste la infección. Las larvas atraviesan de nuevo la mucosa del mismo huésped.','L3 en el intestino','Autoinfección interna',1,'Al formarse una filariforme dentro del huésped, el ciclo puede reiniciarse sin nueva exposición al suelo. También existe una vía por la piel perianal.','intestino','larva'],
     ['Con adultos libres','En el suelo aparecen machos y hembras de vida libre entre la salida de la larva en heces y la siguiente generación infectante.','Reproducción sexual','Ciclo indirecto',2,'La descendencia de los adultos de vida libre da lugar a larvas infectantes. Esta generación ambiental no equivale a un hospedador intermediario.','suelo','adulto'],
     ['Sin adultos libres','La larva eliminada en heces adquiere en el suelo capacidad de penetrar la piel sin una generación sexual intermedia.','Desarrollo larvario','Ciclo directo',0,'La larva rabditiforme pasa a filariforme y puede penetrar la piel. En ambas vías ambientales, directa e indirecta, la L3 es infectante.','suelo','piel']
    ]],
   ['Formas','Cambiá el sitio de observación','¿Qué forma esperarías encontrar?',
    ['Hembra partenogenética','Larva filariforme L3','Larva rabditiforme L1'],
    [
     ['Materia fecal','Un paciente con infección intestinal estable elimina pocas formas móviles. ¿Qué estadio buscarías en heces si los huevos ya eclosionaron en la mucosa?','Eclosión en la mucosa','Larva rabditiforme L1',2,'Los huevos suelen eclosionar antes de salir. La eliminación de larvas puede ser escasa e irregular, por eso un único coproparasitológico negativo no excluye la infección.','heces','larva'],
     ['Mucosa del delgado','En la mucosa del delgado se reconoce una forma que produce huevos en ausencia de machos parásitos.','Reproducción asexual','Hembra partenogenética',0,'Las hembras parásitas producen huevos por partenogénesis. Los machos pertenecen a la generación de vida libre.','intestino','adulto'],
     ['Piel expuesta','Un trabajador tiene una lesión pruriginosa en el pie tras pisar tierra. ¿Qué forma inició el ciclo antes del paso pulmonar?','Penetración de la piel','Larva filariforme L3',1,'La L3 es infectante. En el recorrido clásico migra a los pulmones, asciende a la faringe y llega al delgado tras ser deglutida.','piel','pulmon']
    ]],
   ['Gravedad','Cambiá la carga y la distribución','¿Qué cuadro describe mejor la situación?',
    ['Síndrome de hiperinfección','Infección diseminada','Infección crónica de baja carga'],
    [
     ['Tras corticoides','Tras recibir corticoides aumenta mucho la carga larvaria en intestino y pulmones. El compromiso se limita a esos órganos.','Autoinfección acelerada','Hiperinfección',0,'Los corticoides pueden favorecer una amplificación de la autoinfección. En la hiperinfección aumentan las larvas a lo largo de la ruta intestinal y pulmonar.','larva','pulmon'],
     ['Otros órganos','Un paciente con compromiso pulmonar y digestivo presenta además larvas en el sistema nervioso central.','Extensión a otros sitios','Diseminación',1,'La clave es hallar larvas fuera del territorio intestinal y pulmonar habitual. Una carga elevada por sí sola no demuestra diseminación.','vasos','cerebro'],
     ['Años sin exposición','Una persona dejó la zona endémica hace años. Mantiene molestias leves y rara vez se detectan larvas en heces.','Autoinfección sostenida','Persistencia crónica',2,'La autoinfección mantiene la parasitosis durante años. Puede haber dolor abdominal intermitente, eosinofilia leve o ningún síntoma.','reloj','intestino']
    ]]
  ],
  oral:['Persistencia y riesgo','Un paciente sin exposición reciente empeora tras recibir corticoides. Explicá cómo persistió Strongyloides y qué dato separa hiperinfección de diseminación. ¿Un copro negativo lo excluye?','La autoinfección permite que nuevas L3 penetren en el mismo huésped. Los corticoides pueden acelerar el ciclo. En la hiperinfección aumenta la carga en intestino y pulmón. Hallar larvas fuera de esa ruta indica diseminación. La eliminación intermitente puede dar un copro negativo.','heces','lupa']
 },
 // Study.Orimed 9–12. Banco de preguntas 8, consignas 6 y 7.
 'giardia-intestinalis-trofozoito':{
  subtitulo:'Protozoo flagelado · Giardia duodenalis o G. lamblia',
  fuentes:[
   ['CDC · Giardiasis','https://www.cdc.gov/dpdx/giardiasis/index.html'],
   ['CDC · Diagnóstico de Giardia','https://www.cdc.gov/giardia/hcp/diagnosis-testing/index.html'],
   ['Revisión · Barrera intestinal y malabsorción','https://pmc.ncbi.nlm.nih.gov/articles/PMC5362998/'],
   ['Revisión · Biología e inmunidad','https://pmc.ncbi.nlm.nih.gov/articles/PMC8404698/']
  ],
  ejes:[
   ['Ciclo','Cambiá la etapa del recorrido','¿Qué proceso ocurre en ese punto?',
    ['Enquistamiento','Adhesión y fisión binaria','Desenquistamiento'],
    [
     ['Agua contaminada','Después de ingerir agua contaminada, una forma de cuatro núcleos llega al intestino delgado. ¿Qué proceso da origen a dos formas móviles?','Apertura del quiste','Dos trofozoítos',2,'El quiste maduro tiene cuatro núcleos y es la forma infectante. Al desenquistarse en el delgado, cada quiste origina dos trofozoítos.','agua','protozoo'],
     ['Duodeno y yeyuno','En una persona con esteatorrea se ven formas piriformes con dos núcleos y disco ventral en el duodeno.','Fijación por el disco','División longitudinal',1,'El trofozoíto se adhiere a la superficie del epitelio con su disco ventral y se multiplica por fisión binaria longitudinal.','intestino','replicacion'],
     ['Tránsito al colon','Al avanzar hacia el colon aparecen formas resistentes que pueden transmitir la infección a otra persona al salir con las heces.','Formación de una pared','Quiste resistente',0,'El enquistamiento permite sobrevivir fuera del hospedador. Los quistes eliminados en heces pueden transmitir la infección por vía fecal-oral.','intestino','quiste']
    ]],
   ['Patogenia','Cambiá la función afectada','¿Qué consecuencia explica mejor este cambio?',
    ['Diarrea osmótica y gases','Esteatorrea','Menor reconocimiento por anticuerpos'],
    [
     ['Borde en cepillo','Hay distensión después de ingerir azúcares. La lesión del borde en cepillo redujo la actividad de las disacaridasas.','Ósmosis y fermentación','Diarrea y distensión',0,'Los azúcares retienen agua en la luz intestinal. Su fermentación genera gases, lo que ayuda a explicar la distensión sin necesidad de invasión del colon.','celula','diarrea'],
     ['Absorción de grasas','La superficie de absorción se redujo y aumentó la pérdida fecal de lípidos. ¿Qué manifestación se relaciona con ese cambio?','Grasas en la luz','Heces grasosas',1,'La reducción de la superficie de absorción favorece la pérdida de grasa por heces. La infección persistente puede asociarse a pérdida de peso.','intestino','heces'],
     ['Cambio de antígenos','La IgA reconoce bien a la población inicial. Ahora predominan trofozoítos que expresan otras proteínas de superficie.','Variación antigénica','Evasión inmunitaria',2,'La IgA secretora ayuda a controlar Giardia en la mucosa. Cambiar las proteínas de superficie puede reducir la eficacia de anticuerpos formados contra la variante previa.','proteina','anticuerpo']
    ]],
   ['Diagnóstico','Cambiá el dato del coproparasitológico','¿Qué interpretación priorizás?',
    ['Pueden verse trofozoítos móviles','Predominan los quistes','La infección sigue siendo posible'],
    [
     ['Heces formadas','El paciente se siente mejor y vuelve a tener deposiciones sólidas. ¿Qué forma esperarías encontrar con mayor frecuencia?','Forma de resistencia','Predominio de quistes',1,'En heces formadas suelen predominar los quistes. Los maduros son ovalados y tienen cuatro núcleos.','heces','quiste'],
     ['Diarrea reciente','En plena diarrea se estudia una deposición líquida reciente. ¿Qué hallazgo orienta a que el tránsito se aceleró?','Tránsito acelerado','Trofozoítos móviles',0,'En heces diarreicas frescas pueden verse trofozoítos con flagelos y dos núcleos. También pueden aparecer quistes.','diarrea','protozoo'],
     ['Un solo negativo','Hay diarrea sin sangre y pérdida de peso tras una excursión. La primera muestra de heces no mostró formas parasitarias.','Eliminación intermitente','Negativo no concluyente',2,'Giardia puede faltar en una muestra aislada. El examen seriado mejora la detección. También se pueden detectar antígenos o ADN en heces.','muestra','analisis']
    ]]
  ],
  oral:['Caso intestinal','Tras un viaje, una nena tiene distensión, diarrea sin sangre y heces grasosas. El primer copro da negativo. Relacioná la forma infectante, el mecanismo de daño y el estudio que pedirías.','El quiste ingerido libera trofozoítos que se adhieren al delgado. Al disminuir las disacaridasas quedan azúcares que retienen agua y fermentan. La mala absorción de grasas causa esteatorrea. Pediría un coproparasitario seriado por la eliminación intermitente o antígeno de Giardia en heces.','protozoo','agua']
 },
 // Study.Orimed 12–14. Banco de preguntas 5, consigna 1.
 'enterobius-vermicularis':{
  subtitulo:'Oxiuro · puesta nocturna y reinfección familiar',
  fuentes:[
   ['CDC · Enterobiasis','https://www.cdc.gov/dpdx/enterobiasis/index.html'],
   ['CDC · Diagnóstico de oxiuriasis','https://www.cdc.gov/pinworm/diagnosing/index.html']
  ],
  ejes:[
   ['Diagnóstico','Cambiá el dato disponible','¿Qué conclusión sacás ante prurito anal nocturno?',
    ['La morfología confirma oxiuriasis','Conviene buscar huevos con Graham','La forma sugiere Trichuris'],
    [
     ['Heces negativas','Un escolar se despierta por prurito anal y se muerde las uñas. Dos estudios de materia fecal resultan negativos.','Puesta perianal','Test de Graham',1,'La hembra deposita los huevos en la piel perianal. La cinta adhesiva o el escobillado perianal permiten buscarlos donde se concentran.','heces','cinta'],
     ['Huevo asimétrico','En un chico con sueño interrumpido, la muestra perianal revela un huevo transparente de perfil planoconvexo.','Huevo planoconvexo','Enterobius vermicularis',0,'El aspecto asimétrico y la localización perianal son característicos del oxiuro. El hallazgo permite confirmar la infección.','cinta','huevo'],
     ['Huevo en barril','El informe fecal describe huevos en forma de limón con una estructura clara en cada polo. ¿A qué atribuirías ese hallazgo?','Dos tapones polares','Trichuris trichiura',2,'Los tapones corresponden al huevo de Trichuris. Ese hallazgo por sí solo no aclara si también hay una oxiuriasis.','lupa','huevoBipolar']
    ]],
   ['Horario y lugar','Cambiá el momento del ciclo','¿Dónde ocurre el evento señalado?',
    ['En los pliegues perianales','En el intestino delgado','En el ciego y colon vecino'],
    [
     ['Durante la noche','La picazón interrumpe el sueño aunque los adultos viven en el colon. ¿Dónde buscarías el producto de la migración nocturna?','Oviposición nocturna','Pliegues perianales',0,'La salida de la hembra y la puesta sobre la piel producen prurito nocturno. El rascado facilita que los huevos lleguen a las manos.','reloj','piel'],
     ['Tras la ingestión','Un niño se lleva las uñas a la boca después de rascarse. ¿Dónde eclosionan los huevos maduros que ingirió?','Eclosión del huevo','Intestino delgado',1,'La eclosión ocurre en el intestino delgado. Después las larvas avanzan hacia el intestino grueso, donde completan su desarrollo.','boca','larva'],
     ['Antes de la puesta','Una hembra grávida todavía no inició la migración nocturna. ¿Dónde es habitual encontrarla junto con otros adultos?','Maduración en el colon','Región cecal',2,'Los adultos se establecen principalmente en el ciego. El lugar donde habitan difiere del sitio donde la hembra deposita los huevos.','adulto','intestino']
    ]],
   ['Reinfección','Cambiá el recorrido de los huevos','¿Qué vía explica el nuevo episodio?',
    ['Retroinfección','Transmisión por objetos compartidos','Autoinoculación ano-mano-boca'],
    [
     ['Rascado y uñas','Un chico se rasca de noche y después se muerde las uñas. Vuelve a ingerir huevos propios que ya son infectantes.','Transporte bajo las uñas','Autoinoculación oral',2,'Los huevos pueden volverse infectantes en pocas horas. El rascado y el hábito de morderse las uñas favorecen que el mismo niño vuelva a ingerirlos.','mano','manoBoca'],
     ['Ropa de cama','Dos hermanos no comparten comida, pero uno ingiere huevos que pasaron de las sábanas del otro a sus manos.','Transferencia por ropa','Transmisión indirecta',1,'Los huevos adheridos a telas y objetos facilitan el contagio entre convivientes. La higiene de manos ayuda a interrumpir el paso a la boca.','ropa','mano'],
     ['Sin deglución','Se plantea una reinfección sin paso por la boca. La larva eclosiona en la región perianal y regresa al intestino.','Ingreso retrógrado','Retroinfección',0,'La larva puede volver a ingresar por el ano sin pasar por la boca. Es una vía descrita cuya frecuencia se desconoce.','larva','intestino']
    ]]
  ],
  oral:['Horario y reinfección','Un Graham hecho después del baño dio negativo. Explicá cómo influye la puesta en el resultado y diferenciá la reinfección por rascado de la retroinfección.','La hembra migra desde el ciego y pone huevos en los pliegues perianales de noche. El lavado puede retirarlos. Conviene repetir la búsqueda al despertar, antes de la higiene. Por rascado, los huevos llegan de las uñas a la boca. En la retroinfección la larva regresa por el ano.','reloj','cinta']
 }
};
