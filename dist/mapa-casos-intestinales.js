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
     ['Verdura con tierra','En la superficie hay un huevo fértil con una larva ya desarrollada.','Ingestión del huevo','Eclosión en el delgado',1,'La forma infectante es el huevo embrionado. La larva sale en el intestino delgado, atraviesa la mucosa y alcanza la circulación portal.','verduras','larva'],
     ['Recién eliminado','El huevo fértil acaba de salir con las heces de una persona infectada.','Falta el desarrollo','Todavía no infecta',0,'La hembra libera huevos aún inmaduros. El desarrollo de la larva en el ambiente explica por qué Ascaris es un geohelminto.','heces','suelo'],
     ['Sin fecundar','El huevo es alargado, con contenido granular y sin fecundación.','No hay embrión viable','Sin transmisión',2,'Un huevo infértil puede revelar una infección intestinal en quien lo eliminó. Aunque pase tiempo en el suelo, no origina una nueva infección.','huevoInfertil','barrera']
    ]],
   ['Recorrido','Seguí el trayecto larvario','¿Qué paso viene después?',
    ['Ascenso bronquial y deglución','Paso por el hígado','Maduración en el delgado'],
    [
     ['Alvéolos','Tras pasar por el corazón derecho, la larva llegó al pulmón y atravesó la pared alveolar.','Ascenso a la faringe','Deglución',0,'La larva asciende por el árbol respiratorio. Al tragarla, el hospedador la devuelve al tubo digestivo.','pulmon','garganta'],
     ['Vena porta','La larva dejó la pared intestinal y entró en la circulación portal.','Drenaje portal','Llegada al hígado',1,'La sangre portal pasa primero por el hígado. La larva sigue por la circulación venosa hasta el corazón derecho y los pulmones.','vasos','higado'],
     ['Tras la deglución','La larva que venía del pulmón regresó al tubo digestivo.','Crecimiento intestinal','Adultos en el delgado',2,'En la luz del intestino delgado madura el adulto de boca trilabiada. La puesta de huevos comienza unos dos a tres meses después de la infección.','garganta','adulto']
    ]],
   ['Daño','Cambiá la localización','¿Qué mecanismo explica el cuadro?',
    ['Obstrucción por adultos agrupados','Migración de un adulto a la vía biliar','Inflamación pulmonar por larvas'],
    [
     ['Tos precoz','Hay tos, eosinofilia e infiltrados transitorios antes de que se detecten huevos en heces.','Migración alveolar','Síndrome de Löffler',2,'El paso larvario puede causar neumonitis eosinofílica. En esta fase temprana todavía no hay hembras adultas que produzcan huevos de esa infección.','larva','pulmon'],
     ['Distensión y vómitos','Un niño con alta carga parasitaria presenta cólicos y detención del tránsito intestinal.','Ovillo de adultos','Obstrucción intestinal',0,'Muchos adultos pueden bloquear la luz del delgado. El tamaño y la cantidad de gusanos explican el efecto mecánico.','adulto','intestino'],
     ['Dolor e ictericia','Una imagen muestra un gusano en un conducto que transporta bilis.','Migración ectópica','Obstrucción biliar',1,'Incluso un solo adulto puede entrar en la vía biliar y dificultar el drenaje. El paso larvario normal por el hígado ocurre antes.','higado','alerta']
    ]]
  ],
  oral:['Potencial biótico','¿Cómo vinculás la fecundidad de Ascaris con el diagnóstico y la prevención?','Una hembra puede eliminar unos 200.000 huevos diarios, detectables en heces durante la fase intestinal. Los fértiles maduran en el suelo. El saneamiento y el lavado de alimentos reducen la transmisión.','adulto','huevo']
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
     ['Dos extremos','El huevo parece un barril con un tapón en cada polo.','Tapones bipolares','Trichuris trichiura',2,'Los dos tapones orientan a Trichuris. El huevo sale sin embrionar en las heces y adquiere capacidad infectante después de madurar en el suelo.','lupa','huevo'],
     ['Asimetría','En una muestra perianal se ve un huevo transparente con una cara plana y otra convexa.','Perfil planoconvexo','Enterobius vermicularis',0,'La asimetría y el sitio de la puesta orientan a Enterobius. La hembra deposita los huevos en los pliegues perianales.','cinta','huevoPlano'],
     ['Relieve externo','Se observa un huevo ovalado, de pared gruesa y cubierta externa mamelonada.','Cubierta mamelonada','Ascaris lumbricoides',1,'Es el aspecto del huevo fértil corticado de Ascaris. Si pierde la cubierta externa se denomina decorticado.','muestra','huevoMamelonado']
    ]],
   ['Ciclo','Cambiá la etapa de Trichuris','¿Dónde sucede este paso?',
    ['En el intestino delgado','En el ciego y colon ascendente','En el suelo'],
    [
     ['Fijación del adulto','La parte anterior, fina y larga, se introduce en la mucosa. El extremo grueso queda libre.','Anclaje del extremo fino','Ciego y colon ascendente',1,'El adulto se hilvana en la mucosa del intestino grueso. El contraste entre sus dos extremos le da forma de látigo.','adulto','intestino'],
     ['Huevo recién salido','El huevo fértil salió con las heces. Para infectar a otra persona necesita desarrollar una larva.','Maduración ambiental','Huevo embrionado',2,'El desarrollo fuera del hospedador explica la transmisión por tierra que contamina manos o alimentos. El ciclo es monoxeno.','heces','suelo'],
     ['Tras la ingestión','Una persona traga el huevo embrionado. ¿En qué tramo queda libre la larva?','Eclosión','Larva en el delgado',0,'La larva eclosiona en el delgado y después llega al grueso. El ciclo intestinal de Trichuris carece de fase pulmonar.','boca','larva']
    ]],
   ['Clínica','Cambiá la intensidad del daño','¿Qué consecuencia esperás?',
    ['Colitis disentérica','Infección subclínica','Prolapso rectal'],
    [
     ['Mucosa inflamada','Muchos adultos lesionan el colon. Hay tenesmo y deposiciones con moco y sangre.','Lesión de la mucosa','Disentería',0,'La fijación de numerosos adultos provoca traumatismo e inflamación. El sangrado persistente también puede contribuir a la anemia.','inflamacion','diarrea'],
     ['Carga baja','En un control se detectan pocos huevos y el niño crece bien, sin molestias digestivas.','Daño limitado','Curso asintomático',1,'Una infección leve puede pasar inadvertida y seguir produciendo huevos. La intensidad del daño depende en parte de la carga de adultos.','lupa','huevo'],
     ['Pujo persistente','Un niño con tricuriasis intensa presenta salida de tejido por el ano al hacer fuerza.','Tenesmo y pujo','Prolapso rectal',2,'El pujo repetido asociado a la colitis intensa puede exteriorizar la pared rectal. Es una complicación clásica en niños con alta carga parasitaria.','intestino','alerta']
    ]]
  ],
  oral:['Dos geohelmintos','Ascaris y Trichuris entran por la boca. ¿Por qué una tos con eosinofilia orienta más al primero?','Ambos ingresan como huevos embrionados. Las larvas de Ascaris migran por los pulmones y pueden causar Löffler. Las de Trichuris siguen un trayecto intestinal hasta el ciego.','huevo','pulmon']
 },
 // Study.Orimed 4–6, 8–9. Banco de preguntas 10–12, consignas 10, 12 y 15.
 'ancylostoma-duodenale':{
  subtitulo:'Uncinaria · dos pares de dientes',
  fuentes:[uncinarias,anemia,loffler],
  ejes:[
   ['Identificación','Cambiá la estructura observada','Entre las dos uncinarias de la cursada, ¿qué podés identificar?',
    ['Ancylostoma duodenale','Necator americanus','Uncinaria sin precisar especie'],
    [
     ['Cápsula bucal','En la boca del adulto se reconocen dos pares de dientes.','Fijación con dientes','Ancylostoma duodenale',0,'Estos dientes permiten que el adulto se fije y lesione la mucosa del intestino delgado. Necator se fija con placas cortantes.','lupa','adulto'],
     ['Coproparasitológico','Solo se ven huevos ovalados con cubierta delgada y células en división.','Morfología compartida','Huevo de uncinaria',2,'Los huevos de ambas especies se parecen al microscopio. Para diferenciarlas hace falta otro dato, como la morfología bucal del adulto.','heces','huevo'],
     ['Borde de la boca','La cápsula bucal del adulto presenta placas cortantes en lugar de dientes.','Fijación con placas','Necator americanus',1,'Las placas distinguen a Necator entre estas dos uncinarias. Las dos pueden provocar anemia por pérdida crónica de sangre.','boca','placas']
    ]],
   ['Vías','Cambiá el destino de la larva','¿Qué particularidad del ciclo explica el caso?',
    ['Ingestión de larvas infectantes','Penetración cutánea de L3','Hipobiosis larvaria'],
    [
     ['Pies descalzos','Tras caminar sobre tierra contaminada aparece picazón justo donde el pie tocó el suelo.','Entrada de filariformes','Dermatitis local',1,'La larva filariforme L3 atraviesa la piel. Por la sangre llega al corazón derecho y luego al pulmón, donde puede producir síndrome de Löffler.','suelo','piel'],
     ['Aparición tardía','Algunas larvas permanecieron inactivas en músculo antes de retomar su desarrollo.','Pausa en el desarrollo','Prepatencia prolongada',2,'En A. duodenale la hipobiosis puede retrasar la maduración y la aparición de huevos en heces. No implica que el parásito se haya multiplicado en el músculo.','musculo','reloj'],
     ['Vía alternativa','Se plantea una infección por A. duodenale adquirida a través de la boca. ¿Qué forma pudo entrar?','Ingestión de L3','Infección por vía oral',0,'A. duodenale también puede adquirirse al ingerir larvas filariformes. En Ascaris y Trichuris la vía oral implica huevos embrionados.','boca','larva']
    ]],
   ['Anemia','Cambiá el punto de la lesión','¿Qué explica directamente el cambio?',
    ['Acción antihemostática','Traumatismo por fijación','Pérdida crónica de hierro'],
    [
     ['Meses de infección','Hay palidez, glóbulos rojos pequeños y reservas bajas de hierro en una infección intensa.','Sangrado mantenido','Anemia ferropénica',2,'La hematofagia y el sangrado intestinal repetido agotan el hierro si las pérdidas superan el aporte. Así disminuye la producción de hemoglobina.','sangre','globulo'],
     ['Primer contacto','El adulto se sujeta a la pared intestinal. Se rompen pequeños vasos bajo su boca.','Dientes sobre la mucosa','Lesión mecánica',1,'Los dientes de la cápsula bucal lesionan tejido y vasos al anclar al adulto. La sangre que obtiene le sirve de alimento.','adulto','vasos'],
     ['Cambio de sitio','El gusano se desprende y vuelve a fijarse más lejos. La zona anterior sigue sangrando.','Coagulación inhibida','Sangrado persistente',0,'Las sustancias antihemostáticas del parásito dificultan el cierre de la lesión. La pérdida total puede superar la sangre que ingiere el adulto.','tejido','sangre']
    ]]
  ],
  oral:['Entrada y salida','¿Qué entra por la piel, qué sale por las heces y a qué se llama acción expoliatriz?','Entra la larva filariforme L3 y salen huevos de uncinaria. Tras el paso pulmonar y la deglución, el adulto se fija en el delgado. Al alimentarse de sangre le sustrae recursos al huésped.','piel','sangre']
 },
 // Study.Orimed 4–6, 8–9. Banco de preguntas 10–12, consignas 10, 12 y 15.
 'necator-americanus':{
  subtitulo:'Uncinaria · placas cortantes y hematofagia',
  fuentes:[uncinarias,anemia,loffler],
  ejes:[
   ['Formas','Cambiá el momento del ciclo','¿Qué forma de Necator corresponde?',
    ['Larva rabditiforme','Huevo de uncinaria','Larva filariforme L3'],
    [
     ['Contacto con tierra','El parásito del suelo atraviesa la piel de un pie descalzo.','Penetración cutánea','Larva filariforme L3',2,'La L3 es la forma infectante. En Necator la vía característica es la piel. El huevo que llega al suelo todavía debe eclosionar.','piel','larva'],
     ['Salida del huésped','Una hembra madura vive en el delgado. ¿Qué forma se elimina habitualmente al defecar?','Puesta intestinal','Huevos en heces',1,'Los huevos de cubierta fina salen en las heces. El hallazgo microscópico permite reconocer uncinarias sin separar Necator de Ancylostoma.','intestino','huevo'],
     ['Tras la eclosión','Se libera la primera larva en el ambiente. Todavía puede alimentarse.','Desarrollo en el suelo','Larva rabditiforme',0,'La larva rabditiforme se alimenta en el ambiente. Más adelante se transforma en la filariforme infectante que puede atravesar la piel.','huevo','suelo']
    ]],
   ['Localización','Desplazá el foco del daño','¿Qué manifestación se relaciona mejor con esta etapa?',
    ['Anemia ferropénica','Neumonitis eosinofílica','Dermatitis pruriginosa'],
    [
     ['Intestino delgado','Numerosos adultos llevan meses adheridos a la mucosa por medio de placas cortantes.','Hematofagia sostenida','Anemia ferropénica',0,'Las placas lesionan vasos y los adultos consumen sangre. Con el tiempo, el hierro perdido puede superar al que se absorbe.','adulto','sangre'],
     ['Piel del pie','La larva acaba de atravesar la barrera cutánea en el sitio de contacto.','Invasión local','Prurito en la entrada',2,'El paso de la L3 desencadena una reacción inflamatoria local. La pérdida intestinal de hierro aparece más tarde, durante la fase adulta.','larva','piel'],
     ['Alvéolos','Las larvas llegan desde el corazón derecho y atraviesan la pared alveolar.','Migración pulmonar','Síndrome de Löffler',1,'El paso por los pulmones puede producir tos, infiltrados transitorios y eosinofilia. Las larvas ascienden a la faringe y son deglutidas.','corazon','pulmon']
    ]],
   ['Prevención','Cambiá la medida preventiva','¿Qué eslabón se interrumpe de forma más directa?',
    ['Entrada de L3 por la piel','Contaminación del suelo con huevos','Ingestión de huevos de otros helmintos'],
    [
     ['Calzado protector','Una persona evita que sus pies descalzos toquen tierra contaminada.','Barrera física','Menor entrada cutánea',0,'El calzado reduce la exposición del pie a las larvas filariformes de Necator. El suelo puede seguir contaminado.','suelo','barrera'],
     ['Lavado de verduras','Se retira la tierra de alimentos que se comerán crudos. ¿Qué vía de geohelmintiasis se reduce?','Menor ingesta de tierra','Menos huevos ingeridos',2,'Esta medida apunta especialmente a Ascaris y Trichuris. En Necator la larva infectante llega principalmente a través de la piel.','verduras','huevo'],
     ['Saneamiento','Las excretas humanas dejan de llegar al suelo en el que camina la comunidad.','Contención de excretas','Menor aporte de huevos',1,'Al evitar la llegada de nuevos huevos al suelo se reduce el origen de futuras larvas infectantes. El beneficio alcanza a toda la comunidad.','heces','suelo']
    ]]
  ],
  oral:['Dos uncinarias','Hay anemia y huevos de uncinaria en heces. ¿Alcanza para atribuir el caso a Necator americanus?','Ambas uncinarias pueden causar anemia y sus huevos son indistinguibles por microscopía habitual. En el adulto, las placas cortantes orientan a Necator y los dos pares de dientes a Ancylostoma duodenale.','huevo','lupa']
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
     ['En el huésped','La larva se vuelve infectante en el intestino y atraviesa la mucosa de la misma persona.','L3 en el intestino','Autoinfección interna',1,'Al formarse una filariforme dentro del huésped, el ciclo puede reiniciarse sin nueva exposición al suelo. También existe una vía por la piel perianal.','intestino','larva'],
     ['Con adultos libres','La larva eliminada origina una generación de machos y hembras en el ambiente.','Reproducción sexual','Ciclo indirecto',2,'La descendencia de los adultos de vida libre da lugar a larvas infectantes. Esta generación ambiental no equivale a un hospedador intermediario.','suelo','adulto'],
     ['Sin adultos libres','La larva que salió con las heces se transforma en L3 en el ambiente sin pasar por un adulto.','Desarrollo larvario','Ciclo directo',0,'La larva rabditiforme pasa a filariforme y puede penetrar la piel. En ambas vías ambientales, directa e indirecta, la L3 es infectante.','suelo','piel']
    ]],
   ['Formas','Cambiá el sitio de observación','¿Qué forma esperarías encontrar?',
    ['Hembra partenogenética','Larva filariforme L3','Larva rabditiforme L1'],
    [
     ['Materia fecal','Se estudia una infección intestinal no complicada. ¿Qué se busca habitualmente en las heces?','Eclosión en la mucosa','Larva rabditiforme L1',2,'Los huevos suelen eclosionar antes de salir. La eliminación de larvas puede ser escasa e irregular, por eso un único coproparasitológico negativo no excluye la infección.','heces','larva'],
     ['Mucosa del delgado','Se identifica la forma adulta parásita capaz de producir huevos sin fecundación.','Reproducción asexual','Hembra partenogenética',0,'Las hembras parásitas producen huevos por partenogénesis. Los machos pertenecen a la generación de vida libre.','intestino','adulto'],
     ['Piel expuesta','Una larva infectante de la tierra atraviesa la piel. ¿Qué estadio inició la infección?','Penetración de la piel','Larva filariforme L3',1,'La L3 es infectante. En el recorrido clásico migra a los pulmones, asciende a la faringe y llega al delgado tras ser deglutida.','piel','pulmon']
    ]],
   ['Gravedad','Cambiá la carga y la distribución','¿Qué cuadro describe mejor la situación?',
    ['Síndrome de hiperinfección','Infección diseminada','Infección crónica de baja carga'],
    [
     ['Tras corticoides','Aumenta mucho la carga de larvas, con compromiso grave limitado al intestino y al pulmón.','Autoinfección acelerada','Hiperinfección',0,'Los corticoides pueden favorecer una amplificación de la autoinfección. En la hiperinfección aumentan las larvas a lo largo de la ruta intestinal y pulmonar.','larva','pulmon'],
     ['Otros órganos','Además de la afección digestiva y respiratoria, se comprueba invasión larvaria del sistema nervioso.','Extensión a otros sitios','Diseminación',1,'La clave es hallar larvas fuera del territorio intestinal y pulmonar habitual. Una carga elevada por sí sola no demuestra diseminación.','vasos','cerebro'],
     ['Años sin exposición','Mucho después de dejar el área endémica persisten pocas larvas en heces y síntomas leves.','Autoinfección sostenida','Persistencia crónica',2,'La autoinfección mantiene la parasitosis durante años. Puede haber dolor abdominal intermitente, eosinofilia leve o ningún síntoma.','reloj','intestino']
    ]]
  ],
  oral:['Diagnóstico diferencial','¿Cómo distinguís Strongyloides de las uncinarias si ambas pueden entrar por la piel y causar Löffler?','En heces, Strongyloides suele eliminar larvas rabditiformes y las uncinarias, huevos. Si aparecen larvas rabditiformes, el canal bucal corto y el primordio genital prominente orientan a Strongyloides.','heces','lupa']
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
     ['Agua contaminada','Una persona ingiere quistes maduros. ¿Qué les sucede cuando llegan al intestino delgado?','Apertura del quiste','Dos trofozoítos',2,'El quiste maduro tiene cuatro núcleos y es la forma infectante. Al desenquistarse en el delgado, cada quiste origina dos trofozoítos.','agua','protozoo'],
     ['Duodeno y yeyuno','El parásito piriforme tiene dos núcleos, disco ventral y cuatro pares de flagelos.','Fijación por el disco','División longitudinal',1,'El trofozoíto se adhiere a la superficie del epitelio con su disco ventral y se multiplica por fisión binaria longitudinal.','intestino','replicacion'],
     ['Tránsito al colon','A medida que avanza el contenido intestinal, el parásito adquiere una pared resistente.','Formación de una pared','Quiste resistente',0,'El enquistamiento permite sobrevivir fuera del hospedador. Los quistes eliminados en heces pueden transmitir la infección por vía fecal-oral.','intestino','quiste']
    ]],
   ['Patogenia','Cambiá la función afectada','¿Qué consecuencia explica mejor este cambio?',
    ['Diarrea osmótica y gases','Esteatorrea','Menor reconocimiento por anticuerpos'],
    [
     ['Borde en cepillo','El daño epitelial reduce las disacaridasas y quedan azúcares sin digerir en la luz.','Ósmosis y fermentación','Diarrea y distensión',0,'Los azúcares retienen agua en la luz intestinal. Su fermentación genera gases, lo que ayuda a explicar la distensión sin necesidad de invasión del colon.','celula','diarrea'],
     ['Absorción de grasas','Las microvellosidades se acortan y disminuye la absorción de lípidos.','Grasas en la luz','Heces grasosas',1,'La reducción de la superficie de absorción favorece la pérdida de grasa por heces. La infección persistente puede asociarse a pérdida de peso.','intestino','heces'],
     ['Cambio de antígenos','El trofozoíto cambia las proteínas variables de superficie que expone a la IgA intestinal.','Variación antigénica','Evasión inmunitaria',2,'La IgA secretora ayuda a controlar Giardia en la mucosa. Cambiar las proteínas de superficie puede reducir la eficacia de anticuerpos formados contra la variante previa.','proteina','anticuerpo']
    ]],
   ['Diagnóstico','Cambiá el dato del coproparasitológico','¿Qué interpretación priorizás?',
    ['Pueden verse trofozoítos móviles','Predominan los quistes','La infección sigue siendo posible'],
    [
     ['Heces formadas','El tránsito permitió que el parásito completara la formación de su pared.','Forma de resistencia','Predominio de quistes',1,'En heces formadas suelen predominar los quistes. Los maduros son ovalados y tienen cuatro núcleos.','heces','quiste'],
     ['Diarrea reciente','La muestra es líquida y fresca. ¿Qué forma vegetativa podría reconocerse?','Tránsito acelerado','Trofozoítos móviles',0,'En heces diarreicas frescas pueden verse trofozoítos con flagelos y dos núcleos. También pueden aparecer quistes.','diarrea','protozoo'],
     ['Un solo negativo','Hay diarrea y distensión tras beber agua sin tratar. Una muestra no mostró parásitos.','Eliminación intermitente','Negativo no concluyente',2,'Giardia puede faltar en una muestra aislada. El examen seriado mejora la detección. También se pueden detectar antígenos o ADN en heces.','muestra','analisis']
    ]]
  ],
  oral:['Hospedadores','¿Cómo puede Giardia tener un ciclo monoxeno y a la vez ser zoonótica?','El ciclo se completa en un solo hospedador y no exige alternar especies. Algunos genotipos pueden infectar tanto a personas como a otros animales. El agua segura y la higiene de manos reducen la ingestión de quistes.','protozoo','agua']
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
     ['Heces negativas','Un escolar se despierta por picazón anal. El examen de materia fecal no mostró huevos.','Puesta perianal','Test de Graham',1,'La hembra deposita los huevos en la piel perianal. La cinta adhesiva o el escobillado perianal permiten buscarlos donde se concentran.','heces','cinta'],
     ['Huevo asimétrico','En la cinta perianal se ve un huevo transparente con una cara plana y otra convexa.','Huevo planoconvexo','Enterobius vermicularis',0,'El aspecto asimétrico y la localización perianal son característicos del oxiuro. El hallazgo permite confirmar la infección.','cinta','huevo'],
     ['Huevo en barril','Al revisar las heces se descubre un huevo con un tapón en cada extremo. ¿Qué indica ese huevo?','Dos tapones polares','Trichuris trichiura',2,'Los tapones corresponden al huevo de Trichuris. Ese hallazgo por sí solo no aclara si también hay una oxiuriasis.','lupa','huevoBipolar']
    ]],
   ['Horario y lugar','Cambiá el momento del ciclo','¿Dónde ocurre el evento señalado?',
    ['En los pliegues perianales','En el intestino delgado','En el ciego y colon vecino'],
    [
     ['Durante la noche','La hembra grávida migra para depositar huevos. ¿Dónde se origina el prurito típico?','Oviposición nocturna','Pliegues perianales',0,'La salida de la hembra y la puesta sobre la piel producen prurito nocturno. El rascado facilita que los huevos lleguen a las manos.','reloj','piel'],
     ['Tras la ingestión','El niño ingiere huevos maduros. ¿Dónde salen las larvas de la cubierta?','Eclosión del huevo','Intestino delgado',1,'La eclosión ocurre en el intestino delgado. Después las larvas avanzan hacia el intestino grueso, donde completan su desarrollo.','boca','larva'],
     ['Antes de la puesta','¿Dónde viven habitualmente los adultos antes de que la hembra inicie la migración nocturna?','Maduración en el colon','Región cecal',2,'Los adultos se establecen principalmente en el ciego. El lugar donde habitan difiere del sitio donde la hembra deposita los huevos.','adulto','intestino']
    ]],
   ['Reinfección','Cambiá el recorrido de los huevos','¿Qué vía explica el nuevo episodio?',
    ['Retroinfección','Transmisión por objetos compartidos','Autoinoculación ano-mano-boca'],
    [
     ['Rascado y uñas','Tras rascarse la zona perianal, el niño se lleva los dedos a la boca e ingiere huevos maduros propios.','Transporte bajo las uñas','Autoinoculación oral',2,'Los huevos pueden volverse infectantes en pocas horas. El rascado y el hábito de morderse las uñas favorecen que el mismo niño vuelva a ingerirlos.','mano','manoBoca'],
     ['Ropa de cama','Un conviviente lleva a su boca huevos que pasaron de la ropa de cama a sus manos.','Transferencia por ropa','Transmisión indirecta',1,'Los huevos adheridos a telas y objetos facilitan el contagio entre convivientes. La higiene de manos ayuda a interrumpir el paso a la boca.','ropa','mano'],
     ['Sin deglución','Una larva eclosiona en la región perianal y retorna a través del ano al intestino.','Ingreso retrógrado','Retroinfección',0,'La larva puede volver a ingresar por el ano sin pasar por la boca. Es una vía descrita cuya frecuencia se desconoce.','larva','intestino']
    ]]
  ],
  oral:['Razoná el horario','¿Por qué el test de Graham tiene más sentido al despertar y antes de la higiene o la defecación?','La puesta ocurre de noche sobre los pliegues perianales. Al despertar pueden permanecer allí huevos adheridos que el lavado o la defecación retirarían. Una sola búsqueda negativa puede pasar por alto la infección.','reloj','cinta']
 }
};
