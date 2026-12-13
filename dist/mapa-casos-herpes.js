// Banco de Microbiología, UNLP, segundo parcial, pp. 34–37, preguntas 55–61.
// Los casos hacen variar una condición. Los perfiles serológicos son típicos.
const estructura=['ICTV · estructura y genoma','https://ictv.global/report/chapter/orthoherpesviridae/orthoherpesviridae'];
const genital=['CDC · herpes genital y neonatal','https://www.cdc.gov/std/treatment-guidelines/herpes.htm'];
const ocular=['Manual MSD · queratitis herpética','https://www.msdmanuals.com/professional/eye-disorders/corneal-disorders/herpes-simplex-keratitis'];
const neuro=['Infección y latencia neuronal','https://pmc.ncbi.nlm.nih.gov/articles/PMC4635449/'];
const roseola=['Manual MSD · roséola infantil','https://www.msdmanuals.com/professional/pediatrics/common-viral-infections-in-infants-and-children/roseola-infantum'];
export const cursos={
 'herpes-simple-1':{
  subtitulo:'VHS-1 · Alfaherpesvirus · Simplexvirus',
  fuentes:[estructura,neuro,ocular,['Expresión génica del VHS-1','https://pmc.ncbi.nlm.nih.gov/articles/PMC10892140/']],
  ejes:[
   ['Genes','Cambiá el momento del ciclo productivo','¿Qué grupo de genes explica el efecto?',
    ['Beta · tempranos','Gamma · tardíos','Alfa · inmediatos tempranos'],[
     ['Regulación','VP16 llega en el virión. ¿Qué genes activa antes de que se sinteticen las enzimas que copian el ADN viral?','Regulación por VP16','Genes alfa',2,'VP16 llega con el virión y actúa junto a factores celulares. Las proteínas alfa regulan la expresión de los genes siguientes.','proteina','nucleo'],
     ['Fase enzimática','La transcripción reguladora inicial ya ocurrió. Se producen las enzimas necesarias para duplicar el genoma nuclear.','Síntesis de enzimas','Genes beta',0,'Los genes beta codifican parte de la maquinaria que copia el ADN viral en el núcleo. Los alfa preparan esa etapa.','adn','replicacion'],
     ['Fase estructural','Tras aumentar las copias del genoma, predominan los productos que formarán el armazón de la partícula.','Piezas del virión','Genes gamma',1,'La expresión tardía aporta proteínas estructurales. La síntesis de muchas de ellas aumenta después de la replicación del ADN.','capsula','envoltura']
    ]],
   ['Latencia','Cambiá la dirección del recorrido','¿Qué proceso ocurre en la neurona sensitiva?',
    ['Transporte retrógrado','Latencia neuronal','Transporte anterógrado'],[
     ['Intervalo','En el trigémino persiste ADN episómico con expresión restringida meses después de la cicatrización.','Persistencia nuclear','Latencia neuronal',1,'El genoma queda en el núcleo como ADN episómico con expresión restringida. Que desaparezca la lesión no implica que se haya eliminado el virus.','nervio','latencia'],
     ['Primoinfección','Luego de la gingivoestomatitis, ¿qué transporte conecta el sitio inicial de replicación con el futuro reservorio?','Hacia el ganglio','Transporte retrógrado',0,'El desplazamiento hacia el soma neuronal permite que el virus alcance el ganglio sensitivo y establezca la latencia.','boca','nervio'],
     ['Recidiva','Sin nueva exposición, el brote se repite en el mismo sector del labio. ¿Qué trayecto explica el regreso a ese territorio?','Regreso al epitelio','Transporte anterógrado',2,'El virus vuelve por el axón a la región inervada. Allí puede replicarse y producir una nueva lesión sin una segunda exposición.','nervio','piel']
    ]],
   ['Lesiones','Cambiá el tejido afectado','¿Qué manifestación del VHS-1 reconocés?',
    ['Queratitis epitelial','Gingivoestomatitis','Herpes labial recurrente'],[
     ['Ojo rojo','Hay dolor y fotofobia. El fondo de ojo es normal y la fluoresceína revela una lesión ramificada con extremos abultados.','Úlcera dendrítica','Queratitis epitelial',0,'La lesión dendrítica se dibuja en la córnea. Es una pista clásica del herpes simple ocular y se distingue de la retinitis por CMV.','ojo','ulcera'],
     ['Brote focal','Tras un período sin lesiones reaparecen parestesias y luego vesículas agrupadas en el borde del labio, sin gingivitis.','Reactivación local','Herpes labial',2,'El pródromo y la recurrencia en un territorio limitado encajan con la reactivación de una infección sensitiva previa.','nervio','boca'],
     ['Infancia','Un niño febril rechaza el alimento. Tiene encías friables y numerosas erosiones dolorosas en la boca, sin lesiones en pies ni manos.','Daño de mucosa oral','Gingivoestomatitis',1,'La primoinfección oral sintomática puede comprometer encías y varias zonas de la mucosa. Las vesículas se rompen y dejan úlceras.','fiebre','boca']
    ]]
  ],
  oral:['Del virión al núcleo','Un compañero ubica a VP16 dentro de la cápside y dice que recién aparece al copiarse el ADN. Corregí ambas ideas y ordená la expresión de los genes del VHS.','La cápside contiene ADN bicatenario lineal. VP16 llega en el tegumento, entre cápside y envoltura. Activa genes alfa reguladores, luego se expresan los beta que aportan enzimas de replicación y los gamma que aportan componentes estructurales.','adn','envoltura']
 },
 'herpes-simple-2':{
  subtitulo:'VHS-2 · Alfaherpesvirus · Simplexvirus',
  fuentes:[genital,['OMS · herpes simple','https://www.who.int/news-room/fact-sheets/detail/herpes-simplex-virus'],['Latencia sacra y eliminación genital','https://pmc.ncbi.nlm.nih.gov/articles/PMC4771215/']],
  ejes:[
   ['Persistencia','Cambiá la actividad viral','¿Qué explica el hallazgo genital?',
    ['Eliminación sin síntomas','Latencia en ganglios sacros','Recurrencia clínica'],[
     ['Entre consultas','Tras curarse las úlceras, un estudio molecular de mucosa genital detecta VHS-2 en un día sin lesiones ni dolor.','Reactivación subclínica','Eliminación asintomática',0,'El virus puede llegar a la mucosa sin causar lesiones visibles. Por eso existe posibilidad de transmisión entre brotes.','muestra','salida'],
     ['Sin nueva exposición','Meses después del primer episodio vuelven las parestesias, luego vesículas y úlceras en la misma región genital.','Retorno al epitelio','Recurrencia clínica',2,'La reactivación en una neurona sensitiva puede causar lesiones en su territorio. No hace falta una nueva exposición sexual.','nervio','ulcera'],
     ['Tras la curación','Fuera de la mucosa queda ADN viral en el soma de neuronas sensitivas, sin formación de viriones.','Genoma persistente','Latencia sacra',1,'En el herpes genital predominan los ganglios sensitivos sacros como reservorio. Durante la latencia la expresión viral está restringida.','adn','latencia']
    ]],
   ['Diagnóstico','Cambiá la evidencia disponible','¿Qué podés concluir sobre el episodio?',
    ['No permite establecer el tipo','VHS-2 explica la lesión actual','Infección por VHS-2 de fecha incierta'],[
     ['Episodio actual','Hay úlceras genitales e IgG anti-VHS-1. El estudio molecular de una úlcera identifica solo VHS-2.','Detección directa','VHS-2 en la lesión',1,'La PCR permite identificar el tipo viral presente en la lesión. La localización genital por sí sola también sería compatible con VHS-1.','ulcera','pcr'],
     ['Control habitual','Sin síntomas, se confirma por segunda técnica la reactividad de IgG específica contra VHS-2. No hay estudios anteriores.','Respuesta persistente','Infección sin fecha',2,'La IgG confirmada indica infección por VHS-2. Persiste en el tiempo y por sí sola no indica cuándo se adquirió ni si hay eliminación viral hoy.','igg','reloj'],
     ['Primer análisis','Hay brotes previos sin tipificar. El único hallazgo de esta consulta es IgM anti-VHS reactiva.','Puede reaparecer','IgM poco específica',0,'La IgM puede detectarse en recurrencias y distingue mal los dos tipos de VHS. No demuestra una primoinfección reciente.','igm','alerta']
    ]],
   ['Parto','Cambiá la historia materna','¿Cómo interpretás el riesgo neonatal?',
    ['Menor por infección previa','Faltan datos sobre la infección','Mayor por adquisición reciente'],[
     ['Final del embarazo','Serología previa negativa para ambos tipos. Días antes del parto se documenta adquisición de VHS-2 genital.','Poca IgG transferida','Mayor riesgo neonatal',2,'Hay poco tiempo para generar y transferir anticuerpos específicos. La exposición del recién nacido durante el parto puede transmitir el virus.','embarazo','bebe'],
     ['Nuevo brote','Se confirma VHS-2 genital a término. Ya había episodios del mismo tipo documentados años antes de la gestación.','Anticuerpos maternos','Riesgo relativo menor',0,'La inmunidad específica previa reduce el riesgo respecto de la adquisición cercana al parto. La posibilidad de transmisión persiste.','placenta','anticuerpo'],
     ['Entrevista','No recuerda úlceras genitales y nunca se estudió. Se desconoce si hubo cambios en los anticuerpos durante el embarazo.','Infección inadvertida','Riesgo indeterminado',1,'La ausencia de lesiones reconocidas no establece si hubo infección. Tampoco permite saber si se adquirió cerca del parto.','embarazo','lupa']
    ]]
  ],
  oral:['Tipo y sitio','Dos personas tienen úlceras genitales idénticas. ¿Qué método distingue los dos tipos de VHS, por qué descartarías la IgM para tipificar y qué cambia en el pronóstico?','La PCR de la lesión permite tipificar. La IgM discrimina mal los tipos y puede reaparecer en recurrencias. El VHS-2 genital recidiva y se elimina sin síntomas con mayor frecuencia que el VHS-1 genital.','ulcera','calendario']
 },
 'varicela-zoster':{
  subtitulo:'VVZ · Alfaherpesvirus · Varicellovirus',
  fuentes:[['CDC · varicela y transmisión','https://www.cdc.gov/chickenpox/hcp/clinical-overview/index.html'],['CDC · clínica del zóster','https://www.cdc.gov/shingles/hcp/clinical-signs/index.html'],['CDC · pruebas para VVZ','https://www.cdc.gov/chickenpox/php/laboratories/index.html'],neuro],
  ejes:[
   ['Distribución','Cambiá la fase de la infección','¿Qué patrón esperás en la piel?',
    ['Sin lesiones por la latencia','Exantema generalizado','Vesículas en un dermatoma'],[
     ['Contacto familiar','Un niño susceptible adquiere el VVZ al tocar las lesiones de zóster de un conviviente. Es su primera infección.','Viremia','Varicela generalizada',1,'El virus llega a distintas zonas de la piel en sucesivas oleadas. En la varicela clásica coexisten máculas, pápulas, vesículas y costras.','sangre','erupcion'],
     ['Dolor torácico','Después de años sin lesiones, aparece dolor en una banda que rodea un hemitórax y respeta la línea media.','Trayecto sensitivo','Zóster localizado',2,'El dermatoma corresponde a la piel inervada por esa raíz. El dolor puede preceder a las vesículas, que suelen respetar la línea media.','nervio','piel'],
     ['Intervalo clínico','El ADN del VVZ persiste en neuronas de la raíz dorsal sin replicación productiva. ¿Qué efecto tiene ese estado en la piel?','Persistencia neuronal','Latencia sin erupción',0,'El VVZ conserva su genoma en neuronas sensitivas de las raíces dorsales o de nervios craneales. La latencia puede durar décadas.','ganglio','latencia']
    ]],
   ['Pruebas','Cambiá la pregunta clínica','¿Qué evidencia responde mejor?',
    ['PCR para VVZ en lesión','La serología disponible no define la fase','IgG específica en suero'],[
     ['Erupción atípica','Una erupción vesicular podría corresponder a VHS o VVZ. Se quiere atribuir la lesión actual a uno de ellos.','Identificación directa','PCR de la lesión',0,'La detección molecular en material vesicular o costra es la prueba preferida para confirmar varicela o zóster cuando la clínica es dudosa.','piel','pcr'],
     ['Historia incierta','En una persona asintomática sin carnet, ¿qué marcador indicaría exposición inmunizante previa sin precisar su origen?','Memoria humoral','IgG específica',2,'La IgG positiva indica anticuerpos por infección previa o vacunación. Una única determinación positiva no confirma enfermedad activa.','memoria','igg'],
     ['Primer análisis','En un adulto sin historia confiable, hay IgM reactiva durante un exantema. Se intenta fechar el primer contacto con el VVZ.','IgM en distintas fases','Fase sin definir',1,'La IgM puede aparecer tanto en la primoinfección como en una reactivación. La distribución de la erupción y el antecedente ayudan a diferenciarlas.','igm','lupa']
    ]],
   ['Complicaciones','Cambiá el territorio o la evolución','¿Qué complicación del zóster encaja mejor?',
    ['Neuralgia posherpética','Zóster diseminado','Zóster oftálmico'],[
     ['Dolor facial','Una erupción unilateral alcanza la punta de la nariz y la frente. Se suman fotofobia y dolor ocular.','Rama oftálmica V1','Zóster oftálmico',2,'La frente y la punta nasal reciben ramas del nervio oftálmico, primera división del trigémino. Su compromiso puede acompañarse de queratitis.','nervio','ojo'],
     ['Seguimiento','A los cuatro meses de un brote torácico, el roce de la ropa aún provoca ardor en la zona ya cicatrizada.','Daño sensitivo residual','Neuralgia posherpética',0,'El dolor neuropático puede persistir más de 90 días desde el inicio del exantema aun cuando la piel ya cicatrizó.','reloj','nervio'],
     ['Trasplante','Un brote comenzó en la cintura y luego aparecieron decenas de vesículas en la cara, los brazos y las piernas.','Pérdida de contención','Zóster diseminado',1,'La inmunidad celular ayuda a limitar la reactivación. Si falla, el virus puede extenderse a otras áreas de piel y comprometer vísceras.','linfocito','erupcion']
    ]]
  ],
  oral:['Dos generaciones','Un abuelo tiene vesículas dolorosas en una franja torácica. Su nieto susceptible se infecta al tocar las lesiones. Explicá por qué el patrón cutáneo puede ser distinto.','En el abuelo se reactiva el VVZ latente en un ganglio sensitivo y sigue un dermatoma. En el niño, la primoinfección causa varicela. La diseminación por sangre produce brotes generalizados con lesiones de distintas edades.','mano','erupcion']
 },
 'citomegalovirus':{
  subtitulo:'CMV · VHH-5 · Betaherpesvirus',
  fuentes:[['CDC · diagnóstico y serología','https://www.cdc.gov/cytomegalovirus/php/laboratories/index.html'],['CDC · infección congénita','https://www.cdc.gov/cytomegalovirus/hcp/clinical-overview/index.html'],['Consenso internacional · CMV y trasplante','https://pmc.ncbi.nlm.nih.gov/articles/PMC12180710/'],['NIH · enfermedad por CMV','https://clinicalinfo.hiv.gov/en/guidelines/hiv-clinical-guidelines-adult-and-adolescent-opportunistic-infections/cytomegalovirus']],
  ejes:[
   ['Recién nacido','Cambiá la muestra y la edad','¿Qué permite concluir la PCR positiva?',
    ['Origen congénito confirmado','Falta confirmar en orina','No distingue el momento de adquisición'],[
     ['Saliva · día 8','Día 8 de vida. El bebé está asintomático y recibe leche materna. Se detectó ADN de CMV solo en saliva.','Posible aporte de leche','PCR en orina a tiempo',1,'La leche materna puede aportar ADN viral a la saliva. Se confirma en orina dentro de los primeros 21 días de vida, incluso si no hay síntomas.','bebe','orina'],
     ['Orina · día 12','Un bebé con tamizaje auditivo alterado tiene PCR en orina positiva a los 12 días de vida.','Detección temprana','Infección congénita',0,'La detección del virus en orina en esa ventana confirma la infección congénita. No determina por sí sola la gravedad ni la presencia de secuelas.','orina','bebe'],
     ['Orina · día 40','A los 40 días de vida se documenta hipoacusia. La primera PCR, en orina, es positiva. No hay muestras previas.','Ventana ya superada','Origen incierto',2,'La PCR demuestra ADN viral, pero a esta edad también cabe una infección posnatal. Falta evidencia de los primeros 21 días para establecer el origen.','calendario','reloj']
    ]],
   ['Serología','Cambiá el perfil del adulto','¿Qué inferís ante un síndrome mononucleósico?',
    ['Seroconversión compatible con primoinfección','IgM insuficiente para fechar','IgG aislada indica contacto previo'],[
     ['Episodio A','Monotest negativo. El suero previo al cuadro carecía de IgG anti-CMV. Un mes después se detecta esa IgG.','Seroconversión de IgG','Primoinfección reciente',0,'La aparición de IgG específica documenta una infección primaria reciente. La IgM positiva acompañada de IgG de baja avidez también la apoya.','igg','calendario'],
     ['Episodio B','Faringitis y astenia. IgG anti-CMV reactiva, IgM negativa. No hay resultados previos ni datos de avidez.','Anticuerpo persistente','Exposición previa',2,'Una IgG aislada indica que hubo infección en algún momento. No permite atribuir al CMV el síndrome actual.','igg','memoria'],
     ['Episodio C','Un adulto con fiebre y adenopatías tiene IgM anti-CMV reactiva. No se dispone de la evolución de IgG ni de su avidez.','La IgM puede reaparecer','IgM no concluyente',1,'La IgM puede persistir o reaparecer en una infección secundaria. El cambio de IgG o su avidez, según el contexto, ayuda a interpretar el resultado.','igm','lupa']
    ]],
   ['Trasplante','Cambiá el objetivo del estudio','¿Qué evidencia responde a esa pregunta?',
    ['Antigenemia pp65','Estudio del tejido afectado','PCR cuantitativa en sangre'],[
     ['Seguimiento','Se quiere comparar entre consultas el nivel de ADN circulante aunque varíe el número de leucocitos.','Seguimiento de ADN','PCR cuantitativa',2,'La medición seriada permite comparar la evolución del ADN de CMV en sangre. Detectarlo no demuestra por sí solo daño en un órgano.','sangre','pcr'],
     ['Diarrea persistente','Se detecta ADN viral en sangre. ¿Qué estudio vincula al CMV con la lesión del colon y permite evaluar invasión local?','Daño localizado','Evidencia en tejido',1,'La histología y la inmunohistoquímica permiten relacionar el virus con la lesión de la mucosa. La carga en sangre no identifica el órgano afectado.','intestino','tejido'],
     ['Informe sin título','El informe cuenta leucocitos que expresan una proteína viral. No menciona copias de ADN ni anticuerpos del paciente.','Detección en leucocitos','Antigenemia pp65',0,'La antigenemia detecta la proteína viral pp65 en leucocitos. La PCR mide ADN y la serología estudia la respuesta de anticuerpos.','globulo','antigeno']
    ]]
  ],
  oral:['Embarazo y recién nacido','En el embarazo hubo una IgM anti-CMV reactiva. Al día 8, la saliva del bebé es positiva. ¿Qué límites tiene cada dato y cómo confirmarías el origen congénito?','La IgM puede persistir o reaparecer. La seroconversión de IgG apoya primoinfección materna. La saliva puede contener CMV de la leche. Una PCR positiva en orina dentro de los primeros 21 días confirma infección congénita.','embarazo','orina']
 },
 'herpesvirus-humano-6':{
  subtitulo:'VHH-6A y VHH-6B · Betaherpesvirus · Roseolovirus',
  fuentes:[roseola,['Roseolovirus · tropismo y receptores','https://pmc.ncbi.nlm.nih.gov/articles/PMC4753783/'],['ASTCT · VHH-6B tras el trasplante','https://pmc.ncbi.nlm.nih.gov/articles/PMC12270546/']],
  ejes:[
   ['Clínica','Cambiá el curso de la enfermedad','¿Qué cuadro asociado a VHH-6B sugiere el caso?',
    ['Encefalitis límbica','Convulsión febril simple','Roséola infantil'],[
     ['Curso de la fiebre','A los 11 meses, tras varios días con 40 °C sin foco, recupera el apetito mientras aparecen máculas rosadas en el tronco.','Exantema al ceder fiebre','Roséola infantil',2,'La secuencia típica del exantema súbito es fiebre alta seguida de erupción al bajar la temperatura. VHH-6B es su causa más frecuente.','fiebre','erupcion'],
     ['Episodio único','A los 18 meses hay una crisis generalizada de dos minutos con fiebre, sin repetición en 24 h ni signos de infección del SNC.','Fiebre en la infancia','Convulsión febril simple',1,'La fiebre puede precipitar una crisis breve. Una convulsión febril simple no implica por sí misma que el virus haya invadido el encéfalo.','fiebre','cerebro'],
     ['Trasplante','Tras recibir progenitores hematopoyéticos, una persona olvida conversaciones recientes. La resonancia muestra lesiones en ambos hipocampos.','Posible reactivación','Encefalitis límbica',0,'En este contexto, la pérdida de control inmunitario puede favorecer la reactivación de VHH-6B. El compromiso del hipocampo explica el déficit de memoria.','medula','cerebro']
    ]],
   ['Tropismo','Cambiá el roseolovirus','¿Qué receptor de entrada se asocia clásicamente?',
    ['CD134','CD4','CD46'],[
     ['Virus A','La especie que causa la mayoría de los exantemas súbitos reconoce OX40 en linfocitos T activados.','Reconocimiento de OX40','CD134',0,'CD134, también llamado OX40, es el receptor característico del VHH-6B. La expresión en células T activadas ayuda a explicar el tropismo.','linfocito','receptor'],
     ['Virus B','El VHH-6 menos ligado a roséola reconoce una proteína reguladora del complemento, ampliamente distribuida en células nucleadas.','Control del complemento','CD46',2,'CD46 se expresa en numerosos tipos celulares. VHH-6A y VHH-6B son especies distintas y tienen preferencias de entrada diferentes.','celula','receptor'],
     ['Virus C','Un roseolovirus distinto de los dos VHH-6 comparte con el VIH un receptor que caracteriza al linfocito T colaborador.','Unión a la célula T','CD4',1,'CD4 participa en la entrada del VHH-7. Que ambos virus puedan infectar linfocitos T no significa que usen el mismo receptor.','linfocito','receptor']
    ]],
   ['ADN viral','Cambiá el contexto de la detección','¿Qué interpretación del ADN de VHH-6 es más sólida?',
    ['Sospechar integración heredada','Detección sin causalidad demostrada','Encefalitis por VHH-6B respaldada'],[
     ['Sin síntomas','En un control se detecta ADN de VHH-6 en sangre. No hay cuadro clínico, cuantificación ni estudios familiares.','Persistencia posible','Causalidad incierta',1,'La PCR detecta genoma. La latencia, la integración cromosómica y la replicación activa requieren interpretaciones diferentes según el contexto.','pcr','lupa'],
     ['Dos generaciones','Una niña sana y su padre tienen, de modo estable, aproximadamente una copia del genoma viral por célula nucleada en diversos tejidos.','Genoma en cromosomas','Integración heredada',0,'El VHH-6 puede integrarse en cromosomas de la línea germinal y heredarse. Esto explica que haya abundante ADN viral sin enfermedad activa.','adn','nucleo'],
     ['Cuadro neurológico','Después de un trasplante hay amnesia aguda y ADN de VHH-6B en LCR. Se descartaron otros diagnósticos e integración heredada.','Clínica y LCR concuerdan','Encefalitis por VHH-6B',2,'La detección en líquido cefalorraquídeo respalda el diagnóstico cuando coincide con el síndrome neurológico y se han descartado explicaciones alternativas.','cerebro','pcr']
    ]]
  ],
  oral:['Del síndrome a la causa','Tras tres días de fiebre alta, un lactante mejora y aparece un exantema en tronco. ¿Qué síndrome sugerís y qué valor tiene una PCR positiva en sangre para VHH-6?','La secuencia sugiere roséola o exantema súbito, más frecuente por VHH-6B y posible por VHH-7. El ADN en sangre también puede reflejar latencia o integración heredada. Una PCR aislada no demuestra que el virus causó el cuadro.','bebe','erupcion']
 },
 'herpesvirus-humano-7':{
  subtitulo:'VHH-7 · Betaherpesvirus · Roseolovirus',
  fuentes:[roseola,['VHH-7 · persistencia y saliva','https://pmc.ncbi.nlm.nih.gov/articles/PMC7094058/'],['VHH-7 · interpretación del ADN viral','https://pmc.ncbi.nlm.nih.gov/articles/PMC12342223/'],['Roseolovirus · receptores','https://pmc.ncbi.nlm.nih.gov/articles/PMC4753783/']],
  ejes:[
   ['Recorrido','Cambiá el lugar donde se detecta el virus','¿Qué papel cumple ese sitio en el ciclo del VHH-7?',
    ['Persistencia en células T','Eliminación por saliva','Entrada mediante CD4'],[
     ['Conviviente sano','Hay replicación en el epitelio glandular de un adulto sin lesiones. ¿Cómo explicás la exposición de un niño del hogar?','Secreción oral','Eliminación por saliva',1,'La replicación en glándulas salivales favorece el paso del virus a las secreciones orales. El contacto con saliva puede transmitirlo sin enfermedad visible.','boca','gotas'],
     ['Tropismo','A diferencia del VHH-6B, este roseolovirus reconoce la molécula que identifica a los linfocitos T colaboradores.','Reconocimiento celular','Entrada mediante CD4',2,'El VHH-7 utiliza CD4 como receptor. El VHH-6B también infecta células T, pero su receptor característico es CD134.','linfocito','receptor'],
     ['Convalecencia','Tras desaparecer el exantema, queda genoma viral en células de la inmunidad adaptativa sin producción de partículas.','Latencia','Persistencia en células T',0,'El ADN puede persistir en linfocitos T CD4. La desaparición de la fiebre no demuestra que se haya eliminado el virus del organismo.','reloj','latencia']
    ]],
   ['Exantemas','Cambiá la secuencia clínica','¿Qué síndrome explica mejor la erupción?',
    ['Roséola infantil','Varicela','Herpes labial'],[
     ['Caso A','Un niño recupera el buen ánimo al normalizarse la temperatura. Coincide con máculas rosadas en tronco, sin vesículas.','Exantema tras la fiebre','Roséola infantil',0,'El VHH-7 puede producir exantema súbito, aunque el VHH-6B es más frecuente. La secuencia orienta al síndrome sin identificar la especie.','fiebre','erupcion'],
     ['Caso B','Hay ADN de VHH-7 en saliva, pero la lesión es un grupo de vesículas que reaparece en el borde labial tras un hormigueo.','Recurrencia localizada','Herpes labial',2,'Un brote focal recurrente en el borde labial orienta a herpes simple. La eliminación de VHH-7 en saliva no explica por sí sola esa lesión.','boca','ulcera'],
     ['Caso C','Pese a una IgG anti-VHH-7 positiva, durante la fiebre surgen vesículas pruriginosas en varios brotes y coexisten con costras.','Etapas simultáneas','Varicela',1,'Las lesiones en diferentes estadios sugieren una primoinfección por VVZ. La roséola tiene típicamente un exantema maculopapular al bajar la fiebre.','piel','erupcion']
    ]],
   ['Evidencia','Cambiá el tipo de hallazgo','¿Qué puede explicar ese hallazgo aislado?',
    ['Memoria frente al virus','Persistencia en linfocitos','Eliminación oral posible'],[
     ['Fiebre aguda','En un niño febril se detecta el genoma viral en la fracción de células mononucleares de la sangre.','Genoma en células','Posible latencia en T',1,'Los linfocitos pueden contener genoma latente. Encontrar ADN en ellos no basta para atribuirle la fiebre al VHH-7.','sangre','adn'],
     ['Control de rutina','Un adulto sano tiene IgG específica en suero. Falta una muestra previa que permita evaluar seroconversión.','Memoria inmunitaria','Exposición previa',0,'La IgG aislada no permite fechar la infección. Para relacionar un episodio reciente con el virus importa la evolución de los marcadores.','igg','memoria'],
     ['Sin lesiones','Se detecta ADN del virus en una secreción de las glándulas salivales durante un intervalo sin síntomas.','ADN en secreciones','Posible eliminación oral',2,'El genoma en la saliva es compatible con eliminación asintomática. El resultado aislado no demuestra enfermedad activa ni infectividad del material.','muestra','boca']
    ]]
  ],
  oral:['Comparación','Un lactante tiene roséola y se detecta VHH-7 en saliva. ¿Permite atribuirle el exantema? Compará su subfamilia, género y receptor con los del otro agente frecuente.','Puede haber eliminación oral asintomática. El VHH-6B es la causa más frecuente de roséola. Ambos son betaherpesvirus del género Roseolovirus. El VHH-7 reconoce CD4 y el VHH-6B, CD134.','virus','linfocito']
 },
 'epstein-barr':{
  subtitulo:'VEB · VHH-4 · Gammaherpesvirus · Lymphocryptovirus',
  fuentes:[['CDC · interpretación de anticuerpos','https://www.cdc.gov/epstein-barr/php/laboratories/index.html'],['CDC · mononucleosis','https://www.cdc.gov/epstein-barr/about/mononucleosis.html'],['Infección primaria e inmunidad','https://pmc.ncbi.nlm.nih.gov/articles/PMC3021204/'],['Latencia en linfocitos B de memoria','https://pmc.ncbi.nlm.nih.gov/articles/PMC400374/']],
  ejes:[
   ['Serología','Cambiá los anticuerpos detectados','¿Qué interpretación encaja con el perfil típico?',
    ['Infección pasada','Sin evidencia serológica de infección','Primoinfección reciente'],[
     ['Perfil A','Monotest negativo con fiebre, faringitis y adenopatías. IgM e IgG anti-VCA reactivas e IgG anti-EBNA negativa.','IgM precoz sin EBNA','Primoinfección reciente',2,'El Monotest negativo no excluye VEB. La IgM y la IgG anti-VCA aparecen temprano. La IgG anti-EBNA suele aparecer dos a cuatro meses después.','igm','calendario'],
     ['Perfil B','Reaparece astenia al año. IgG contra VCA y EBNA positivas, IgM anti-VCA negativa e IgG anti-EA aún detectable.','Persistencia de IgG','Infección pasada',0,'VCA IgG y EBNA IgG suelen persistir tras la primoinfección. La IgG anti-EA también puede persistir durante años y por sí sola no prueba reactivación.','igg','memoria'],
     ['Perfil C','Una persona sana sin contacto reciente tiene Monotest negativo y carece de IgM e IgG anti-VCA y de IgG anti-EBNA.','Sin anti-VCA','Sin evidencia serológica',1,'La ausencia de anticuerpos contra la cápside orienta a susceptibilidad. Una exposición muy reciente obligaría a considerar el período previo a la respuesta.','anticuerpo','lupa']
    ]],
   ['Células','Cambiá la función inmunológica','¿Qué célula cumple ese papel?',
    ['Linfocito B con CD21','Linfocito T CD8 activado','Linfocito B de memoria en latencia'],[
     ['Hemograma','Durante la mononucleosis se ven células atípicas grandes que reconocen péptidos virales presentados por MHC I.','Respuesta citotóxica','Linfocito T CD8',1,'Muchos linfocitos atípicos son T CD8 reactivos frente a los B infectados. La célula que responde y la que aloja al virus cumplen funciones distintas.','sangre','linfocito'],
     ['Célula diana','En la amígdala, una célula aún no infectada expresa el receptor del complemento CR2 que reconoce gp350.','Unión gp350–CD21','Linfocito B susceptible',0,'CR2 también se llama CD21. La interacción con gp350 favorece la unión del VEB al linfocito B antes de la entrada.','proteina','receptor'],
     ['Convalecencia','Tras ceder la fiebre, una población de larga vida conserva el genoma en forma episómica sin producir viriones.','Expresión restringida','B de memoria latente',2,'El VEB persiste en linfocitos B de memoria. El reservorio explica por qué la resolución de la mononucleosis no elimina el virus del huésped.','memoria','latencia']
    ]],
   ['Marcadores','Cambiá el blanco de la prueba','¿Qué buscó el estudio?',
    ['IgG anti-EBNA','Anticuerpos heterófilos','IgG anti-EA'],[
     ['Prueba rápida','En un niño pequeño, una prueba de aglutinación con eritrocitos de otra especie fue negativa pese a IgM anti-VCA positiva.','Reactividad cruzada','Anticuerpos heterófilos',1,'El Monotest orienta en el contexto adecuado, pero puede dar falsos positivos y negativos. En niños pequeños un resultado negativo es especialmente poco concluyente.','globulo','anticuerpo'],
     ['Control al año','Un anticuerpo dirigido a un antígeno del ciclo lítico persiste en algunas personas sanas y genera dudas sobre la reactivación.','Respuesta al antígeno EA','IgG anti-EA',2,'EA es el antígeno temprano. La IgG anti-EA puede aparecer en la fase aguda y persistir durante años, por lo que aislada no demuestra reactivación.','antigeno','igg'],
     ['Control al cuarto mes','Con la IgM anti-VCA ya negativa, aparece el anticuerpo contra un antígeno nuclear ausente en el perfil serológico agudo típico.','Seroconversión tardía','IgG anti-EBNA',0,'EBNA es un antígeno nuclear del VEB. Su IgG suele aparecer en la convalecencia y ayuda a distinguir infección pasada de primoinfección reciente.','nucleo','igg']
    ]]
  ],
  oral:['Marcadores al año','Con mononucleosis confirmada por VEB, reconstruí el perfil de VCA y EBNA al inicio y al año. Si persiste IgG anti-EA, ¿demuestra reactivación?','Al inicio suele haber IgM e IgG anti-VCA sin IgG anti-EBNA. Al año persiste IgG anti-VCA, aparece IgG anti-EBNA y suele faltar IgM anti-VCA. La IgG anti-EA puede persistir en personas sanas y no demuestra por sí sola reactivación.','ganglio','lupa']
 },
 'herpesvirus-humano-8':{
  subtitulo:'VHH-8 · Gammaherpesvirus · Rhadinovirus',
  fuentes:[['NIH · enfermedades asociadas a VHH-8','https://clinicalinfo.hiv.gov/en/guidelines/hiv-clinical-guidelines-adult-and-adolescent-opportunistic-infections/human-herpesvirus'],['Kaposi · latencia y oncogénesis','https://pmc.ncbi.nlm.nih.gov/articles/PMC4721662/'],['VHH-8 · espectro clínico','https://pmc.ncbi.nlm.nih.gov/articles/PMC118087/']],
  ejes:[
   ['Síndromes','Cambiá el patrón de enfermedad','¿Qué entidad asociada a VHH-8 reconocés?',
    ['Castleman multicéntrica','Sarcoma de Kaposi','Linfoma primario de derrames'],[
     ['Lesiones mucosas','En el contexto de una marcada caída de CD4 aparecen placas violáceas en paladar y piernas. La biopsia muestra células fusiformes.','Proliferación vascular','Sarcoma de Kaposi',1,'El VHH-8 se asocia a una neoplasia vascular que puede comprometer piel, mucosas y vísceras. Las células fusiformes muestran rasgos endoteliales.','piel','vasos'],
     ['Fiebre recurrente','Hay adenopatías generalizadas, esplenomegalia y citopenias. Se identifican plasmablastos con VHH-8 en un ganglio.','Proliferación linfoide','Castleman multicéntrica',0,'La forma multicéntrica asociada a VHH-8 combina alteraciones ganglionares con episodios de inflamación sistémica. Pueden coexistir citopenias.','ganglio','bazo'],
     ['Disnea','En el líquido que rodea al pulmón aparecen células linfoides malignas con VHH-8, sin masa sólida detectable.','Linfoma en una cavidad','Linfoma de derrames',2,'La presentación clásica del linfoma primario de derrames es una acumulación de líquido con células malignas en pleura, pericardio o peritoneo.','pulmon','linfocito']
    ]],
   ['Patogenia','Cambiá la escala de observación','¿Qué mecanismo explica el cambio?',
    ['Formación de vasos','Mantenimiento del episoma','Menor vigilancia inmunitaria'],[
     ['División celular','Tras varias divisiones, las células hijas conservan ADN circular extracromosómico del VHH-8 asociado a LANA.','Persistencia del ADN','Mantenimiento episómico',1,'LANA es un antígeno nuclear asociado a latencia. Ayuda a que el ADN viral persista fuera de los cromosomas del huésped al dividirse la célula.','nucleo','latencia'],
     ['Histología','En una placa violácea aparecen hendiduras irregulares entre células fusiformes, con abundantes eritrocitos extravasados.','Señales proangiogénicas','Formación de vasos',0,'Las señales de crecimiento y la angiogénesis contribuyen al componente vascular del tumor. La sangre en la lesión ayuda a explicar el tono violáceo.','tejido','vasos'],
     ['Antecedentes','El tumor aparece tanto en personas con VIH avanzado como en receptores de trasplantes bajo inmunosupresión.','Control celular reducido','Vigilancia disminuida',2,'La inmunodepresión favorece la progresión de las células infectadas. También existe Kaposi en personas sin VIH, por ejemplo tras un trasplante.','linfocito','alerta']
    ]],
   ['Evidencia','Cambiá la muestra o el hallazgo','¿Qué podés afirmar con esa evidencia?',
    ['Kaposi confirmado en tejido','Sospecha clínica de Kaposi','Eliminación oral de ADN viral'],[
     ['Hallazgo A','En una lesión de canales vasculares irregulares, las células fusiformes muestran el antígeno nuclear de latencia del VHH-8.','Histología y LANA','Kaposi confirmado',0,'La inmunohistoquímica vincula el antígeno viral con las células de la lesión. La interpretación conjunta con la morfología confirma el diagnóstico.','tejido','antigeno'],
     ['Hallazgo B','Hay placas violáceas en paladar y piel en un paciente con pocos CD4. Se desconoce su histología.','Aspecto orientador','Sospecha de Kaposi',1,'El aspecto clínico puede sugerir Kaposi, pero otras lesiones pueden parecerse. Para confirmarlo se estudia el tejido.','piel','lupa'],
     ['Hallazgo C','En ausencia de lesiones se identifica el genoma de VHH-8 en una secreción de glándulas salivales.','Genoma en secreciones','ADN viral en saliva',2,'El VHH-8 puede eliminarse en saliva sin síntomas. La detección del genoma en una secreción no demuestra una neoplasia.','boca','adn']
    ]]
  ],
  oral:['Virus y tumor','Un paciente con VIH tiene placas violáceas y PCR salival positiva para VHH-8. ¿Qué diagnóstico sospechás, qué lo confirmaría y qué comparte este virus con el VEB?','Sospecharía sarcoma de Kaposi. La PCR salival puede reflejar eliminación asintomática. Lo confirma la histología vascular típica con LANA nuclear en las células fusiformes. Tanto VHH-8 como VEB son gammaherpesvirus oncogénicos.','linfocito','vasos']
 }
};
