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
     ['Ictericia reciente','Fiebre e ictericia, sin vacuna reciente. Anti-VHA total e IgM anti-VHA positivos.','IgM específica','Hepatitis A aguda',1,'Ante síntomas compatibles, la IgM sugiere una infección reciente. El anti-VHA total por sí solo no permite fecharla.','fiebre','igm'],
     ['Control de rutina','Sin síntomas. Anti-VHA total positivo e IgM negativa.','Persiste la IgG','Inmunidad previa',0,'La IgG persiste tras la vacunación o una infección resuelta. Este perfil por sí solo no distingue cuál de las dos ocurrió.','analisis','igg'],
     ['Sin antecedentes','Sin exposición reciente ni vacunación. Anti-VHA total e IgM negativos.','Sin anticuerpos','Susceptibilidad',2,'El anti-VHA total incluye IgG e IgM. Si ambas faltan, no hay evidencia serológica de protección.','muestra','anticuerpo']
    ]],
   ['Recorrido','Cambiá el lugar','¿Qué característica del VHA explica lo que sucede ahí?',
    ['Cápside sin envoltura','Membrana del huésped','ARN traducible en el citoplasma'],[
     ['Materia fecal','El virus llega al intestino por la bilis y se elimina al ambiente.','Pérdida de la membrana','Partícula desnuda',0,'La bilis retira la membrana que recubre al virus. La partícula desnuda resiste en el ambiente y favorece la transmisión fecal-oral.','heces','capsula'],
     ['Hepatocito','El genoma viral recién liberado en la célula ya puede dirigir la síntesis de proteínas.','ARN de sentido positivo','Síntesis de poliproteína',2,'El ARN monocatenario positivo del VHA funciona como mensajero. La traducción produce una poliproteína que luego se procesa.','higado','arn'],
     ['Sangre','En la circulación, la cápside está cubierta por lípidos sin espículas virales propias.','Membrana celular','VHA cuasienvuelto',1,'El VHA circula con una membrana derivada de la célula. Por eso su aspecto en sangre difiere del de la partícula que se elimina por heces.','sangre','envoltura']
    ]],
   ['Clínica','Cambiá la presentación','¿Qué curso clínico del VHA encaja mejor?',
    ['Hepatitis ictérica','Curso bifásico','Infección asintomática'],[
     ['Jardín de infantes','En un brote se confirma infección en un niño de 4 años que siguió jugando sin molestias ni ictericia.','Infección inadvertida','Curso asintomático',2,'En menores de seis años predominan las infecciones sin síntomas. Aun así, el niño puede eliminar virus en las heces.','bebe','heces'],
     ['Reaparición','Tras mejorar, vuelven el malestar y la elevación de transaminasas unas semanas después.','Recaída tras la mejoría','Curso bifásico',1,'El VHA puede causar una segunda fase de síntomas. Una recaída durante la convalecencia no implica hepatitis crónica.','calendario','reloj'],
     ['Adulto sintomático','Al malestar y las náuseas se suman orina oscura y color amarillo de las escleróticas.','Aumenta la bilirrubina','Ictericia',0,'En los adultos es más frecuente el cuadro sintomático. La ictericia aparece en varias hepatitis, por lo que se requieren marcadores específicos.','orina','ojo']
    ]]
  ],
  oral:['Contagio temprano','¿Cómo puede iniciar un brote de hepatitis A alguien que todavía se siente bien?','La eliminación fecal de VHA alcanza su máximo una o dos semanas antes de los síntomas. El virus puede pasar de las manos al agua o los alimentos y llegar a otra persona por vía oral.','reloj','manoBoca']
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
   ['Inmunidad','Cambiá los anticuerpos','Con HBsAg negativo, ¿qué explica el resto del panel?',
    ['Infección resuelta','Respuesta a la vacuna','Susceptibilidad'],[
     ['Personal de salud','Seis semanas tras completar el esquema. HBsAg y anti-HBc total negativos. Anti-HBs de 44 mUI/mL.','Reconoce la superficie','Inmunidad por vacuna',1,'La vacuna aporta HBsAg, por eso induce anti-HBs sin anti-HBc. Un anti-HBs de al menos 10 mUI/mL a los 1–2 meses del esquema completo indica respuesta protectora.','vacuna','anticuerpo'],
     ['Dos anticuerpos','HBsAg negativo, anti-HBs y anti-HBc total positivos. IgM anti-HBc negativa.','Hubo contacto con VHB','Infección resuelta',0,'El anti-HBc registra la infección natural. La desaparición de HBsAg junto con la presencia de anti-HBs orienta a recuperación.','igg','memoria'],
     ['Panel negativo','Sin vacunación ni exposición reciente. HBsAg, anti-HBc total y anti-HBs negativos.','Sin marcadores de VHB','Susceptibilidad',2,'No se detectan antígeno de superficie ni anticuerpos contra la superficie o la cápside. Los antecedentes ayudan a interpretar el panel.','muestra','analisis']
    ]],
   ['Fases','Cambiá el momento','Con anti-HBc total positivo y anti-HBs negativo, ¿en qué fase está?',
    ['Infección aguda inicial','Infección crónica','Ventana serológica'],[
     ['Primer episodio','Tras una exposición reciente aparece ictericia. HBsAg positivo e IgM anti-HBc positiva.','Aparece IgM anti-HBc','Fase aguda',0,'HBsAg indica infección actual. La IgM anti-HBc con este antecedente orienta a fase aguda, aunque también puede reaparecer en una reagudización.','higado','igm'],
     ['En recuperación','El HBsAg ya se negativizó. Persiste la IgM anti-HBc y todavía no aparece anti-HBs.','Faltan HBsAg y anti-HBs','Ventana serológica',2,'Entre la pérdida de HBsAg y la aparición de anti-HBs, la IgM anti-HBc permite reconocer la infección reciente. Un anti-HBc total aislado admite otras causas.','reloj','igm'],
     ['Control a los 7 meses','HBsAg positivo al inicio y de forma persistente durante siete meses. IgM anti-HBc negativa.','HBsAg durante ≥6 meses','Infección crónica',1,'La persistencia de HBsAg durante al menos seis meses establece cronicidad. El anti-HBc total suele persistir y su fracción IgM suele desaparecer.','calendario','antigeno']
    ]],
   ['Genoma','Cambiá la función','¿Qué región del VHB codifica el producto que cumple esta función?',
    ['Pre-S/S','Pre-C/C','P'],[
     ['Copia del genoma','El virión contiene ADN parcialmente bicatenario. ¿Qué región codifica la enzima que copia ARN a ADN?','Retrotranscripción','Polimerasa de P',2,'El VHB usa un ARN pregenómico como intermediario. La polimerasa codificada por P tiene actividad de transcriptasa reversa.','arn','adn'],
     ['Superficie','Se detecta la proteína de la envoltura que también se utiliza como antígeno vacunal.','Proteínas de superficie','HBsAg de pre-S/S',0,'La región pre-S/S codifica proteínas de superficie. HBsAg es el antígeno y anti-HBs es el anticuerpo que lo reconoce.','envoltura','vacuna'],
     ['Cápside y secreción','Se comparan la proteína que forma la cápside y el antígeno e secretado.','Un origen relacionado','HBcAg y HBeAg de pre-C/C',1,'La región C codifica HBcAg. El precursor que incluye pre-C se procesa y origina HBeAg. Su presencia suele asociarse con replicación activa.','capsula','antigeno']
    ]]
  ],
  oral:['Replicación y lesión','¿Por qué un HBeAg negativo no basta para descartar replicación en alguien con VHB crónico?','Puede persistir replicación con HBeAg negativo. La cantidad de ADN del VHB en sangre refleja la actividad viral. La ALT informa sobre la lesión de los hepatocitos.','adn','higado']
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
   ['Diagnóstico','Cambiá el resultado del ARN','El anti-VHC es reactivo. ¿Qué podés concluir?',
    ['Hay infección actual','Falta otro marcador','Sin evidencia de infección actual'],[
     ['ARN indetectable','El anti-VHC sigue positivo, pero el ARN en plasma es indetectable. No hubo exposición reciente.','Persiste el anticuerpo','Sin viremia detectable',2,'El anti-VHC puede persistir tras la curación o ser un falso reactivo. El ARN indetectable indica que no se demuestra infección actual en esa muestra.','anticuerpo','analisis'],
     ['ARN detectable','Se detecta ARN viral en la misma muestra de plasma en la que reaccionó el anti-VHC.','Hay ARN circulante','Infección actual',0,'Detectar ARN del VHC demuestra infección actual. Este resultado aislado no distingue una infección aguda de una crónica.','arn','sangre'],
     ['ARN pendiente','Solo está disponible el resultado del inmunoensayo de anticuerpos.','Falta el marcador directo','Viremia por definir',1,'El anticuerpo puede reflejar una infección actual o pasada. La detección del ARN por una prueba molecular permite distinguirlas.','test','pcr']
    ]],
   ['Daño','Cambiá el tejido afectado','¿Qué proceso conecta el VHC crónico con la lesión?',
    ['Fibrosis por daño persistente','Depósito de inmunocomplejos','Proliferación de linfocitos B'],[
     ['Piel y riñón','Aparecen púrpura palpable, artralgias y sangre en orina. Se detectan crioglobulinas mixtas.','Depósitos en vasos','Vasculitis y daño renal',1,'En la crioglobulinemia mixta, los complejos antígeno-anticuerpo activan el complemento y lesionan vasos pequeños y glomérulos. Es hipersensibilidad de tipo III.','piel','rinon'],
     ['Hígado','Tras años de inflamación, el hígado presenta tabiques de tejido cicatricial y nódulos de regeneración.','Reparación repetida','Cirrosis',0,'La lesión y la reparación repetidas favorecen el depósito de colágeno. La cirrosis aumenta el riesgo de carcinoma hepatocelular.','inflamacion','higado'],
     ['Ganglio','En una persona con VHC crónico se diagnostica un linfoma de células B.','Estimulación antigénica','Expansión clonal B',2,'La exposición persistente a antígenos virales puede estimular clones de linfocitos B. El VHC se asocia con ciertos linfomas de células B.','ganglio','linfocito']
    ]],
   ['Proteínas','Cambiá la tarea viral','¿Qué componente del VHC cumple esa función?',
    ['Polimerasa NS5B','Glicoproteínas E1 y E2','Proteína del core'],[
     ['Copiar el genoma','Un ARN de sentido positivo sirve de molde para un intermediario de ARN negativo.','Copia de ARN a ARN','Polimerasa NS5B',0,'NS5B es una ARN polimerasa dependiente de ARN. El VHC copia su genoma sin pasar por un intermediario de ADN.','arn','replicacion'],
     ['Empaquetar el ARN','Una proteína estructural se asocia al genoma por dentro de la envoltura.','Asociación con el ARN','Nucleocápside',2,'La proteína del core rodea al ARN viral. E1 y E2 se ubican más afuera, en la envoltura lipídica.','arn','capsula'],
     ['Entrar al hepatocito','Las proteínas expuestas en la superficie del virión participan en la unión y la fusión.','Contacto con la célula','Entrada por E1 y E2',1,'E1 y E2 forman el complejo de la envoltura que permite la entrada. La polimerasa actúa después, durante la replicación del ARN.','envoltura','fusion']
    ]]
  ],
  oral:['Ventana del VHC','Tras una exposición reciente a sangre, ¿por qué un anti-VHC negativo puede ser engañoso?','El ARN suele detectarse una o dos semanas después de la exposición. Los anticuerpos tardan varias semanas más. Durante esa ventana puede haber ARN circulante con anti-VHC negativo.','reloj','arn']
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
    ['Tamizaje de cuarta generación','Detección directa del virus','Confirmación del tamizaje'],[
     ['Lactante expuesto','A los dos meses de vida tiene anticuerpos contra el VIH. La madre vive con VIH-1.','La IgG cruza la placenta','Prueba virológica',1,'Antes de los 18 meses pueden persistir anticuerpos maternos. Se busca material genético del virus y un positivo se confirma en otra muestra independiente.','placenta','pcr'],
     ['Adulto sin estudios','Se inicia el estudio en una persona adulta sin exposición reciente conocida.','p24 y anticuerpos','Tamizaje combinado',0,'El ensayo de cuarta generación combina antígeno p24 del VIH-1 y anticuerpos contra VIH-1 y VIH-2. La detección de p24 acorta la ventana diagnóstica.','sangre','test'],
     ['Tamizaje reactivo','El primer tamizaje de cuarta generación fue reactivo. Se pregunta por el esquema de la cursada.','Resultado preliminar','Estudio confirmatorio',2,'En el esquema docente sigue un segundo ensayo diferente. Si ambos son reactivos se estudia la carga viral. Si discrepan se evalúa otra muestra.','test','analisis']
    ]],
   ['Genes','Cambiá el producto','¿De qué gen del VIH-1 deriva este producto?',
    ['gag','pol','env'],[
     ['Matriz y cápside','Señalá el gen que aporta p17, debajo de la envoltura, y p24, alrededor del material genético.','Proteínas internas','gag',0,'El precursor Gag origina p17 de la matriz y p24 de la cápside. La p24 también es el antígeno buscado en el tamizaje de cuarta generación.','proteina','capsula'],
     ['Unión y fusión','El precursor gp160 se divide en dos glicoproteínas. Una reconoce receptores y la otra fusiona membranas.','gp120 y gp41','env',2,'De env deriva gp160. La gp120 reconoce CD4 y un correceptor, CCR5 en variantes R5 o CXCR4 en X4. La gp41 media la fusión.','receptor','fusion'],
     ['Enzimas virales','Buscá el origen común de las enzimas que permiten retrotranscripción, integración y maduración.','Tres enzimas virales','pol',1,'La región pol codifica transcriptasa reversa, integrasa y proteasa. Si el parcial pide las tres enzimas, las tres corresponden a este gen.','adn','proteina']
    ]],
   ['Ciclo','Cambiá la etapa','¿Qué enzima del VIH-1 explica el cambio observado?',
    ['Integrasa','Proteasa','Transcriptasa reversa'],[
     ['Tras la entrada','El virus aporta dos copias de ARN de sentido positivo. Aparece ADN viral de doble cadena.','Retrotranscripción','ADN viral',2,'La transcriptasa reversa copia el ARN a ADN. El ADN de doble cadena será el sustrato que la integrasa incorpore al genoma celular.','arn','adn'],
     ['En el núcleo','El ADN del VIH queda incorporado al cromosoma de un linfocito CD4.','Integración cromosómica','Provirus',0,'La integrasa incorpora el ADN viral al genoma celular. El provirus puede persistir aun cuando la carga viral plasmática sea indetectable.','nucleo','latencia'],
     ['Durante la salida','La partícula recién formada reorganiza su interior al cortarse las poliproteínas Gag y Gag-Pol.','Corte de precursores','Maduración',1,'La proteasa libera los productos de Gag y Gag-Pol. Su procesamiento permite que la partícula adquiera su estructura madura.','salida','virus']
    ]]
  ],
  oral:['Seguimiento perinatal','En Argentina, ¿qué controles siguen a la exposición perinatal al VIH sin lactancia ni nuevas exposiciones?','El algoritmo de 2025 incluye controles virológicos a las 48–72 horas, 14–21 días, 6–8 y 12–16 semanas. Un negativo inicial no cierra el seguimiento. Desde los 18 meses se evalúa con serología de cuarta generación.','bebe','calendario']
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
   ['Pruebas','Cambiá la evidencia','Tras un tamizaje reactivo, ¿qué interpretación se sostiene?',
    ['Se confirma VIH-1','Falta diferenciar el tipo','Se confirma VIH-2'],[
     ['Solo se buscó VIH-1','El ARN de VIH-1 es indetectable. Hay antecedente epidemiológico de exposición en África occidental.','Ensayo para un solo tipo','Tipo por determinar',1,'Una prueba dirigida al ARN de VIH-1 no descarta VIH-2. Hace falta un estudio que diferencie los dos tipos. El lugar de exposición solo orienta.','arn','test'],
     ['Pruebas discordantes','La prueba suplementaria de diferenciación es positiva solo para VIH-2. Su ARN plasmático es indetectable.','Anticuerpos específicos','VIH-2 confirmado',2,'En este contexto, la serología específica confirma VIH-2. Algunas personas tienen ARN plasmático indetectable aun sin tratamiento.','anticuerpo','analisis'],
     ['Pruebas concordantes','La diferenciación es positiva solo para VIH-1 y se detecta ARN de VIH-1 en plasma.','Concordancia de pruebas','VIH-1 confirmado',0,'Los dos resultados respaldan el diagnóstico de VIH-1. El tamizaje combinado inicial podía reaccionar frente a cualquiera de los dos tipos.','muestra','arn']
    ]],
   ['Comparación','Cambiá la característica','¿A qué lentivirus humano corresponde esta descripción?',
    ['VIH-2','Ambos tipos','VIH-1'],[
     ['Evolución más lenta','En promedio, la viremia es menor y la caída de linfocitos CD4 tarda más que en el otro tipo.','Descenso lento de CD4','Curso típico del VIH-2',0,'En el VIH-2 suele pasar más tiempo hasta el sida. También puede producir inmunodeficiencia avanzada. El ritmo por sí solo no identifica el tipo.','reloj','linfocito'],
     ['Distribución mundial','Es el tipo responsable de la gran mayoría de las infecciones por VIH a escala mundial.','Predominio mundial','VIH-1',2,'El VIH-1 predomina globalmente. El VIH-2 se concentra en África occidental y también circula en otras regiones.','personaje','virus'],
     ['Transmisión','Existe transmisión sexual, por sangre y por vía perinatal. El virus puede causar sida.','Comparten vías','VIH-1 y VIH-2',1,'Ambos tipos comparten vías de transmisión. En promedio, la transmisión sexual y perinatal del VIH-2 es menos frecuente, pero sigue siendo posible.','sangre','placenta']
    ]],
   ['Proteínas','Cambiá la pista molecular','¿Qué proteína del VIH encaja con esta pista?',
    ['Vpu','p26','Vpx'],[
     ['Cápside del VIH-2','Se compara la proteína que rodea el material genético del VIH-2 con la p24 del VIH-1.','Producto de gag','Cápside p26',1,'La proteína principal de la cápside del VIH-2 se denomina p26. En el VIH-1, la proteína equivalente es p24.','capsula','proteina'],
     ['Accesoria del VIH-2','La proteína procede de un gen accesorio característico del VIH-2 que falta en VIH-1.','Gen vpx','Proteína Vpx',2,'El VIH-2 codifica Vpx. Si el examen pide los genes principales compartidos por los dos tipos, recordá gag, pol y env.','adn','proteina'],
     ['Accesoria del VIH-1','La proteína procede de un gen accesorio del VIH-1 ausente en el VIH-2.','Gen vpu','Proteína Vpu',0,'Vpu es propia del VIH-1 en esta comparación. El VIH-2 carece de vpu y posee vpx. Los nombres parecidos corresponden a proteínas diferentes.','adn','proteina']
    ]]
  ],
  oral:['Dos lentivirus','¿Qué tienen en común el VIH-1 y el VIH-2 que explica su persistencia dentro de la célula?','Son retrovirus del género Lentivirus. El virión lleva dos copias de ARN. La transcriptasa reversa genera ADN y la integrasa lo incorpora al genoma celular como provirus.','arn','adn']
 }
};
