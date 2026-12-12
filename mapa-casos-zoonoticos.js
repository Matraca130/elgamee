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
   ['Transmisión','Cambiá la exposición','¿Qué papel cumple quien ingiere el parásito?',
    ['Humano definitivo','Humano intermediario accidental','Cerdo intermediario'],
    [
     ['Carne porcina','Una persona come cerdo poco cocido con cisticercos viables.','Fijación del escólex','Teniasis intestinal',0,'El escólex se fija al intestino delgado y origina el adulto. El humano se vuelve hospedador definitivo y puede eliminar huevos.','cerdo','intestino'],
     ['Agua contaminada','Una persona ingiere agua con huevos de T. solium de origen fecal.','Migra la oncosfera','Cisticercosis humana',1,'La oncosfera liberada del huevo atraviesa la pared intestinal. En los tejidos se forman cisticercos, incluso en el sistema nervioso.','agua','cerebro'],
     ['Criadero','Un cerdo ingiere huevos eliminados en las heces de una persona con teniasis.','Diseminación por sangre','Cisticercos musculares',2,'El cerdo alberga la fase larvaria habitual. Sus músculos con cisticercos viables pueden transmitir la teniasis a otra persona.','huevo','cerdo']
    ]
   ],
   ['Diagnóstico','Cambiá el problema clínico','¿Qué evidencia responde mejor a la pregunta?',
    ['Huevos de Taenia en heces','Morfología del escólex o la proglótide','TC y resonancia cerebral'],
    [
     ['Convulsiones','Se sospechan larvas en el encéfalo. El examen de materia fecal es negativo.','Lesiones en tejidos','Neuroimágenes',2,'Las imágenes localizan los cisticercos y muestran su estadio. El inmunoblot en suero puede apoyar el diagnóstico. Las heces negativas no lo excluyen.','cerebro','lupa'],
     ['Especie en duda','Ya se confirmó teniasis. Falta distinguir T. solium de T. saginata.','Rasgos del adulto','Identificación de especie',1,'Los huevos de ambas especies son indistinguibles. Los ganchos del escólex y las ramas uterinas de la proglótide grávida ayudan a diferenciarlas.','adulto','lupa'],
     ['Infección intestinal','No se recuperó ningún segmento. Se busca evidencia microscópica de una tenia adulta en el intestino.','El adulto libera huevos','Evidencia de teniasis',0,'En el contexto de teniasis, los huevos en materia fecal apoyan la presencia del adulto. Por sí solos no identifican la especie.','heces','huevo']
    ]
   ],
   ['Morfología','Cambiá la estructura','¿A qué estadio corresponde el hallazgo?',
    ['Cisticerco tisular','Huevo con oncosfera','Adulto de T. solium'],
    [
     ['Extremo anterior','El ejemplar segmentado tiene cuatro ventosas y una doble corona de ganchos.','Escólex armado','Adulto de T. solium',2,'El rostelo armado y las ventosas fijan el adulto al intestino. El escólex de T. saginata carece de ganchos.','lupa','adulto'],
     ['Vesícula muscular','Se observa una vesícula llena de líquido con un único escólex invaginado.','Desarrollo larvario','Cisticerco',0,'El cisticerco aloja un escólex invaginado. En el ciclo habitual, esta forma se encuentra en la musculatura porcina.','musculo','quiste'],
     ['Cubierta estriada','La estructura presenta estrías radiales y encierra un embrión con seis ganchos.','Embrión hexacanto','Huevo de ténido',1,'El embrión de seis ganchos es la oncosfera. Los ganchos larvarios son distintos de la doble corona del escólex adulto.','lupa','huevo']
    ]
   ]
  ],
  oral:['Portador y riesgo','¿Cómo puede desarrollar neurocisticercosis alguien que nunca comió cerdo?','Puede ingerir huevos de T. solium eliminados por un portador del adulto. Las oncosferas atraviesan el intestino y pueden formar cisticercos en el encéfalo.','manoBoca','cerebro']
 },
 'trichinella-spiralis':{
  subtitulo:'Nematodo tisular · ciclo autoheteroxeno',
  fuentes:[
   ['CDC · Ciclo y diagnóstico','https://www.cdc.gov/dpdx/trichinellosis/index.html'],
   ['Argentina · Triquinosis','https://www.argentina.gob.ar/node/31237'],
   ['Argentina · Guía de triquinosis','https://www.argentina.gob.ar/sites/default/files/2018/09/guia_rapida_de_triquinosis_2025.pdf']
  ],
  ejes:[
   ['Ciclo','Cambiá el sitio de observación','¿Qué forma encontrás en ese momento?',
    ['Larva recién nacida en migración','Larva muscular enquistada','Adulto intestinal'],
    [
     ['Carne de jabalí','Una persona se infecta al comer carne con fibras musculares que contienen el parásito viable.','Cápsula en el miocito','Larva infectante',1,'La forma infectante de T. spiralis es la larva muscular enquistada. La digestión la libera y así comienza la fase intestinal.','carne','larva'],
     ['Mucosa intestinal','Tras cuatro mudas en el intestino delgado ya puede ocurrir la reproducción sexual.','Maduración sexual','Adulto intestinal',2,'Los adultos se aparean en la mucosa intestinal. Las hembras liberan larvas vivas que luego se diseminan por el organismo.','intestino','adulto'],
     ['Linfa y sangre','La descendencia de las hembras se desplaza hacia el músculo esquelético.','Diseminación sistémica','Larva migrante',0,'La larva recién nacida viaja por linfa y sangre. Al entrar en una fibra muscular esquelética la transforma en célula nodriza.','sangre','musculo']
    ]
   ],
   ['Clínica','Cambiá la manifestación','¿Qué proceso explica mejor el cuadro?',
    ['Invasión muscular por larvas','Daño de la mucosa intestinal','Compromiso inflamatorio cardíaco'],
    [
     ['Brote familiar','Tras compartir chacinados aparecen fiebre, dolor muscular, edema palpebral y eosinofilia.','Migración a los tejidos','Fase sistémica',0,'El conjunto orienta a triquinelosis. La migración larvaria desencadena inflamación y la invasión muscular explica las mialgias.','chacinados','musculo'],
     ['Síntomas iniciales','Al comienzo predominan diarrea, náuseas y cólicos, todavía sin mialgias.','Invasión de la mucosa','Fase digestiva',1,'La maduración del parásito en el intestino delgado puede causar síntomas digestivos antes de que las larvas alcancen los músculos.','diarrea','intestino'],
     ['Complicación','En un cuadro grave se suman arritmia y signos de lesión miocárdica.','Inflamación miocárdica','Miocarditis',2,'La miocarditis es una complicación de la fase sistémica. La localización habitual de las larvas enquistadas es el músculo esquelético.','inflamacion','corazon']
    ]
   ],
   ['Diagnóstico','Cambiá el dato de laboratorio','¿Qué conclusión permite ese dato?',
    ['Apoya daño muscular','Posible ventana serológica','Evidencia de infección reciente'],
    [
     ['Primeros síntomas','La serología específica inicial es negativa en un caso compatible de un brote.','Anticuerpos aún escasos','Posible falso negativo',1,'Al principio la IgG puede ser indetectable. La comparación con una muestra posterior permite reconocer una seroconversión.','reloj','anticuerpo'],
     ['Cambio de IgG','En el mismo brote, la IgG específica pasa de negativa a positiva y se confirma el resultado.','Seroconversión','Infección reciente',2,'La aparición de anticuerpos específicos entre dos muestras aporta evidencia de infección reciente en una persona con exposición compatible.','igg','calendario'],
     ['Enzimas elevadas','El dolor de los músculos se acompaña de un aumento de creatina quinasa en sangre.','Lesión de las fibras','Daño muscular',0,'El aumento de creatina quinasa indica lesión muscular. Para atribuirla a Trichinella importan la exposición, la clínica y la evidencia específica.','analisis','musculo']
    ]
   ]
  ],
  oral:['Un doble papel','¿Por qué se llama autoheteroxeno al ciclo si requiere otro hospedador para continuar?','El mismo mamífero aloja adultos intestinales y larvas musculares. Otro hospedador debe ingerir esas larvas para reiniciar el ciclo. El humano suele ser accidental.','intestino','musculo']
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
     ['Suelo y verduras','Se ingieren verduras con tierra contaminada tiempo atrás por heces de felinos.','Maduración ambiental','Ooquiste esporulado',2,'En el intestino del felino ocurre la reproducción sexual. Los ooquistes salen sin esporular y adquieren infectividad en el ambiente.','gato','suelo'],
     ['Carne poco cocida','La exposición se produce al consumir músculo de un animal infectado.','Persistencia tisular','Quiste con bradizoítos',1,'Los bradizoítos persisten dentro de quistes en tejidos como el músculo y el cerebro de hospedadores intermediarios.','carne','quiste'],
     ['Paso al feto','Durante la primoinfección materna una forma de multiplicación rápida puede atravesar la placenta.','Diseminación aguda','Taquizoíto',0,'El taquizoíto invade células y se disemina durante la fase aguda. Si atraviesa la placenta puede producir toxoplasmosis congénita.','placenta','bebe']
    ]
   ],
   ['Embarazo','Cambiá la serología materna','¿Qué interpretación está mejor sustentada?',
    ['Infección previa al embarazo probable','Infección materna reciente documentada','Fecha de infección incierta'],
    [
     ['Semana 9','En el primer control se detectan IgG e IgM específicas. La avidez de IgG es alta.','IgG de alta avidez','Infección previa probable',0,'La alta avidez al inicio del embarazo orienta a infección anterior a la gestación. La IgM puede persistir durante meses.','igg','calendario'],
     ['Semana 10','En el primer control hay IgM e IgG positivas con avidez baja, sin análisis previos.','Avidez baja persistente','Fecha incierta',2,'Una avidez baja puede persistir. Para fechar la infección hacen falta otros datos, como resultados previos y pruebas de referencia.','igm','reloj'],
     ['Controles sucesivos','La IgG era negativa al inicio de la gestación. Semanas después se confirma que pasó a positiva.','Seroconversión de IgG','Infección reciente',1,'La seroconversión documenta infección materna en ese intervalo. La transmisión al feto requiere una evaluación distinta.','embarazo','igg']
    ]
   ],
   ['Clínica','Cambiá el estado del huésped','¿Qué presentación encaja mejor?',
    ['Encefalitis por reactivación','Infección congénita','Primoinfección ganglionar'],
    [
     ['VIH avanzado','Una persona con infección previa pierde el control de la inmunidad celular y desarrolla déficit neurológico focal.','Reactivación de quistes','Encefalitis',0,'Al caer la respuesta celular, los bradizoítos pueden volver a producir taquizoítos. La reactivación cerebral puede causar convulsiones o déficit focal.','linfocito','cerebro'],
     ['Defensas conservadas','Después de una exposición reciente aparecen ganglios cervicales aumentados de tamaño y astenia.','Respuesta linfática','Adenopatías cervicales',2,'La primoinfección suele pasar inadvertida. Cuando da síntomas en personas inmunocompetentes, es típica la afectación ganglionar cervical.','ganglio','inflamacion'],
     ['Recién nacido','La evaluación muestra coriorretinitis, hidrocefalia y calcificaciones intracraneales.','Daño durante la gestación','Toxoplasmosis congénita',1,'Es la tríada clásica de la toxoplasmosis congénita. Muchos bebés infectados nacen sin signos evidentes y pueden presentar lesiones oculares más tarde.','bebe','ojo']
    ]
   ]
  ],
  oral:['Madre, feto y bebé','¿Cómo investigás el paso al feto y por qué la IgG del recién nacido puede confundir?','La PCR en líquido amniótico busca ADN del parásito. La IgG materna cruza la placenta. En el bebé ayudan la IgM o IgA propias y la evolución de la IgG.','placenta','pcr']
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
     ['Día 2','Hay fiebre aguda y dolor retroocular. La IgM inicial es negativa.','Viremia temprana','ARN viral o NS1',1,'La RT-PCR detecta ARN y el ELISA de NS1 busca una proteína viral no estructural. La IgM todavía puede ser negativa en este momento.','fiebre','antigeno'],
     ['Día 5','La viremia empieza a bajar y ya pueden aparecer anticuerpos.','Ventanas superpuestas','Directo más IgM',2,'Entre los días 4 y 6, el apunte combina RT-PCR o NS1 con IgM para cubrir la transición entre viremia y respuesta de anticuerpos.','calendario','igm'],
     ['Día 7','Ya pasó casi una semana y es más probable detectar anticuerpos en suero.','Respuesta humoral','IgM específica',0,'El apunte prioriza IgM desde el día 7. Una IgM aislada sugiere infección reciente y puede cruzar con otros flavivirus. Las ventanas se superponen.','reloj','igm']
    ]
   ],
   ['Gravedad','Cambiá el hallazgo clínico','¿Cómo clasificarías este caso de dengue?',
    ['Sin signos de alarma','Con signos de alarma','Dengue grave'],
    [
     ['Cede la fiebre','Surgen dolor abdominal intenso y vómitos persistentes. La perfusión está conservada y no hay daño grave.','Posible fase crítica','Signos de alarma',1,'La caída de la fiebre puede coincidir con el inicio de la fase crítica. El dolor sostenido y los vómitos persistentes anuncian riesgo de deterioro.','fiebre','alerta'],
     ['Dolor retroocular','Solo hay fiebre, cefalea, mialgias y dolor detrás de los ojos. La circulación es estable.','Manifestaciones febriles','Sin signos de alarma',0,'Estos síntomas son frecuentes en la fase febril. La clasificación cambia si aparecen sangrado de mucosas, dolor abdominal intenso u otras alarmas.','ojo','fiebre'],
     ['Mala perfusión','El hematocrito asciende. La fuga de plasma provoca hipotensión, extremidades frías y mala perfusión.','Pérdida intravascular','Choque por fuga de plasma',2,'Al salir plasma de los vasos aumenta el hematocrito y cae el volumen circulante. El choque por extravasación cumple un criterio de dengue grave.','vasos','corazon']
    ]
   ],
   ['Inmunidad','Cambiá el antecedente','¿Qué mecanismo explica mejor la respuesta?',
    ['Neutralización específica','Inmunización activa por vacuna','Potenciación por anticuerpos'],
    [
     ['Otro serotipo','Anticuerpos de una infección previa se unen al nuevo serotipo pero lo neutralizan poco.','Entrada por receptores Fc','Potenciación o ADE',2,'Los complejos pueden facilitar la entrada en células con receptores Fc. Esto aumenta el riesgo de gravedad. Una primoinfección también puede ser grave.','anticuerpo','receptor'],
     ['Mismo serotipo','Tras recuperarse, la persona conserva anticuerpos que bloquean el ingreso del mismo serotipo.','Bloqueo de la entrada','Protección homóloga',0,'La protección frente al serotipo que causó la infección suele ser duradera. La protección cruzada frente a los otros serotipos tiende a ser transitoria.','memoria','barrera'],
     ['Qdenga','Una persona desarrolla memoria inmunitaria después de recibir TAK-003.','Virus vivos atenuados','Respuesta tetravalente',1,'Qdenga es una vacuna tetravalente de virus vivos atenuados. Estimula la respuesta del propio sistema inmunitario y genera memoria frente al dengue.','vacuna','memoria']
    ]
   ]
  ],
  oral:['Estructura y NS1','¿Qué proteínas forman la partícula del dengue y por qué podés detectar NS1 antes que IgM?','C forma la cápside, prM da origen a M y E interviene en la entrada. La célula infectada libera NS1, una proteína no estructural detectable antes de que aparezca IgM.','virus','antigeno']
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
     ['Recaída','Después de una breve mejoría vuelve la fiebre, con ictericia, sangrado y deterioro renal.','Daño hepático y renal','Fase de intoxicación',1,'La reaparición de fiebre con ictericia orienta a la fase tóxica. El compromiso hepático y la alteración de la coagulación favorecen el sangrado.','fiebre','higado'],
     ['Primeros síntomas','Tras una exposición selvática aparecen de forma brusca fiebre, cefalea, dolor lumbar y náuseas.','Viremia inicial','Síndrome febril',2,'El comienzo se parece al de otras infecciones febriles. La exposición y la vacunación previa ayudan a interpretar el cuadro.','picadura','fiebre'],
     ['Mejoría breve','La fiebre y las mialgias ceden por primera vez. Aún no se sabe cómo seguirá el cuadro.','Disminuyen los síntomas','Remisión',0,'La mayoría mejora después del período febril. Una fracción presenta una nueva fase con fiebre alta y disfunción de órganos.','reloj','calendario']
    ]
   ],
   ['Transmisión','Cambiá el escenario','¿Qué explica la circulación del virus?',
    ['Ciclo selvático americano','Ciclo urbano','Sin transmisión directa por el mono'],
    [
     ['Selva americana','Se detecta circulación entre primates no humanos y mosquitos del dosel. Un visitante recibe una picadura.','Haemagogus o Sabethes','Exposición selvática',0,'En América, estos mosquitos mantienen el virus entre primates y pueden infectar a personas que ingresan a la selva.','mosquito','picadura'],
     ['Zona urbana','En un brote hipotético, Aedes aegypti pica a una persona virémica y después transmite el virus a otras.','Humano y Aedes aegypti','Transmisión urbana',1,'En el ciclo urbano el mosquito conecta a personas susceptibles con la cadena de transmisión. Los primates silvestres no son indispensables para ese circuito.','sangre','mosquito'],
     ['Alerta en primates','Un vecino observa monos enfermos a distancia. Se plantea si verlos o estar cerca basta para infectarse.','Falta la picadura','Señal epidemiológica',2,'La enfermedad de los monos alerta sobre circulación local. La transmisión habitual a las personas depende de la picadura de un mosquito infectado.','alerta','vector']
    ]
   ],
   ['Diagnóstico','Cambiá la evidencia disponible','¿Qué estudio responde a la duda principal?',
    ['Búsqueda inicial de IgM','RT-PCR para ARN viral','Neutralización comparativa'],
    [
     ['Fiebre reciente','Se busca evidencia directa durante los primeros días del cuadro febril.','Virus en sangre','Detección de ARN',1,'La RT-PCR detecta ARN durante la viremia. Cuando aparece ictericia, la cantidad de ARN circulante puede haber caído y un negativo tardío no excluye el cuadro.','sangre','pcr'],
     ['Etapa tardía','La fase virémica ya pasó. Aún no se investigó la respuesta de anticuerpos.','Respuesta humoral','Serología por IgM',0,'En la fase posterior se buscan anticuerpos. El antecedente de vacunación y la exposición a otros flavivirus importan al interpretar una IgM positiva.','calendario','igm'],
     ['Resultado cruzado','La serología reacciona frente a más de un flavivirus. Se quiere evaluar la especificidad de los anticuerpos.','Comparación funcional','Neutralización',2,'La neutralización comparativa puede aclarar reacciones cruzadas. La historia de vacunas e infecciones previas puede complicar la atribución.','anticuerpo','analisis']
    ]
   ]
  ],
  oral:['Prevención','¿Por qué la vacunación sigue siendo importante si se controla Aedes aegypti en la ciudad?','El virus también circula entre mosquitos selváticos y primates. La vacuna de virus vivo atenuado induce inmunidad antes de la exposición y complementa la prevención de picaduras.','mosquito','vacuna']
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
     ['Ojos rojos','Predominan exantema con prurito, febrícula y conjuntivitis sin pus tras exposición a mosquitos.','Exantema y conjuntivitis','Sospecha de Zika',2,'Los ojos rojos sin secreción purulenta y el exantema orientan a Zika. La clínica se superpone con otras arbovirosis y requiere confirmación.','ojo','erupcion'],
     ['Artralgias','Tras un inicio con fiebre alta persiste durante meses un dolor articular incapacitante.','Inflamación articular','Sospecha de chikunguña',1,'La intensidad y persistencia del dolor articular orientan a chikunguña, un alfavirus. Zika también puede dar artralgias, habitualmente más leves.','fiebre','articulacion'],
     ['Ictericia','Después de una mejoría breve reaparece la fiebre con ictericia y compromiso renal tras un viaje selvático.','Compromiso hepatorrenal','Posible fiebre amarilla',0,'El retorno de la fiebre con daño hepático y renal hace pensar en la fase tóxica de fiebre amarilla. Es importante reconstruir la exposición.','higado','rinon']
    ]
   ],
   ['Transmisión','Cambiá la exposición','¿Qué vía explica la infección en este caso?',
    ['Transplacentaria','Vectorial','Sexual'],
    [
     ['Desarrollo fetal','Una gestante casi sin síntomas adquirió la infección. Se demuestra infección fetal antes del parto.','Paso por la placenta','Infección congénita',0,'La transmisión al feto puede ocurrir aun con síntomas maternos leves o ausentes. El síndrome congénito puede incluir microcefalia y alteraciones oculares.','placenta','bebe'],
     ['Pareja viajera','Sin exposición local a mosquitos, hubo relaciones sin preservativo con una pareja que regresó infectada.','Exposición sexual','Transmisión sexual',2,'Zika puede transmitirse por vía sexual. La historia de viajes de la pareja ayuda a reconocer una exposición aun en lugares sin circulación vectorial.','condon','virus'],
     ['Brote barrial','Varias personas sin contacto entre sí enferman después de recibir picaduras de Aedes infectados.','Picadura de Aedes','Transmisión vectorial',1,'La vía más frecuente es la picadura de mosquitos infectados del género Aedes, en especial A. aegypti. Este vector también transmite dengue.','mosquito','picadura']
    ]
   ],
   ['Diagnóstico','Cambiá el resultado','¿Cómo interpretás la evidencia de laboratorio?',
    ['Infección reciente posible pese al negativo','Evidencia directa de infección','Especificidad serológica incierta'],
    [
     ['IgM reactiva','Hay IgM contra Zika en una persona con antecedente de dengue. Faltan resultados moleculares.','Anticuerpos cruzados','Identidad viral incierta',2,'Una IgM aislada puede reaccionar con otros flavivirus y persistir durante meses. Las pruebas de neutralización a veces ayudan a distinguirlos.','igm','anticuerpo'],
     ['ARN detectado','En un cuadro agudo compatible se confirma el hallazgo de ARN específico de Zika por RT-PCR.','Detección del genoma','Evidencia directa',1,'La RT-PCR identifica material genético del virus. El hallazgo confirmado permite distinguir una infección por Zika de una reacción serológica cruzada.','pcr','arn'],
     ['ARN indetectable','La prueba molecular en suero es negativa cuando los síntomas ya llevan varios días.','Viremia breve','Infección aún posible',0,'El ARN del virus puede circular en niveles bajos y durante poco tiempo. Un resultado negativo aislado en suero no descarta una infección reciente.','reloj','muestra']
    ]
   ]
  ],
  oral:['Daño neurológico','¿Qué complicación neurológica asociás al desarrollo fetal y cuál puede aparecer después de la infección en un adulto?','La infección fetal puede alterar el desarrollo cerebral y causar microcefalia. En adultos se ha asociado con el síndrome de Guillain-Barré, que compromete nervios periféricos.','cerebro','nervio']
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
     ['Galpón patagónico','Una persona respiró polvo contaminado con excretas de ratones colilargos en la cordillera.','Aerosoles de excretas','Ingreso respiratorio',0,'En la Patagonia, el reservorio principal del virus Andes es Oligoryzomys longicaudatus. La vía habitual es inhalar partículas con orina, heces o saliva del roedor.','roedor','pulmon'],
     ['Salpicadura ocular','Una gota de orina de un roedor infectado entra directamente al ojo.','Exposición conjuntival','Ingreso por mucosa',2,'La conjuntiva es una puerta de entrada posible si recibe secreciones o excretas infectadas. Es una exposición distinta de inhalar polvo contaminado.','orina','ojo'],
     ['Convivencia','Una persona convivió en contacto estrecho con un caso de virus Andes. No se identificó exposición a roedores.','Contacto estrecho','Posible vía interhumana',1,'En el virus Andes se documentó transmisión entre personas en contacto estrecho. Es menos frecuente que la exposición a roedores y no se generaliza a todos los hantavirus.','gotas','virus']
    ]
   ],
   ['Deterioro','Cambiá el hallazgo','¿Qué mecanismo explica el cambio?',
    ['Pérdida de volumen circulante','Hemoconcentración','Edema pulmonar por fuga capilar'],
    [
     ['Disnea e hipoxemia','Tras fiebre y mialgias aparece hipoxemia. Hay líquido en los alvéolos sin indicios de falla cardíaca primaria.','Permeabilidad aumentada','Edema no cardiogénico',2,'La alteración de la barrera vascular pulmonar deja pasar líquido al intersticio y los alvéolos. Se dificulta el intercambio gaseoso.','vasos','pulmon'],
     ['Hematocrito en alza','El hematocrito aumenta en pocas horas sin que se produzcan glóbulos rojos adicionales.','Menos plasma en sangre','Hemoconcentración',1,'La salida de plasma eleva la proporción de glóbulos rojos. El hematocrito alto junto con plaquetas bajas orienta en un contexto epidemiológico compatible.','sangre','globulo'],
     ['Hipotensión','La presión baja cuando el líquido sale del espacio vascular. ¿Qué contribuye a la mala perfusión?','Fuga hacia tejidos','Hipovolemia',0,'La extravasación reduce el volumen efectivo y puede contribuir al choque. En formas graves puede sumarse una disminución de la contractilidad cardíaca.','vasos','corazon']
    ]
   ],
   ['Diagnóstico','Cambiá la prueba disponible','¿Qué aporta el resultado?',
    ['Detección directa del genoma','Respuesta compatible sin fecha exacta','Seroconversión documentada'],
    [
     ['IgM detectable','Con clínica y exposición compatibles hay IgM específica por ELISA. Se quiere fechar el contagio.','Persistencia de IgM','Fecha incierta',1,'La IgM específica apoya el diagnóstico en un cuadro compatible. Puede persistir varios meses, por lo que una sola medición no permite fechar el contagio.','igm','calendario'],
     ['RT-PCR positiva','Una prueba molecular en sangre identifica material genético específico del virus Andes.','ARN viral detectable','Evidencia directa',0,'La RT-PCR detecta ARN viral. El genoma de los ortohantavirus se organiza en tres segmentos de ARN monocatenario negativo, llamados S, M y L.','muestra','arn'],
     ['Dos sueros','La IgG específica era indetectable en la primera muestra y es positiva en la segunda.','Aparece IgG específica','Seroconversión',2,'El cambio de IgG negativa a positiva aporta evidencia de infección reciente. Una única IgG positiva también podría reflejar una exposición anterior.','igg','reloj']
    ]
   ]
  ],
  oral:['Mapa argentino','¿Qué tres nombres de hantavirus relacionás con la cordillera patagónica, el noroeste y la Pampa Húmeda según la guía?','El apunte asocia Andes Sur con la cordillera patagónica, Orán con el noroeste y Central Plata con la Pampa Húmeda. Son denominaciones regionales del material de cursada.','roedor','virus']
 }
};
