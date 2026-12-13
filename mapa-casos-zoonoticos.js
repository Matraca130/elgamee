// Banco de Microbiología, consignas 8–9, 25–29, 62–69 y 99.
// Las opciones se mantienen al cambiar la condición de cada eje.
export const cursos={
 'taenia-solium-adulto':{
  subtitulo:'Cestodo · teniasis y cisticercosis',
  fuentes:[
   ['CDC · Teniasis y morfología','https://www.cdc.gov/dpdx/taeniasis/index.html'],
   ['CDC · Cisticercosis y diagnóstico','https://www.cdc.gov/dpdx/cysticercosis/index.html']
  ],
  ejes:[
   ['Transmisión','Cambiá la exposición','¿Qué papel cumple el hospedador y qué estadio alberga?',
    ['Definitivo con adulto intestinal','Intermediario accidental con larvas','Intermediario habitual con larvas'],
    [
     ['Carne porcina','Meses después de comer cerdo poco cocido, una persona elimina proglótides. ¿Qué hospedador es y qué estadio se desarrolló?','Fijación del escólex','Teniasis intestinal',0,'El cisticerco de la carne libera el escólex, que se fija al intestino delgado y origina el adulto. El humano se vuelve hospedador definitivo y puede eliminar huevos.','cerdo','intestino'],
     ['Conviviente','Una persona que no come cerdo vive con un portador de T. solium. Tiene cisticercos musculares. ¿Qué papel cumple?','Migra la oncosfera','Cisticercosis humana',1,'El portador del adulto elimina huevos. Si una persona los ingiere, se liberan oncosferas que atraviesan el intestino. En este intermediario accidental se forman cisticercos.','agua','cerebro'],
     ['Criadero','En una granja sin saneamiento se observan vesículas con un escólex en la musculatura de un cerdo. ¿Qué papel cumple el cerdo?','Diseminación por sangre','Cisticercos musculares',2,'El cerdo alberga la fase larvaria habitual. Sus músculos con cisticercos viables pueden transmitir la teniasis a otra persona.','huevo','cerdo']
    ]
   ],
   ['Diagnóstico','Cambiá el problema clínico','¿Qué evidencia responde mejor a la pregunta?',
    ['Huevos de Taenia en heces','Morfología del escólex o la proglótide','TC y resonancia cerebral'],
    [
     ['Convulsiones','Un conviviente presenta convulsiones con coproparasitológico negativo. ¿Qué estudio permite valorar lesiones por larvas en el encéfalo?','Lesiones en tejidos','Neuroimágenes',2,'Las imágenes localizan los cisticercos y muestran su estadio. El inmunoblot en suero puede apoyar el diagnóstico. Las heces negativas no lo excluyen.','cerebro','lupa'],
     ['Especie en duda','Un informe dice «T. solium» solo por las estrías radiales del huevo. ¿Qué evidencia morfológica permitiría distinguirla de T. saginata?','Rasgos del adulto','Identificación de especie',1,'Los huevos de ambas especies son indistinguibles. Los ganchos del escólex y las ramas uterinas de la proglótide grávida ayudan a diferenciarlas.','adulto','lupa'],
     ['Infección intestinal','Se eliminaron segmentos pero no pudieron estudiarse. ¿Qué hallazgo en heces apoyaría teniasis sin definir especie?','El adulto libera huevos','Evidencia de teniasis',0,'En el contexto de teniasis, los huevos en materia fecal apoyan la presencia del adulto. Por sí solos no identifican la especie.','heces','huevo']
    ]
   ],
   ['Morfología','Cambiá la estructura','¿A qué estadio corresponde el hallazgo?',
    ['Cisticerco tisular','Huevo con oncosfera','Adulto de T. solium'],
    [
     ['Extremo anterior','El material recuperado tiene proglótides y un extremo anterior con cuatro ventosas y dos hileras de ganchos. ¿Qué estadio y especie reconocés?','Escólex armado','Adulto de T. solium',2,'El rostelo armado y las ventosas fijan el adulto al intestino. El escólex de T. saginata carece de ganchos.','lupa','adulto'],
     ['Vesícula muscular','Se encuentra una lesión muscular con líquido y un solo escólex invaginado. A diferencia de una hidátide fértil, carece de cápsulas prolígeras.','Desarrollo larvario','Cisticerco',0,'El cisticerco aloja un escólex invaginado. En el ciclo habitual, esta forma se encuentra en la musculatura porcina.','musculo','quiste'],
     ['Cubierta estriada','El informe describe seis ganchos dentro de una cubierta con estrías radiales. Un compañero lo interpreta como escólex armado.','Embrión hexacanto','Huevo de ténido',1,'El embrión de seis ganchos es la oncosfera. Los ganchos larvarios son distintos de la doble corona del escólex adulto.','lupa','huevo']
    ]
   ]
  ],
  oral:['Portador y riesgo','Dos convivientes presentan, respectivamente, proglótides en heces y crisis convulsivas con quistes cerebrales. El segundo nunca comió cerdo. Compará vía, papel del humano y estudio indicado.','Ingerir cisticercos porcinos origina teniasis en el humano definitivo. En heces se buscan huevos o proglótides. Ingerir huevos de T. solium puede causar neurocisticercosis en el intermediario accidental. Se evalúa con TC y resonancia, aunque las heces sean negativas.','manoBoca','cerebro']
 },
 'trichinella-spiralis':{
  subtitulo:'Nematodo tisular · ciclo autoheteroxeno',
  fuentes:[
   ['CDC · Ciclo y diagnóstico','https://www.cdc.gov/dpdx/trichinellosis/index.html'],
   ['Argentina · Triquinosis','https://www.argentina.gob.ar/node/31237'],
   ['Argentina · Guía de triquinosis','https://www.argentina.gob.ar/sites/default/files/2018/09/guia_rapida_de_triquinosis_2025.pdf']
  ],
  ejes:[
   ['Ciclo','Cambiá el sitio de observación','¿Qué estadio explica ese tramo del ciclo?',
    ['Larva recién nacida en migración','Larva muscular enquistada','Adulto intestinal'],
    [
     ['Carne de jabalí','Varios comensales enferman tras compartir embutido de jabalí. ¿Qué forma estaba presente en el alimento antes de la digestión?','Cápsula en el miocito','Larva infectante',1,'La forma infectante de T. spiralis es la larva muscular enquistada. La digestión la libera y así comienza la fase intestinal.','carne','larva'],
     ['Mucosa intestinal','En la fase digestiva ya se completaron las cuatro mudas. ¿Qué estadio inicia la reproducción en el mismo hospedador que luego tendrá mialgias?','Maduración sexual','Adulto intestinal',2,'Los adultos se aparean en la mucosa intestinal. Las hembras liberan larvas vivas que luego se diseminan por el organismo.','intestino','adulto'],
     ['Linfa y sangre','Entre los cólicos del comienzo y el aumento de creatina quinasa, ¿qué estadio conecta las fases entérica y muscular?','Diseminación sistémica','Larva migrante',0,'La larva recién nacida viaja por linfa y sangre. Al entrar en una fibra muscular esquelética la transforma en célula nodriza.','sangre','musculo']
    ]
   ],
   ['Clínica','Cambiá la manifestación','¿Qué proceso explica mejor el cuadro?',
    ['Invasión muscular por larvas','Daño de la mucosa intestinal','Compromiso inflamatorio cardíaco'],
    [
     ['Brote familiar','Tras compartir chacinados hubo diarrea y luego fiebre, edema palpebral, mialgias y eosinofilia. ¿Qué explica las mialgias?','Migración a los tejidos','Fase sistémica',0,'El conjunto orienta a triquinelosis. La migración larvaria desencadena inflamación y la invasión muscular explica las mialgias.','chacinados','musculo'],
     ['Síntomas iniciales','Tras la comida compartida predominan náuseas, diarrea y cólicos. La creatina quinasa es normal y todavía no hay edema ni mialgias.','Invasión de la mucosa','Fase digestiva',1,'La maduración del parásito en el intestino delgado puede causar síntomas digestivos antes de que las larvas alcancen los músculos.','diarrea','intestino'],
     ['Complicación','En un caso grave aparecen palpitaciones, un nuevo trastorno del ritmo y aumento de troponina. ¿Qué complicación sospechás?','Inflamación miocárdica','Miocarditis',2,'La miocarditis es una complicación de la fase sistémica. La localización habitual de las larvas enquistadas es el músculo esquelético.','inflamacion','corazon']
    ]
   ],
   ['Diagnóstico','Cambiá el dato de laboratorio','¿Qué conclusión permite ese dato?',
    ['Apoya daño muscular','Posible ventana serológica','Evidencia de infección reciente'],
    [
     ['Primeros síntomas','En un brote por chacinados hay edema palpebral y eosinofilia con IgG específica negativa al inicio. ¿Cómo interpretás ese negativo?','Anticuerpos aún escasos','Posible falso negativo',1,'Al principio la IgG puede ser indetectable. La comparación con una muestra posterior permite reconocer una seroconversión.','reloj','anticuerpo'],
     ['Cambio de IgG','Una segunda muestra, semanas después de la primera no reactiva, muestra IgG específica confirmada. Se mantiene el nexo con el brote.','Seroconversión','Infección reciente',2,'La seroconversión de IgG apoya una infección reciente. Una única IgG positiva, en cambio, podría corresponder a una exposición anterior.','igg','calendario'],
     ['Enzimas elevadas','En ausencia de estudios específicos, la creatina quinasa se quintuplica al comenzar las mialgias. ¿Qué demuestra ese dato por sí solo?','Lesión de las fibras','Daño muscular',0,'El aumento de creatina quinasa indica lesión muscular. Para atribuirla a Trichinella importan la exposición, la clínica y la evidencia específica.','analisis','musculo']
    ]
   ]
  ],
  oral:['Un doble papel','Tras compartir chacinados hay diarrea, luego mialgias y edema palpebral. Explicá el doble papel del hospedador y cómo interpretarías una IgG inicial negativa.','El mismo mamífero es definitivo para los adultos intestinales e intermediario para las larvas musculares. La migración explica el paso a la fase sistémica. La IgG puede ser indetectable al inicio. Una muestra posterior permite demostrar seroconversión.','intestino','musculo']
 },
 'toxoplasma-gondii-taquizoito':{
  subtitulo:'Protozoo apicomplejo · felinos como hospedadores definitivos',
  fuentes:[
   ['CDC · Ciclo y formas de Toxoplasma','https://www.cdc.gov/dpdx/toxoplasmosis/index.html'],
   ['ARUP Consult · Serología y avidez','https://arupconsult.com/content/toxoplasma-gondii'],
   ['Argentina · Infecciones perinatales','https://www.argentina.gob.ar/sites/default/files/bancos/2018-10/0000000316cnt-g10-guia-infecciones-perinatales.pdf']
  ],
  ejes:[
   ['Formas','Cambiá la vía de adquisición','¿Qué forma transmite la infección?',
    ['Taquizoíto','Quiste con bradizoítos','Ooquiste esporulado'],
    [
     ['Suelo y verduras','En un brote, varias personas vegetarianas solo compartieron verduras crudas de una huerta frecuentada por gatos. ¿Qué forma adquirieron del ambiente?','Maduración ambiental','Ooquiste esporulado',2,'En el intestino del felino ocurre la reproducción sexual. Los ooquistes salen sin esporular y adquieren infectividad en el ambiente.','gato','suelo'],
     ['Carne poco cocida','Dos comensales sin contacto con felinos comparten carne poco cocida. ¿Qué forma del parásito persiste en el tejido que consumieron?','Persistencia tisular','Quiste con bradizoítos',1,'Los bradizoítos persisten dentro de quistes en tejidos como el músculo y el cerebro de hospedadores intermediarios.','carne','quiste'],
     ['Paso al feto','Hay seroconversión materna y luego se detecta ADN parasitario en líquido amniótico. ¿Qué forma puede pasar de la madre al feto?','Diseminación aguda','Taquizoíto',0,'El taquizoíto invade células y se disemina durante la fase aguda. Si atraviesa la placenta puede producir toxoplasmosis congénita.','placenta','bebe']
    ]
   ],
   ['Embarazo','Cambiá la serología materna','¿Qué interpretación está mejor sustentada?',
    ['Probable infección previa al embarazo','Infección materna reciente documentada','No distingue infección previa de gestacional'],
    [
     ['Semana 9','En la semana 9, una gestante sin serología previa tiene IgG e IgM reactivas. La avidez de IgG es alta. ¿Qué sugiere el conjunto?','IgG de alta avidez','Infección previa probable',0,'La alta avidez al inicio del embarazo orienta a infección anterior a la gestación. La IgM puede persistir durante meses.','igg','calendario'],
     ['Semana 10','En la semana 10 se detectan IgM e IgG reactivas, con avidez baja. No hay estudios anteriores. ¿Qué podés afirmar sobre el momento del contagio?','Avidez baja persistente','Fecha incierta',2,'Una avidez baja puede persistir. Para fechar la infección hacen falta otros datos, como resultados previos y pruebas de referencia.','igm','reloj'],
     ['Controles sucesivos','En la semana 8 la IgG es negativa. En la 16 se confirma IgG positiva. La ecografía fetal es normal. ¿Qué quedó documentado en la madre?','Seroconversión de IgG','Infección reciente',1,'La seroconversión documenta infección materna reciente. No demuestra transmisión fetal y una ecografía normal tampoco permite excluirla.','embarazo','igg']
    ]
   ],
   ['Clínica','Cambiá el estado del huésped','¿Qué presentación encaja mejor?',
    ['Encefalitis por reactivación','Infección congénita','Primoinfección ganglionar'],
    [
     ['VIH avanzado','Una persona con VIH, CD4 muy bajos e IgG positiva de años previos consulta por convulsiones y déficit focal. La IgM es negativa.','Reactivación de quistes','Encefalitis',0,'Al caer la respuesta celular, los bradizoítos pueden volver a producir taquizoítos. La IgM suele ser negativa en la reactivación, que puede causar convulsiones o déficit focal.','linfocito','cerebro'],
     ['Defensas conservadas','Una persona inmunocompetente con astenia y adenopatías cervicales presenta seroconversión de IgG. Se descartó una mononucleosis por VEB.','Respuesta linfática','Adenopatías cervicales',2,'La primoinfección suele pasar inadvertida. Cuando da síntomas en personas inmunocompetentes, es típica la afectación ganglionar cervical.','ganglio','inflamacion'],
     ['Recién nacido','La madre no tuvo síntomas. El lactante presenta coriorretinitis, hidrocefalia y calcificaciones intracraneales difusas.','Daño durante la gestación','Toxoplasmosis congénita',1,'Es la tríada clásica de la toxoplasmosis congénita. Muchos bebés infectados nacen sin signos evidentes y pueden presentar lesiones oculares más tarde.','bebe','ojo']
    ]
   ]
  ],
  oral:['Madre, feto y bebé','Semana 9, IgG e IgM reactivas. Compará avidez alta y baja. Si después se sospecha infección fetal, ¿qué aporta la PCR y qué límite tiene la IgG neonatal?','La avidez alta temprana orienta a infección previa al embarazo pese a la IgM. La baja puede persistir y no fecha el contagio. La PCR en líquido amniótico busca ADN parasitario. La IgG neonatal puede ser materna y requiere seguimiento.','placenta','pcr']
 },
 'dengue-1':{
  subtitulo:'Flaviviridae · ARN positivo con envoltura · DENV-1 a DENV-4',
  fuentes:[
   ['Argentina · Algoritmo diagnóstico','https://www.argentina.gob.ar/sites/default/files/2019/10/algoritmos-dengue-laboratorio-11-2024.pdf'],
   ['CDC · Fases y gravedad','https://www.cdc.gov/yellow-book/hcp/travel-associated-infections-diseases/Dengue.html'],
   ['Nature Reviews Immunology · Receptores Fc y ADE','https://www.nature.com/articles/s41577-020-00410-0'],
   ['Argentina · Vacuna tetravalente','https://www.argentina.gob.ar/sites/default/files/09-2024-lt-vacuna-tetravalente-de-dengue.pdf']
  ],
  ejes:[
   ['Diagnóstico','Cambiá el día de fiebre','¿Qué prioriza el esquema de la cursada?',
    ['IgM por ELISA','RT-PCR o NS1 por ELISA','Una prueba directa más IgM'],
    [
     ['Día 2','A las 48 horas de fiebre hay cefalea y dolor retroocular. La IgM es negativa. ¿Qué estudio priorizás ahora según el esquema de la cursada?','Viremia temprana','ARN viral o NS1',1,'La RT-PCR detecta ARN y el ELISA de NS1 busca una proteína viral no estructural. La IgM todavía puede ser negativa en este momento.','fiebre','antigeno'],
     ['Día 5','Una persona consulta por primera vez al quinto día de fiebre y mialgias. ¿Qué estrategia cubre mejor este momento según la cursada?','Ventanas superpuestas','Directo más IgM',2,'Entre los días 4 y 6, el apunte combina RT-PCR o NS1 con IgM para cubrir la transición entre viremia y respuesta de anticuerpos.','calendario','igm'],
     ['Día 7','El paciente recién consulta en el séptimo día del cuadro. No hay muestra de la fase inicial. ¿Qué marcador prioriza la cursada en este momento?','Respuesta humoral','IgM específica',0,'El apunte prioriza IgM desde el día 7. Una IgM aislada sugiere infección reciente, pero puede reaccionar con otros flavivirus. Las ventanas se superponen.','reloj','igm']
    ]
   ],
   ['Gravedad','Cambiá el hallazgo clínico','¿Cómo clasificarías este caso de dengue?',
    ['Sin signos de alarma','Con signos de alarma','Dengue grave'],
    [
     ['Cede la fiebre','Cede la fiebre y aparecen dolor abdominal intenso y vómitos persistentes. Perfusión normal, sin sangrado ni compromiso grave de órganos.','Posible fase crítica','Signos de alarma',1,'La caída de la fiebre puede coincidir con el inicio de la fase crítica. El dolor sostenido y los vómitos persistentes anuncian riesgo de deterioro.','fiebre','alerta'],
     ['Dolor retroocular','Hay fiebre, cefalea, mialgias y dolor ocular. Las plaquetas están bajas, el hematocrito se mantiene estable y no hay sangrado ni otros síntomas.','Manifestaciones febriles','Sin signos de alarma',0,'La plaquetopenia aislada no es un signo de alarma. El descenso rápido de plaquetas con hematocrito en ascenso sí orienta a fuga de plasma.','ojo','fiebre'],
     ['Mala perfusión','Al caer la fiebre sube el hematocrito. El paciente presenta extremidades frías, pulso débil e hipotensión, sin hemorragia evidente.','Pérdida intravascular','Choque por fuga de plasma',2,'Al salir plasma de los vasos aumenta el hematocrito y cae el volumen circulante. El choque por extravasación cumple un criterio de dengue grave.','vasos','corazon']
    ]
   ],
   ['Inmunidad','Cambiá el antecedente','¿Qué mecanismo explica mejor la respuesta?',
    ['Neutralización específica','Inmunización activa por vacuna','Potenciación por anticuerpos'],
    [
     ['Otro serotipo','Ante otro serotipo, los anticuerpos previos reconocen al virus, pero no bloquean bien su ingreso. ¿Qué puede aumentar la gravedad?','Entrada por receptores Fc','Potenciación o ADE',2,'Los complejos pueden facilitar la entrada en células con receptores Fc. Esto aumenta el riesgo de gravedad. Una primoinfección también puede ser grave.','anticuerpo','receptor'],
     ['Mismo serotipo','Tras una infección por DENV-1 la protección frente a otros serotipos es transitoria. ¿Qué explica la protección duradera contra DENV-1?','Bloqueo de la entrada','Protección homóloga',0,'La protección frente al serotipo que causó la infección suele ser duradera. La protección cruzada frente a los otros serotipos tiende a ser transitoria.','memoria','barrera'],
     ['Qdenga','Sin infección natural previa, una persona recibe TAK-003 y desarrolla memoria propia. ¿Qué proceso generó esa memoria?','Virus vivos atenuados','Respuesta tetravalente',1,'Qdenga es una vacuna tetravalente de virus vivos atenuados. Estimula la respuesta del propio sistema inmunitario y genera memoria frente al dengue.','vacuna','memoria']
    ]
   ]
  ],
  oral:['Días 2 y 7','Día 2, NS1 positiva e IgM negativa. Día 7, IgM reactiva. Explicá la secuencia, distinguí NS1 de las proteínas del virión y señalá un límite de la IgM aislada.','NS1 es una proteína no estructural liberada en la fase aguda. El virión maduro contiene C, M y E. La IgM puede faltar al inicio y aparecer días después. Aislada, puede reaccionar con otros flavivirus y por sí sola no identifica el serotipo.','virus','antigeno']
 },
 'fiebre-amarilla':{
  subtitulo:'Flaviviridae · ARN positivo con envoltura · compromiso hepático',
  fuentes:[
   ['OMS · Fiebre amarilla','https://www.who.int/es/news-room/fact-sheets/detail/yellow-fever'],
   ['CDC · Ciclos y diagnóstico','https://www.cdc.gov/yellow-book/hcp/travel-associated-infections-diseases/yellow-fever.html'],
   ['Argentina · Inmunización','https://www.argentina.gob.ar/salud/fiebreamarilla/vacuna'],
   ['ICTV · Orthoflavivirus','https://ictv.global/report/chapter/flaviviridae/flaviviridae/orthoflavivirus']
  ],
  ejes:[
   ['Evolución','Cambiá el momento clínico','¿En qué fase ubicarías al paciente?',
    ['Remisión','Intoxicación','Fase febril inicial'],
    [
     ['Recaída','Tras un día de aparente recuperación vuelve la fiebre alta, con ictericia, oliguria y sangrado digestivo.','Daño hepático y renal','Fase de intoxicación',1,'La reaparición de fiebre con ictericia orienta a la fase tóxica. El daño hepático favorece el sangrado y la oliguria sugiere compromiso renal.','fiebre','higado'],
     ['Primeros síntomas','Tras un viaje a una zona selvática aparece fiebre brusca con cefalea, lumbalgia y náuseas. Nunca hubo mejoría previa ni ictericia.','Viremia inicial','Síndrome febril',2,'El comienzo se parece al de otras infecciones febriles. La exposición y la vacunación previa ayudan a interpretar el cuadro.','picadura','fiebre'],
     ['Mejoría breve','Al cuarto día se resuelven la fiebre y las mialgias. Aún no hay datos de daño orgánico. ¿En qué período está, aunque todavía pueda agravarse?','Disminuyen los síntomas','Remisión',0,'La mayoría mejora después del período febril. Una fracción presenta una nueva fase con fiebre alta y disfunción de órganos.','reloj','calendario']
    ]
   ],
   ['Transmisión','Cambiá el escenario','¿Qué explica la circulación del virus?',
    ['Ciclo selvático americano','Ciclo urbano','Sin transmisión directa por el mono'],
    [
     ['Viaje a Misiones','Un viajero enfermó tras una excursión por el monte en Misiones. Se notifican primates muertos en la zona y no hay casos en su barrio.','Haemagogus o Sabethes','Exposición selvática',0,'En América, estos mosquitos mantienen el virus entre primates y pueden infectar a personas que ingresan a la selva.','mosquito','picadura'],
     ['Casos locales','En un brote hipotético, tras el regreso de un viajero virémico hay casos vinculados a Aedes aegypti en vecinos sin viajes.','Humano y Aedes aegypti','Transmisión urbana',1,'En el ciclo urbano el mosquito conecta a personas susceptibles con la cadena de transmisión. Los primates silvestres no son indispensables para ese circuito.','sangre','mosquito'],
     ['Alerta en primates','Una familia se alarma por haber estado cerca de monos enfermos. ¿Cómo interpretás esa cercanía por sí sola, sin mediar un vector?','Falta la picadura','Señal epidemiológica',2,'La enfermedad de los monos alerta sobre circulación local. La transmisión habitual a las personas depende de la picadura de un mosquito infectado.','alerta','vector']
    ]
   ],
   ['Diagnóstico','Cambiá la evidencia disponible','¿Qué estudio responde a la duda principal?',
    ['Búsqueda inicial de IgM','RT-PCR para ARN viral','Neutralización comparativa'],
    [
     ['Fiebre reciente','Durante las primeras 48 horas de fiebre tras un viaje selvático se busca demostrar infección activa, sin depender de la respuesta del huésped.','Virus en sangre','Detección de ARN',1,'La RT-PCR detecta ARN durante la viremia. Cuando aparece ictericia, la cantidad de ARN circulante puede haber caído y un negativo tardío no excluye el cuadro.','sangre','pcr'],
     ['Etapa tardía','Hay ictericia de varios días y una RT-PCR tardía negativa. ¿Qué marcador buscás para iniciar el estudio serológico?','Respuesta humoral','Serología por IgM',0,'En la fase posterior se buscan anticuerpos. El antecedente de vacunación y la exposición a otros flavivirus importan al interpretar una IgM positiva.','calendario','igm'],
     ['Resultado cruzado','En una persona con antecedente de dengue hay IgM reactiva frente a más de un flavivirus. ¿Qué prueba puede ayudar a precisar la especificidad?','Comparación funcional','Neutralización',2,'La neutralización comparativa puede aclarar reacciones cruzadas. La historia de vacunas e infecciones previas puede complicar la atribución.','anticuerpo','analisis']
    ]
   ]
  ],
  oral:['Prevención','Una localidad controla Aedes aegypti y registra monos muertos en un bosque cercano. Diferenciá los dos ciclos y justificá por qué persiste el riesgo para visitantes susceptibles.','En la ciudad, Aedes aegypti puede transmitir el virus entre personas. En la selva americana, Haemagogus y Sabethes mantienen el ciclo entre primates. Las picaduras allí siguen siendo un riesgo. La vacuna y la prevención de picaduras complementan el control urbano.','mosquito','vacuna']
 },
 'zika':{
  subtitulo:'Flaviviridae · ARN positivo con envoltura · riesgo congénito',
  fuentes:[
   ['OMS · Virus de Zika','https://www.who.int/es/news-room/fact-sheets/detail/zika-virus'],
   ['CDC · Diagnóstico y reacciones cruzadas','https://www.cdc.gov/zika/hcp/diagnosis-testing/index.html'],
   ['OMS · Chikunguña','https://www.who.int/es/news-room/fact-sheets/detail/chikungunya'],
   ['OMS · Fiebre amarilla','https://www.who.int/es/news-room/fact-sheets/detail/yellow-fever']
  ],
  ejes:[
   ['Diferencial','Cambiá el síntoma dominante','¿Cuál es la primera hipótesis entre estas tres?',
    ['Fiebre amarilla','Chikunguña','Zika'],
    [
     ['Ojos rojos','Tras un viaje aparecen exantema pruriginoso, febrícula y conjuntivitis bilateral sin secreción purulenta. Las artralgias son leves.','Exantema y conjuntivitis','Sospecha de Zika',2,'Los ojos rojos sin secreción purulenta y el exantema orientan a Zika. La clínica se superpone con otras arbovirosis y requiere confirmación.','ojo','erupcion'],
     ['Artralgias','Dos meses después de una fiebre alta de comienzo brusco, el dolor simétrico de muñecas y tobillos todavía impide trabajar.','Inflamación articular','Sospecha de chikunguña',1,'La intensidad y persistencia del dolor articular orientan a chikunguña, un alfavirus. Zika también puede dar artralgias, habitualmente más leves.','fiebre','articulacion'],
     ['Ictericia','Un viajero regresa de una zona selvática. Después de una mejoría breve reaparece la fiebre con ictericia, oliguria y sangrado.','Compromiso hepatorrenal','Posible fiebre amarilla',0,'El retorno de la fiebre con daño hepático y renal hace pensar en la fase tóxica de fiebre amarilla. Es importante reconstruir la exposición.','higado','rinon']
    ]
   ],
   ['Transmisión','Cambiá la exposición','¿Qué vía es más probable en este caso?',
    ['Transplacentaria','Vectorial','Sexual'],
    [
     ['Desarrollo fetal','Una gestante asintomática tuvo infección confirmada. Se demuestra infección fetal antes del nacimiento. ¿Cómo se infectó el feto?','Paso por la placenta','Infección congénita',0,'La transmisión al feto puede ocurrir aun con síntomas maternos leves o ausentes. El síndrome congénito puede incluir microcefalia y alteraciones oculares.','placenta','bebe'],
     ['Pareja viajera','Una persona sin viajes ni exposición local a Aedes enferma después de tener relaciones sin preservativo con una pareja que regresó infectada.','Exposición sexual','Transmisión sexual',2,'Zika puede transmitirse por vía sexual. La historia de viajes de la pareja ayuda a reconocer una exposición aun en lugares sin circulación vectorial.','condon','virus'],
     ['Brote barrial','Se registran casos simultáneos en vecinos sin vínculos íntimos ni viajes. Hay circulación local del virus y abundancia de Aedes.','Picadura de Aedes','Transmisión vectorial',1,'La vía más frecuente es la picadura de mosquitos infectados del género Aedes, en especial A. aegypti. Este vector también transmite dengue.','mosquito','picadura']
    ]
   ],
   ['Diagnóstico','Cambiá el resultado','¿Cómo interpretás la evidencia de laboratorio?',
    ['Infección reciente posible pese al negativo','Evidencia directa de infección','Especificidad serológica incierta'],
    [
     ['IgM reactiva','Una persona que tuvo dengue presenta exantema e IgM reactiva para Zika. No hay resultados moleculares. ¿Qué limita la atribución a Zika?','Anticuerpos cruzados','Identidad viral incierta',2,'Una IgM aislada puede reaccionar con otros flavivirus y persistir durante meses. Las pruebas de neutralización a veces ayudan a distinguirlos.','igm','anticuerpo'],
     ['ARN detectado','Una persona con antecedentes de dengue presenta un nuevo exantema. Se confirma una RT-PCR específica positiva para Zika. ¿Qué tipo de evidencia aporta?','Detección del genoma','Evidencia directa',1,'La RT-PCR identifica material genético del virus. El hallazgo confirmado permite distinguir una infección por Zika de una reacción serológica cruzada.','pcr','arn'],
     ['ARN indetectable','La consulta ocurre cuando el exantema ya cedió. La RT-PCR en suero resulta negativa. ¿Qué permite concluir ese único resultado?','Viremia breve','Infección aún posible',0,'El ARN del virus puede circular en niveles bajos y durante poco tiempo. Un resultado negativo aislado en suero no descarta una infección reciente.','reloj','muestra']
    ]
   ]
  ],
  oral:['Daño neurológico','Una gestante con antecedente de dengue presenta exantema e IgM reactiva para Zika. ¿Por qué no confirma la causa? Compará la complicación fetal con la neuropatía asociada en adultos.','La IgM puede persistir y presentar reactividad cruzada entre flavivirus. La infección fetal por Zika puede alterar el desarrollo cerebral y causar microcefalia. En adultos se asocia con el síndrome de Guillain-Barré, que afecta nervios periféricos.','cerebro','nervio']
 },
 'virus-andes':{
  subtitulo:'Hantaviridae · Orthohantavirus · ARN negativo en tres segmentos',
  fuentes:[
   ['Argentina · Vigilancia de hantavirosis','https://www.argentina.gob.ar/sites/default/files/2024/05/circular_vigilancia-hantavirus-16052025.pdf'],
   ['CDC · Virus Andes','https://www.cdc.gov/hantavirus/about/andesvirus.html'],
   ['CDC · Síndrome pulmonar y diagnóstico','https://www.cdc.gov/hantavirus/hcp/clinical-overview/hps.html'],
   ['ICTV · Orthohantavirus','https://ictv.global/report/chapter/hantaviridae/hantaviridae/mammantavirinae/orthohantavirus']
  ],
  ejes:[
   ['Exposición','Cambiá el antecedente','¿Qué vía encaja mejor con la exposición?',
    ['Inhalación de aerosoles de roedores','Contacto estrecho con una persona infectada','Contacto directo con una mucosa'],
    [
     ['Patagonia','Una persona enferma semanas después de visitar un refugio cordillerano con polvo y rastros de colilargos. No recuerda mordeduras.','Aerosoles de excretas','Ingreso respiratorio',0,'En la Patagonia, el reservorio principal del virus Andes es Oligoryzomys longicaudatus. La vía habitual es inhalar partículas con orina, heces o saliva del roedor.','roedor','pulmon'],
     ['Salpicadura ocular','En una exposición a excretas de roedor se registró una salpicadura en el ojo. No hubo polvo en suspensión ni heridas cutáneas.','Exposición conjuntival','Ingreso por mucosa',2,'La conjuntiva es una puerta de entrada posible si recibe secreciones o excretas infectadas. Es una exposición distinta de inhalar polvo contaminado.','orina','ojo'],
     ['Convivencia','Dos convivientes enferman en momentos distintos. Quien cuidó al primer caso de virus Andes no tuvo exposición ambiental conocida.','Contacto estrecho','Posible vía interhumana',1,'En el virus Andes se documentó transmisión entre personas en contacto estrecho. Es menos frecuente que la exposición a roedores y no se generaliza a todos los hantavirus.','gotas','virus']
    ]
   ],
   ['Deterioro','Cambiá el hallazgo','¿Qué mecanismo explica el cambio?',
    ['Pérdida de volumen circulante','Hemoconcentración','Edema pulmonar por fuga capilar'],
    [
     ['Disnea e hipoxemia','A la fiebre y las mialgias se suman caída de la saturación e infiltrados pulmonares bilaterales con función ventricular izquierda conservada.','Permeabilidad aumentada','Edema no cardiogénico',2,'La alteración de la barrera vascular pulmonar deja pasar líquido al intersticio y los alvéolos. Se dificulta el intercambio gaseoso.','vasos','pulmon'],
     ['Hematocrito en alza','El hematocrito pasa de 41 a 51 % en horas, sin transfusiones. ¿Cómo se llama el cambio en la proporción de eritrocitos respecto del plasma?','Menos plasma en sangre','Hemoconcentración',1,'La salida de plasma eleva la proporción de glóbulos rojos. El hematocrito alto junto con plaquetas bajas orienta en un contexto epidemiológico compatible.','sangre','globulo'],
     ['Hipotensión','Sin hemorragia externa y con contractilidad conservada, cae la presión al aumentar la permeabilidad vascular. ¿Qué cambio compromete la perfusión?','Fuga hacia tejidos','Hipovolemia',0,'La extravasación reduce el volumen efectivo y puede contribuir al choque. En formas graves puede sumarse una disminución de la contractilidad cardíaca.','vasos','corazon']
    ]
   ],
   ['Diagnóstico','Cambiá la prueba disponible','¿Qué aporta el resultado?',
    ['Detección directa del genoma','Respuesta compatible sin fecha exacta','Seroconversión documentada'],
    [
     ['IgM detectable','Una persona con exposición posible en dos viajes distintos presenta IgM específica reactiva por ELISA. ¿Qué aporta al intentar fechar la infección?','Persistencia de IgM','Fecha incierta',1,'La IgM apoya el diagnóstico en un cuadro compatible, pero puede persistir meses. Un único resultado no distingue en cuál de los viajes ocurrió el contagio.','igm','calendario'],
     ['RT-PCR positiva','Una persona con fiebre y plaquetopenia tiene RT-PCR positiva para virus Andes antes del resultado serológico. ¿Qué evidencia aporta la prueba?','ARN viral detectable','Evidencia directa',0,'La RT-PCR detecta ARN viral. El genoma de los ortohantavirus se organiza en tres segmentos de ARN monocatenario negativo, llamados S, M y L.','muestra','arn'],
     ['Dos sueros','La IgG específica era indetectable al comienzo del cuadro y es positiva en la convalecencia. ¿Qué demuestra la comparación?','Aparece IgG específica','Seroconversión',2,'El cambio de IgG negativa a positiva aporta evidencia de infección reciente. Una única IgG positiva también podría reflejar una exposición anterior.','igg','reloj']
    ]
   ]
  ],
  oral:['Brote familiar','Dos convivientes enferman en la Patagonia. Solo uno estuvo en un refugio con roedores. Identificá el reservorio, planteá dos vías y explicá la hipoxemia con hematocrito en ascenso.','El colilargo Oligoryzomys longicaudatus es el reservorio principal. Son posibles la inhalación de aerosoles de excretas y, con virus Andes, la transmisión por contacto estrecho. La fuga capilar causa edema pulmonar e hipoxemia y concentra los eritrocitos en sangre.','roedor','virus']
 }
};
