// GP de Cursada, pp. 145–164 y 165–192. El banco del segundo parcial
// prioriza perfiles y ventana del VHB, diagnóstico de VIH, genes y ARN del VHC.
export const cursos={
 'hepatitis-a':{
  subtitulo:'Picornaviridae · Hepatovirus · ARN de sentido positivo',
  fuentes:[
   ['CDC · Serología del VHA','https://www.cdc.gov/hepatitis-a/hcp/diagnosis-testing/index.html'],
   ['CDC · Curso y transmisión','https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-9-hepatitis-a.html'],
   ['McKnight y Lemon · Genoma del VHA','https://pubmed.ncbi.nlm.nih.gov/29610147/'],
   ['Hirai-Yuki y cols. · VHA en bilis, sangre y heces','https://pubmed.ncbi.nlm.nih.gov/27923925/']
  ],
  ejes:[
   ['Serología','Cambiá el perfil','¿Qué conclusión permite este perfil de anticuerpos?',
    ['Inmunidad previa','Infección reciente probable','Sin inmunidad detectable'],[
     ['Caso índice','Ictericia y ALT elevada tras un brote familiar. Anti-VHA total e IgM reactivos. No recibió vacunas en los últimos meses.','IgM específica','Hepatitis A aguda',1,'Ante síntomas compatibles, la IgM sugiere una infección reciente. El anti-VHA total por sí solo no permite fecharla.','fiebre','igm'],
     ['Conviviente A','Sin síntomas y con carnet extraviado. El anti-VHA total es reactivo y la fracción IgM, negativa.','Persiste la IgG','Inmunidad previa',0,'La IgG persiste tras la vacunación o una infección resuelta. Este perfil por sí solo no distingue cuál de las dos ocurrió.','analisis','igg'],
     ['Conviviente B','Sin vacunación ni exposición reciente, tanto el anti-VHA total como la IgM son negativos.','Sin anticuerpos','Susceptibilidad',2,'El anti-VHA total incluye IgG e IgM. Si ambas faltan, no hay evidencia serológica de protección.','muestra','anticuerpo']
    ]],
   ['Recorrido','Cambiá el lugar','¿Qué característica del VHA explica lo que sucede ahí?',
    ['Cápside sin envoltura','Membrana del huésped','ARN traducible en el citoplasma'],[
     ['Materia fecal','En un brote hídrico, ¿qué rasgo de la partícula eliminada por heces explica su resistencia fuera del huésped?','Pérdida de la membrana','Partícula desnuda',0,'La bilis retira la membrana que recubre al virus. La partícula desnuda resiste en el ambiente y favorece la transmisión fecal-oral.','heces','capsula'],
     ['Hepatocito','El primer producto viral es una poliproteína. ¿Qué propiedad permite obtenerla antes de formar una hebra complementaria?','ARN de sentido positivo','Síntesis de poliproteína',2,'El ARN monocatenario positivo del VHA funciona como mensajero. La traducción produce una poliproteína que luego se procesa.','higado','arn'],
     ['Sangre','Pese a tener el mismo genoma, la partícula circulante presenta lípidos que faltan en la eliminada por heces. ¿Qué los aporta?','Membrana celular','VHA cuasienvuelto',1,'El VHA circula con una membrana derivada de la célula. Por eso su aspecto en sangre difiere del de la partícula que se elimina por heces.','sangre','envoltura']
    ]],
   ['Clínica','Cambiá la presentación','¿Qué curso clínico del VHA encaja mejor?',
    ['Hepatitis ictérica','Curso bifásico','Infección asintomática'],[
     ['Jardín de infantes','En un brote, un niño de cuatro años con infección confirmada mantuvo su actividad y apetito habituales, sin molestias.','Infección inadvertida','Curso asintomático',2,'En menores de seis años predominan las infecciones sin síntomas. Aun así, el niño puede eliminar virus en las heces.','bebe','heces'],
     ['Segundo control','Tras la mejoría clínica y la normalización de la ALT, vuelve la astenia y sube la ALT al mes, sin otra exposición.','Recaída tras la mejoría','Curso bifásico',1,'El VHA puede causar una segunda fase de síntomas. Una recaída durante la convalecencia no implica hepatitis crónica.','calendario','reloj'],
     ['Primera consulta','Un adulto refiere náuseas y coluria. Las escleróticas cambian de color a medida que aumenta la bilirrubina.','Aumenta la bilirrubina','Ictericia',0,'En los adultos es más frecuente el cuadro sintomático. La ictericia aparece en varias hepatitis, por lo que se requieren marcadores específicos.','orina','ojo']
    ]]
  ],
  oral:['Brote familiar','Dos hermanos tienen anti-VHA total positivo. Solo uno tiene ictericia. ¿Cómo evaluarías el episodio agudo y por qué importa el contacto previo a los síntomas?','En el sintomático buscaría IgM anti-VHA. El anticuerpo total también detecta inmunidad previa. La eliminación fecal alcanza su máximo una o dos semanas antes de los síntomas y favorece el contagio fecal-oral.','reloj','manoBoca']
 },
 'hepatitis-b':{
  subtitulo:'Hepadnaviridae · ADN circular parcialmente bicatenario',
  fuentes:[
   ['CDC · Interpretación del panel para VHB','https://www.cdc.gov/hepatitis-b/hcp/diagnosis-testing/index.html'],
   ['CDC · Ventana serológica y cronicidad','https://www.cdc.gov/hepatitis/php/surveillance-guidance/hepatitis-b.html'],
   ['CDC · Antígenos y evolución','https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-10-hepatitis-b.html'],
   ['Viruses · Biología y genoma del VHB','https://doi.org/10.3390/v16040609']
  ],
  ejes:[
   ['Inmunidad','Cambiá los anticuerpos','¿Qué antecedente explica mejor el perfil de marcadores?',
    ['Infección resuelta','Respuesta a la vacuna','Susceptibilidad'],[
     ['Control laboral','Seis semanas tras la última dosis del esquema completo, anti-HBs de 12 mUI/mL, HBsAg y anti-HBc total negativos.','Reconoce la superficie','Inmunidad por vacuna',1,'La vacuna aporta HBsAg, por eso induce anti-HBs sin anti-HBc. Un anti-HBs de al menos 10 mUI/mL a los 1–2 meses del esquema completo indica respuesta protectora.','vacuna','anticuerpo'],
     ['Control prenatal','Refiere vacunación. Anti-HBs de 44 mUI/mL y anti-HBc total positivo, con IgM anti-HBc y HBsAg negativos.','Hubo contacto con VHB','Infección resuelta',0,'El anti-HBc registra la infección natural. La desaparición de HBsAg junto con la presencia de anti-HBs orienta a recuperación.','igg','memoria'],
     ['Estudio de ingreso','Sin vacunación ni exposición reciente, anti-HBs indetectable, HBsAg y anti-HBc total no reactivos.','Sin marcadores de VHB','Susceptibilidad',2,'No se detectan antígeno de superficie ni anticuerpos contra la superficie o la cápside. Los antecedentes ayudan a interpretar el panel.','muestra','analisis']
    ]],
   ['Fases','Cambiá el momento','¿Qué fase del VHB explica mejor este perfil?',
    ['Infección aguda inicial','Infección crónica','Ventana serológica'],[
     ['Consulta inicial','Panel negativo hace tres meses. Hoy presenta ictericia, HBsAg e IgM anti-HBc positivos, sin anti-HBs.','Aparece IgM anti-HBc','Fase aguda',0,'HBsAg indica infección actual. La IgM anti-HBc con este antecedente orienta a fase aguda, aunque también puede reaparecer en una reagudización.','higado','igm'],
     ['Consulta de seguimiento','Tras hepatitis con HBsAg positivo, hoy ya no se detecta ese antígeno. Anti-HBs negativo e IgM anti-HBc reactiva.','Faltan HBsAg y anti-HBs','Ventana serológica',2,'Entre la pérdida de HBsAg y la aparición de anti-HBs, la IgM anti-HBc permite reconocer la infección reciente. Un anti-HBc total aislado admite otras causas.','reloj','igm'],
     ['Control anual','La ALT se normalizó. El HBsAg sigue positivo desde hace siete meses, con IgM anti-HBc y anti-HBs negativos.','HBsAg durante ≥6 meses','Infección crónica',1,'La persistencia de HBsAg por al menos seis meses establece cronicidad. La ALT puede ser normal y el HBeAg negativo aun con ADN viral detectable.','calendario','antigeno']
    ]],
   ['Genoma','Cambiá la función','¿Qué región del VHB codifica el producto señalado?',
    ['Pre-S/S','Pre-C/C','P'],[
     ['Intermediario','El genoma del virión es ADN. La enzima buscada lo sintetiza a partir de un intermediario de ARN.','Retrotranscripción','Polimerasa de P',2,'El VHB usa un ARN pregenómico como intermediario. La polimerasa codificada por P tiene actividad de transcriptasa reversa.','arn','adn'],
     ['Perfil posvacunal','Un esquema completo induce anti-HBs sin anti-HBc. Identificá el origen del inmunógeno que explica la diferencia.','Proteínas de superficie','HBsAg de pre-S/S',0,'La región pre-S/S codifica proteínas de superficie. HBsAg es el antígeno y anti-HBs es el anticuerpo que lo reconoce.','envoltura','vacuna'],
     ['Dos productos','Un antígeno integra la nucleocápside y otro se secreta como marcador indirecto de replicación. Identificá su origen común.','Un origen relacionado','HBcAg y HBeAg de pre-C/C',1,'La región C codifica HBcAg. El precursor que incluye pre-C se procesa y origina HBeAg. Su presencia suele asociarse con replicación activa.','capsula','antigeno']
    ]]
  ],
  oral:['Replicación y lesión','El HBsAg persiste ocho meses. HBeAg negativo, ADN del VHB detectable y ALT normal. Clasificá el cuadro y explicá qué mide cada dato.','El HBsAg persistente por al menos seis meses indica infección crónica. El ADN detectable evidencia replicación pese al HBeAg negativo. La ALT refleja lesión hepatocitaria y un valor normal aislado no excluye daño previo.','adn','higado']
 },
 'hepatitis-c':{
  subtitulo:'Flaviviridae · Hepacivirus · ARN de sentido positivo',
  fuentes:[
   ['CDC · Anticuerpos y ARN del VHC','https://www.cdc.gov/hepatitis-c/hcp/diagnosis-testing/index.html'],
   ['OMS · Transmisión y evolución del VHC','https://www.who.int/news-room/fact-sheets/detail/hepatitis-c'],
   ['Universidad de Washington · Manifestaciones extrahepáticas','https://www.hepatitisc.uw.edu/go/evaluation-staging-monitoring/extrahepatic-conditions/core-concept/7/7/'],
   ['Síntesis de ARN y proteínas del VHC','https://pmc.ncbi.nlm.nih.gov/articles/PMC7122888/']
  ],
  ejes:[
   ['Diagnóstico','Cambiá el resultado del ARN','¿Qué podés concluir sobre la infección por VHC?',
    ['Infección actual, duración incierta','Falta evaluar la viremia','Sin evidencia de infección actual'],[
     ['Control tras el alta','Tuvo viremia documentada. Hoy persiste el anti-VHC, sin ARN detectable ni nuevas exposiciones.','Persiste el anticuerpo','Sin viremia detectable',2,'En este caso la viremia previa confirma que hubo infección. El anti-VHC puede persistir tras la resolución. La falta de ARN indica que hoy no se demuestra infección activa.','anticuerpo','analisis'],
     ['Chequeo laboral','En el primer control coinciden anti-VHC reactivo, ARN del VHC cuantificable y transaminasas normales.','Hay ARN circulante','Infección actual',0,'La detección de ARN demuestra infección actual aun con ALT normal. Una única determinación no distingue la infección aguda de la crónica.','arn','sangre'],
     ['Donante','Dos ensayos de anticuerpos son reactivos. El hepatograma es normal y falta el informe molecular.','Falta el marcador directo','Viremia por definir',1,'El anticuerpo puede reflejar una infección actual o pasada. La detección del ARN por una prueba molecular permite distinguirlas.','test','pcr']
    ]],
   ['Daño','Cambiá el tejido afectado','¿Qué proceso conecta el VHC crónico con la lesión?',
    ['Fibrosis por daño persistente','Depósito de inmunocomplejos','Proliferación de linfocitos B'],[
     ['Piel y riñón','Hay púrpura palpable, artralgias, hematuria, crioglobulinas y consumo de complemento. ¿Qué causa directamente la lesión vascular?','Depósitos en vasos','Vasculitis y daño renal',1,'En la crioglobulinemia mixta, los complejos antígeno-anticuerpo activan el complemento y lesionan vasos pequeños y glomérulos. Es hipersensibilidad de tipo III.','piel','rinon'],
     ['Hígado','Tras años de hepatitis aparecen hipertensión portal, nódulos de regeneración y tabiques que alteran la arquitectura lobulillar.','Reparación repetida','Cirrosis',0,'La lesión y la reparación repetidas favorecen el depósito de colágeno. La cirrosis aumenta el riesgo de carcinoma hepatocelular.','inflamacion','higado'],
     ['Ganglio','Se detectan adenopatías persistentes. La biopsia muestra un clon de células linfoides que expresa CD20.','Estimulación antigénica','Expansión clonal B',2,'La exposición persistente a antígenos virales puede estimular clones de linfocitos B. El VHC se asocia con ciertos linfomas de células B.','ganglio','linfocito']
    ]],
   ['Proteínas','Cambiá la tarea viral','¿Qué componente del VHC cumple esa función?',
    ['Polimerasa NS5B','Glicoproteínas E1 y E2','Proteína del core'],[
     ['Intermediario','A diferencia del VHB, el VHC produce una hebra negativa sin intermediario de ADN. ¿Qué proteína lo permite?','Copia de ARN a ARN','Polimerasa NS5B',0,'NS5B es una ARN polimerasa dependiente de ARN. El VHC copia su genoma sin pasar por un intermediario de ADN.','arn','replicacion'],
     ['Partícula madura','Tras distinguir la envoltura lipídica, queda una estructura proteica íntimamente asociada al ARN. ¿Qué la forma?','Asociación con el ARN','Nucleocápside',2,'La proteína del core rodea al ARN viral. E1 y E2 se ubican más afuera, en la envoltura lipídica.','arn','capsula'],
     ['Primer contacto','En el virión intacto, ¿qué componentes exponen los blancos de anticuerpos que impiden la unión y la fusión?','Contacto con la célula','Entrada por E1 y E2',1,'E1 y E2 forman el complejo de la envoltura que permite la entrada. La polimerasa actúa después, durante la replicación del ARN.','envoltura','fusion']
    ]]
  ],
  oral:['Ventana del VHC','A las tres semanas de una exposición, el anti-VHC es negativo y el ARN positivo. Comparalo con el perfil de una infección resuelta. ¿Qué diferencia temporal los explica?','Hay infección actual compatible con el período ventana. El ARN puede detectarse a las 1–2 semanas y los anticuerpos suelen tardar 8–11. Tras la resolución, el ARN se vuelve indetectable y el anti-VHC suele persistir.','reloj','arn']
 },
 'vih-1':{
  subtitulo:'Retroviridae · Lentivirus · dos copias de ARN',
  fuentes:[
   ['Argentina · Algoritmo perinatal 2025, pág. 19','https://www.argentina.gob.ar/sites/default/files/06-25-algoritmos_vih_sifilis_hepatitis_b_y_chagas_2025.pdf#page=19'],
   ['Universidad de Washington · Pruebas de VIH','https://www.hiv.uw.edu/go/screening-diagnosis/diagnostic-testing/core-concept/all'],
   ['NIH · Ciclo del VIH','https://hivinfo.nih.gov/understanding-hiv/fact-sheets/hiv-life-cycle'],
   ['Viruses · Genes y proteínas del VIH','https://pmc.ncbi.nlm.nih.gov/articles/PMC11599013/']
  ],
  ejes:[
   ['Diagnóstico','Cambiá el escenario','¿Qué paso resuelve la duda en este caso?',
    ['Tamizaje combinado de 4.ª generación','Detección de material genético viral','Estudio suplementario del reactivo'],[
     ['Consulta pediátrica','A los dos meses, un bebé expuesto tiene anticuerpos anti-VIH y un estudio virológico negativo al nacer. ¿Qué estudio corresponde ahora?','La IgG cruza la placenta','Prueba virológica',1,'Antes de los 18 meses pueden persistir anticuerpos maternos. Se busca material genético del virus y un positivo se confirma en otra muestra independiente.','placenta','pcr'],
     ['Control de ingreso','En un adulto sin pruebas previas ni exposición reciente conocida, interesa cubrir ambos tipos de VIH y acortar la ventana.','p24 y anticuerpos','Tamizaje combinado',0,'El ensayo de cuarta generación combina antígeno p24 del VIH-1 y anticuerpos contra VIH-1 y VIH-2. La detección de p24 acorta la ventana diagnóstica.','sangre','test'],
     ['Primer informe','En un adulto, el ensayo combinado de antígeno y anticuerpos resulta reactivo. ¿Qué corresponde antes de dar un diagnóstico definitivo?','Resultado preliminar','Estudio confirmatorio',2,'La reactividad inicial es preliminar. En el esquema de la cursada se usa otro ensayo diferente y se evalúa la carga viral si ambos son reactivos. Una discordancia requiere estudio adicional.','test','analisis']
    ]],
   ['Genes','Cambiá el producto','¿De qué gen del VIH-1 deriva este producto?',
    ['gag','pol','env'],[
     ['Tamizaje precoz','Un ensayo de cuarta generación detecta una proteína de la cápside del VIH-1 antes de la seroconversión.','Proteínas internas','gag',0,'El precursor Gag origina p17 de la matriz y p24 de la cápside. La p24 también es el antígeno buscado en el tamizaje de cuarta generación.','proteina','capsula'],
     ['Reconocimiento','Un precursor da dos productos, uno reconoce CD4 y un correceptor, el otro permite la fusión. ¿A qué gen corresponden?','gp120 y gp41','env',2,'De env deriva gp160. La gp120 reconoce CD4 y un correceptor, CCR5 en variantes R5 o CXCR4 en X4. La gp41 media la fusión.','receptor','fusion'],
     ['Tres funciones','La copia del genoma, la formación del provirus y la maduración dependen de enzimas de una misma región.','Tres enzimas virales','pol',1,'El gen pol codifica la transcriptasa reversa, que genera ADN, la integrasa, que lo incorpora al cromosoma, y la proteasa, que procesa poliproteínas durante la maduración.','adn','proteina']
    ]],
   ['Ciclo','Cambiá la etapa','¿Qué enzima del VIH-1 explica el cambio observado?',
    ['Integrasa','Proteasa','Transcriptasa reversa'],[
     ['Primera etapa','Antes de formarse el provirus, ¿qué enzima explica que el genoma cambie de ácido nucleico?','Retrotranscripción','ADN viral',2,'La transcriptasa reversa copia el ARN a ADN. El ADN de doble cadena será el sustrato que la integrasa incorpore al genoma celular.','arn','adn'],
     ['Persistencia','Pese a la supresión de la viremia persisten copias virales unidas al ADN cromosómico. ¿Qué enzima estableció esa unión?','Integración cromosómica','Provirus',0,'La integrasa incorpora el ADN viral al genoma celular. El provirus puede persistir aun cuando la carga viral plasmática sea indetectable.','nucleo','latencia'],
     ['Partícula inmadura','Tras el ensamblaje, p24 sigue formando parte de un precursor. ¿Qué enzima debe liberarla para que se reorganice la cápside?','Corte de precursores','Maduración',1,'La proteasa libera los productos de Gag y Gag-Pol. Su procesamiento permite que la partícula adquiera su estructura madura.','salida','virus']
    ]]
  ],
  oral:['Seguimiento perinatal','Un recién nacido expuesto tiene anticuerpos y carga viral negativa a las 48 h. Sin lactancia ni nuevas exposiciones, ¿cómo lo interpretás y qué controles siguen en Argentina?','Puede haber IgG materna y un negativo inicial no excluye infección. El algoritmo de 2025 indica controles virológicos a los 14–21 días, 6–8 y 12–16 semanas. Un positivo requiere otra muestra. Después de los 18 meses se usa serología de cuarta generación.','bebe','calendario']
 },
 'vih-2':{
  subtitulo:'Retroviridae · Lentivirus · predominio en África occidental',
  fuentes:[
   ['NIH · Particularidades del VIH-2','https://clinicalinfo.hiv.gov/en/guidelines/hiv-clinical-guidelines-adult-and-adolescent-arv/special-populations-hiv-2-infection'],
   ['Universidad de Washington · VIH-2','https://www.hiv.uw.edu/go/key-populations/hiv-2/core-concept/all'],
   ['Universidad de Washington · Diagnóstico de VIH','https://www.hiv.uw.edu/go/screening-diagnosis/diagnostic-testing/core-concept/all'],
   ['Frontiers in Immunology · Diferencias moleculares','https://pmc.ncbi.nlm.nih.gov/articles/PMC13133047/']
  ],
  ejes:[
   ['Pruebas','Cambiá la evidencia','¿Qué interpretación del resultado inicial reactivo se sostiene?',
    ['Se confirma VIH-1','Falta diferenciar el tipo','Se confirma VIH-2'],[
     ['Primer informe','Tamizaje combinado reactivo y ARN de VIH-1 indetectable en una persona de África occidental. Falta la prueba suplementaria.','Ensayo para un solo tipo','Tipo por determinar',1,'Una prueba dirigida al ARN de VIH-1 no descarta VIH-2. Hace falta un estudio que diferencie los dos tipos. El lugar de exposición solo orienta.','arn','test'],
     ['Segundo informe','El ensayo suplementario identifica anticuerpos solo contra VIH-2. Su ARN plasmático es indetectable sin tratamiento.','Anticuerpos específicos','VIH-2 confirmado',2,'En este contexto, la serología específica confirma VIH-2. Algunas personas tienen ARN plasmático indetectable aun sin tratamiento.','anticuerpo','analisis'],
     ['Tercer informe','Pese al antecedente de residencia en África occidental, el ensayo suplementario reconoce solo VIH-1 y hay ARN de ese tipo.','Concordancia de pruebas','VIH-1 confirmado',0,'Los dos resultados respaldan el diagnóstico de VIH-1. El tamizaje combinado inicial podía reaccionar frente a cualquiera de los dos tipos.','muestra','arn']
    ]],
   ['Comparación','Cambiá la característica','¿A qué lentivirus humano corresponde esta descripción?',
    ['VIH-2','Ambos tipos','VIH-1'],[
     ['Historia natural','En comparación con el otro tipo, presenta menor viremia media y un intervalo más largo hasta la inmunodeficiencia sin tratamiento.','Descenso lento de CD4','Curso típico del VIH-2',0,'En el VIH-2 suele pasar más tiempo hasta el sida. También puede producir inmunodeficiencia avanzada. El ritmo por sí solo no identifica el tipo.','reloj','linfocito'],
     ['Epidemiología','En una serie representativa de infecciones a escala mundial, ¿qué tipo explicaría la mayoría de los casos?','Predominio mundial','VIH-1',2,'El VIH-1 predomina globalmente. El VIH-2 se concentra en África occidental y también circula en otras regiones.','personaje','virus'],
     ['Caso pediátrico','En un niño se confirma infección perinatal con descenso progresivo de CD4. No hay tipificación. ¿Qué tipos podrían explicar ambos datos?','Comparten vías','VIH-1 y VIH-2',1,'Ambos tipos comparten vías de transmisión. En promedio, la transmisión sexual y perinatal del VIH-2 es menos frecuente, pero sigue siendo posible.','sangre','placenta']
    ]],
   ['Proteínas','Cambiá la pista molecular','¿Qué proteína del VIH encaja con esta pista?',
    ['Vpu','p26','Vpx'],[
     ['Equivalencia','Se busca el equivalente funcional de la p24 del VIH-1 entre los productos de gag del VIH-2.','Producto de gag','Cápside p26',1,'La proteína principal de la cápside del VIH-2 se denomina p26. En el VIH-1, la proteína equivalente es p24.','capsula','proteina'],
     ['Genoma A','De las tres proteínas, ¿cuál es accesoria, está presente en VIH-2 y falta en el tipo predominante a escala mundial?','Gen vpx','Proteína Vpx',2,'El VIH-2 codifica Vpx. Si el examen pide los genes principales compartidos por los dos tipos, recordá gag, pol y env.','adn','proteina'],
     ['Genoma B','¿Qué proteína accesoria está presente en el tipo predominante a escala mundial y falta en el que suele progresar más lentamente?','Gen vpu','Proteína Vpu',0,'Vpu es propia del VIH-1 en esta comparación. El VIH-2 carece de vpu y posee vpx. Los nombres parecidos corresponden a proteínas diferentes.','adn','proteina']
    ]]
  ],
  oral:['Dos lentivirus','Ante anticuerpos específicos confirmados para VIH-2 y ARN plasmático indetectable, ¿descartás infección? Relacioná viremia, genoma del virión y persistencia celular.','La viremia del VIH-2 puede ser indetectable aun sin tratamiento. Como en VIH-1, el virión lleva dos copias de ARN. La transcriptasa reversa genera ADN y la integrasa lo incorpora al cromosoma como provirus, que puede persistir en las células.','arn','adn']
 }
};
