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
     ['Entrada al núcleo','La proteína VP16 del tegumento activa la primera ola de transcripción viral.','Regulación por VP16','Genes alfa',2,'VP16 llega con el virión y actúa junto a factores celulares. Las proteínas alfa regulan la expresión de los genes siguientes.','proteina','nucleo'],
     ['Copia del genoma','La célula infectada ya produce la ADN polimerasa viral y otras enzimas de replicación.','Síntesis de enzimas','Genes beta',0,'Los genes beta codifican parte de la maquinaria que copia el ADN viral en el núcleo. Los alfa preparan esa etapa.','adn','replicacion'],
     ['Ensamblaje','Se necesitan proteínas estructurales para armar nuevas cápsides y envolturas.','Piezas del virión','Genes gamma',1,'La expresión tardía aporta proteínas estructurales. La síntesis de muchas de ellas aumenta después de la replicación del ADN.','capsula','envoltura']
    ]],
   ['Latencia','Cambiá la dirección del recorrido','¿Qué proceso ocurre en la neurona sensitiva?',
    ['Transporte retrógrado','Latencia neuronal','Transporte anterógrado'],[
     ['Entre brotes','Tras curarse las lesiones orales, persiste ADN viral en neuronas del trigémino sin producción de viriones.','Persistencia nuclear','Latencia neuronal',1,'El genoma queda en el núcleo como ADN episómico con expresión restringida. Que desaparezca la lesión no implica que se haya eliminado el virus.','nervio','latencia'],
     ['Desde el labio','Tras la replicación en el epitelio, el virus va de la terminación sensitiva al cuerpo de la neurona.','Hacia el ganglio','Transporte retrógrado',0,'El desplazamiento hacia el soma neuronal permite que el virus alcance el ganglio sensitivo y establezca la latencia.','boca','nervio'],
     ['Hacia la piel','Tras la reactivación, los componentes virales viajan del soma a la terminación periférica.','Regreso al epitelio','Transporte anterógrado',2,'El virus vuelve por el axón a la región inervada. Allí puede replicarse y producir una nueva lesión sin una segunda exposición.','nervio','piel']
    ]],
   ['Lesiones','Cambiá el tejido afectado','¿Qué manifestación del VHS-1 reconocés?',
    ['Queratitis epitelial','Gingivoestomatitis','Herpes labial recurrente'],[
     ['Fotofobia','Hay dolor ocular y un defecto ramificado en el epitelio de la córnea, con extremos abultados.','Úlcera dendrítica','Queratitis epitelial',0,'La lesión dendrítica se dibuja en la córnea. Es una pista clásica del herpes simple ocular y se distingue de la retinitis por CMV.','ojo','ulcera'],
     ['Pródromo focal','Después de un hormigueo aparecen vesículas agrupadas en el mismo borde del labio que en brotes previos.','Reactivación local','Herpes labial',2,'El pródromo y la recurrencia en un territorio limitado encajan con la reactivación de una infección sensitiva previa.','nervio','boca'],
     ['Primer episodio','Un niño tiene fiebre, encías inflamadas y múltiples úlceras dolorosas en la boca.','Daño de mucosa oral','Gingivoestomatitis',1,'La primoinfección oral sintomática puede comprometer encías y varias zonas de la mucosa. Las vesículas se rompen y dejan úlceras.','fiebre','boca']
    ]]
  ],
  oral:['Estructura','Recorré el virión desde el centro hasta la superficie. ¿Dónde se ubica VP16?','El ADN lineal bicatenario está dentro de una cápside icosaédrica. Entre la cápside y la envoltura lipídica con glucoproteínas se encuentra el tegumento, que contiene VP16.','adn','envoltura']
 },
 'herpes-simple-2':{
  subtitulo:'VHS-2 · Alfaherpesvirus · Simplexvirus',
  fuentes:[genital,['OMS · herpes simple','https://www.who.int/news-room/fact-sheets/detail/herpes-simplex-virus'],['Latencia sacra y eliminación genital','https://pmc.ncbi.nlm.nih.gov/articles/PMC4771215/']],
  ejes:[
   ['Persistencia','Cambiá la actividad viral','¿Qué explica el hallazgo genital?',
    ['Eliminación sin síntomas','Latencia en ganglios sacros','Recurrencia clínica'],[
     ['Sin brote visible','Se detecta ADN de VHS-2 en la mucosa genital durante un intervalo sin dolor ni úlceras.','Reactivación subclínica','Eliminación asintomática',0,'El virus puede llegar a la mucosa sin causar lesiones visibles. Por eso existe posibilidad de transmisión entre brotes.','muestra','salida'],
     ['Brote repetido','Tras varios episodios previos aparecen ardor y vesículas agrupadas que se ulceran.','Retorno al epitelio','Recurrencia clínica',2,'La reactivación en una neurona sensitiva puede causar lesiones en su territorio. No hace falta una nueva exposición sexual.','nervio','ulcera'],
     ['Reservorio','La infección anogenital dejó genoma viral en neuronas sensitivas sin producción de partículas.','Genoma persistente','Latencia sacra',1,'En el herpes genital predominan los ganglios sensitivos sacros como reservorio. Durante la latencia la expresión viral está restringida.','adn','latencia']
    ]],
   ['Diagnóstico','Cambiá la evidencia disponible','¿Qué podés concluir sobre el episodio?',
    ['IgM poco fiable para tipificar','VHS-2 en la lesión','IgG confirma VHS-2 sin fecharlo'],[
     ['Úlcera activa','Una prueba molecular específica encuentra ADN de VHS-2 en la lesión genital.','Detección directa','VHS-2 en la lesión',1,'La PCR permite identificar el tipo viral presente en la lesión. La localización genital por sí sola también sería compatible con VHS-1.','ulcera','pcr'],
     ['IgG de tipo','Una persona sin síntomas presenta IgG tipo específica para VHS-2, confirmada por otra técnica.','Respuesta persistente','Infección sin fecha',2,'La IgG confirmada indica infección por VHS-2. Persiste en el tiempo y por sí sola no indica cuándo se adquirió ni si hay eliminación viral hoy.','igg','reloj'],
     ['IgM aislada','Solo se conoce una IgM positiva frente a herpes simple en alguien con brotes previos.','Puede reaparecer','IgM poco específica',0,'La IgM puede detectarse en recurrencias y distingue mal los dos tipos de VHS. No demuestra una primoinfección reciente.','igm','alerta']
    ]],
   ['Parto','Cambiá la historia materna','¿Cómo interpretás el riesgo neonatal?',
    ['Menor por infección previa','Faltan datos sobre la infección','Mayor por adquisición reciente'],[
     ['Primoinfección','La madre adquiere su primera infección genital por VHS en los días previos al parto.','Poca IgG transferida','Mayor riesgo neonatal',2,'Hay poco tiempo para generar y transferir anticuerpos específicos. La exposición del recién nacido durante el parto puede transmitir el virus.','embarazo','bebe'],
     ['Historia de años','Hay recurrencias genitales documentadas desde antes del embarazo. Se compara con una primoinfección al término.','Anticuerpos maternos','Riesgo relativo menor',0,'La inmunidad específica previa reduce el riesgo respecto de la adquisición cercana al parto. La posibilidad de transmisión persiste.','placenta','anticuerpo'],
     ['Sin antecedentes','Solo sabemos que la madre nunca notó lesiones. No hay datos virológicos ni serológicos.','Infección inadvertida','Riesgo indeterminado',1,'La ausencia de lesiones reconocidas no establece si hubo infección. Tampoco permite saber si se adquirió cerca del parto.','embarazo','lupa']
    ]]
  ],
  oral:['Tipo y sitio','¿Por qué dos herpes genitales con lesiones iguales pueden tener distinta frecuencia de recidivas?','Ambos tipos de VHS pueden afectar los genitales. En esa localización, VHS-2 suele recurrir y eliminarse con mayor frecuencia que VHS-1. La identificación del tipo aporta información pronóstica.','ulcera','calendario']
 },
 'varicela-zoster':{
  subtitulo:'VVZ · Alfaherpesvirus · Varicellovirus',
  fuentes:[['CDC · varicela y transmisión','https://www.cdc.gov/chickenpox/hcp/clinical-overview/index.html'],['CDC · clínica del zóster','https://www.cdc.gov/shingles/hcp/clinical-signs/index.html'],['CDC · pruebas para VVZ','https://www.cdc.gov/chickenpox/php/laboratories/index.html'],neuro],
  ejes:[
   ['Distribución','Cambiá la fase de la infección','¿Qué patrón esperás en la piel?',
    ['Sin lesiones por la latencia','Exantema generalizado','Vesículas en un dermatoma'],[
     ['Primer contacto','Una persona susceptible desarrolla la infección primaria con diseminación por sangre.','Viremia','Varicela generalizada',1,'El virus llega a distintas zonas de la piel en sucesivas oleadas. En la varicela clásica coexisten máculas, pápulas, vesículas y costras.','sangre','erupcion'],
     ['Reactivación focal','Años después, el virus sale de un ganglio torácico y recorre su nervio sensitivo.','Trayecto sensitivo','Zóster localizado',2,'El dermatoma corresponde a la piel inervada por esa raíz. El dolor puede preceder a las vesículas, que suelen respetar la línea media.','nervio','piel'],
     ['Tras la curación','Las costras ya cayeron y el ADN viral persiste en un ganglio sensitivo sin replicación productiva.','Persistencia neuronal','Latencia sin erupción',0,'El VVZ conserva su genoma en neuronas sensitivas de las raíces dorsales o de nervios craneales. La latencia puede durar décadas.','ganglio','latencia']
    ]],
   ['Pruebas','Cambiá la pregunta clínica','¿Qué evidencia responde mejor?',
    ['PCR de la lesión','La IgM sola no discrimina','IgG específica frente a VVZ'],[
     ['Lesión dudosa','Hay vesículas de causa incierta. Se quiere confirmar si contienen ADN de VVZ.','Identificación directa','PCR de la lesión',0,'La detección molecular en material vesicular o costra es la prueba preferida para confirmar varicela o zóster cuando la clínica es dudosa.','piel','pcr'],
     ['Contacto previo','Una persona sin síntomas y sin registro de vacunación quiere saber si tiene anticuerpos frente al virus.','Memoria humoral','IgG específica',2,'La IgG positiva indica anticuerpos por infección previa o vacunación. Una única determinación positiva no confirma enfermedad activa.','memoria','igg'],
     ['Duda entre fases','Con una sola IgM positiva, se intenta distinguir primoinfección de reactivación.','IgM en distintas fases','Fase sin definir',1,'La IgM puede aparecer tanto en la primoinfección como en una reactivación. La distribución de la erupción y el antecedente ayudan a diferenciarlas.','igm','lupa']
    ]],
   ['Complicaciones','Cambiá el territorio o la evolución','¿Qué complicación del zóster encaja mejor?',
    ['Neuralgia posherpética','Zóster diseminado','Zóster oftálmico'],[
     ['Frente y párpado','Dolor unilateral y vesículas siguen la primera rama del trigémino. Hay afectación corneal.','Rama oftálmica V1','Zóster oftálmico',2,'El trayecto de la rama oftálmica vincula las lesiones de la frente y el párpado con el compromiso ocular, incluida la queratitis.','nervio','ojo'],
     ['Cuatro meses','La erupción desapareció, pero persiste dolor quemante en el mismo dermatoma.','Daño sensitivo residual','Neuralgia posherpética',0,'El dolor neuropático puede persistir más de 90 días desde el inicio del exantema aun cuando la piel ya cicatrizó.','reloj','nervio'],
     ['Inmunodepresión','Tras un zóster localizado aparecen numerosas vesículas en territorios alejados del dermatoma inicial.','Pérdida de contención','Zóster diseminado',1,'La inmunidad celular ayuda a limitar la reactivación. Si falla, el virus puede extenderse a otras áreas de piel y comprometer vísceras.','linfocito','erupcion']
    ]]
  ],
  oral:['Contagio','Una persona susceptible adquiere VVZ al contactar con lesiones de zóster. ¿Qué enfermedad puede presentar y por qué?','Puede desarrollar varicela porque se trata de su primoinfección. El zóster requiere que el virus haya quedado latente en sus propios ganglios y después se reactive.','mano','erupcion']
 },
 'citomegalovirus':{
  subtitulo:'CMV · VHH-5 · Betaherpesvirus',
  fuentes:[['CDC · diagnóstico y serología','https://www.cdc.gov/cytomegalovirus/php/laboratories/index.html'],['CDC · infección congénita','https://www.cdc.gov/cytomegalovirus/hcp/clinical-overview/index.html'],['Consenso internacional · CMV y trasplante','https://pmc.ncbi.nlm.nih.gov/articles/PMC12180710/'],['NIH · enfermedad por CMV','https://clinicalinfo.hiv.gov/en/guidelines/hiv-clinical-guidelines-adult-and-adolescent-opportunistic-infections/cytomegalovirus']],
  ejes:[
   ['Recién nacido','Cambiá la muestra y la edad','¿Qué permite concluir la PCR positiva?',
    ['Origen congénito confirmado','Falta confirmar en orina','No distingue el momento de adquisición'],[
     ['Saliva · día 8','A los 8 días de vida, el bebé está asintomático. El único dato positivo es ADN de CMV en saliva.','Posible aporte de leche','PCR en orina a tiempo',1,'La leche materna puede aportar ADN viral a la saliva. Se confirma en orina dentro de los primeros 21 días de vida, incluso si no hay síntomas.','bebe','orina'],
     ['Orina · día 12','Se detecta ADN de CMV en orina dentro de las dos primeras semanas de vida.','Detección temprana','Infección congénita',0,'La detección del virus en orina en esa ventana confirma la infección congénita. No determina por sí sola la gravedad ni la presencia de secuelas.','orina','bebe'],
     ['Orina · día 40','Esta es la primera muestra positiva. Se desconoce qué ocurría durante las tres primeras semanas.','Ventana ya superada','Origen incierto',2,'La PCR demuestra ADN viral, pero a esta edad también cabe una infección posnatal. Falta evidencia de los primeros 21 días para establecer el origen.','calendario','reloj']
    ]],
   ['Serología','Cambiá el perfil del adulto','¿Qué inferís ante un síndrome mononucleósico?',
    ['Primoinfección reciente probable','IgM insuficiente para fechar','IgG aislada indica contacto previo'],[
     ['Dos consultas','En un adulto inmunocompetente, la IgG para CMV pasa de negativa a positiva entre dos muestras separadas por un mes.','Seroconversión de IgG','Primoinfección reciente',0,'La aparición de IgG específica documenta una infección primaria reciente. La IgM positiva acompañada de IgG de baja avidez también la apoya.','igg','calendario'],
     ['IgG aislada','Hay IgG positiva en una sola muestra, sin datos de avidez ni resultados anteriores.','Anticuerpo persistente','Exposición previa',2,'Una IgG aislada indica que hubo infección en algún momento. No permite atribuir al CMV el síndrome actual.','igg','memoria'],
     ['IgM aislada','La IgM es reactiva. Se desconoce el perfil de IgG y su evolución.','La IgM puede reaparecer','IgM no concluyente',1,'La IgM puede persistir o reaparecer en una infección secundaria. El cambio de IgG o su avidez, según el contexto, ayuda a interpretar el resultado.','igm','lupa']
    ]],
   ['Trasplante','Cambiá el objetivo del estudio','¿Qué evidencia responde a esa pregunta?',
    ['Antigenemia pp65','Estudio del tejido afectado','PCR cuantitativa en sangre'],[
     ['Tendencia','Tras un trasplante se quiere seguir la cantidad de ADN viral circulante a lo largo del tiempo.','Seguimiento de ADN','PCR cuantitativa',2,'La medición seriada permite comparar la evolución del ADN de CMV en sangre. Detectarlo no demuestra por sí solo daño en un órgano.','sangre','pcr'],
     ['Colitis','Hay diarrea y ADN viral circulante. Se quiere demostrar invasión de la mucosa del colon por CMV.','Daño localizado','Evidencia en tejido',1,'La histología y la inmunohistoquímica permiten relacionar el virus con la lesión de la mucosa. La carga en sangre no identifica el órgano afectado.','intestino','tejido'],
     ['Proteína viral','El informe expresa cuántos leucocitos contienen un antígeno de CMV en sangre.','Detección en leucocitos','Antigenemia pp65',0,'La antigenemia detecta la proteína viral pp65 en leucocitos. La PCR mide ADN y la serología estudia la respuesta de anticuerpos.','globulo','antigeno']
    ]]
  ],
  oral:['Daño de órgano','¿Qué complicación sensorial puede aparecer tras una infección congénita y cuál es típica en el VIH avanzado?','El CMV congénito puede causar hipoacusia neurosensorial, incluso de inicio tardío. En la inmunodeficiencia avanzada puede afectar la retina y provocar pérdida visual.','oido','ojo']
 },
 'herpesvirus-humano-6':{
  subtitulo:'VHH-6A y VHH-6B · Betaherpesvirus · Roseolovirus',
  fuentes:[roseola,['Roseolovirus · tropismo y receptores','https://pmc.ncbi.nlm.nih.gov/articles/PMC4753783/'],['ASTCT · VHH-6B tras el trasplante','https://pmc.ncbi.nlm.nih.gov/articles/PMC12270546/']],
  ejes:[
   ['Clínica','Cambiá el curso de la enfermedad','¿Qué cuadro asociado a VHH-6B sugiere el caso?',
    ['Encefalitis límbica','Convulsión febril simple','Roséola infantil'],[
     ['Cae la fiebre','Tras tres días de fiebre alta, un lactante mejora y aparecen máculas rosadas en el tronco.','Exantema al ceder fiebre','Roséola infantil',2,'La secuencia típica del exantema súbito es fiebre alta seguida de erupción al bajar la temperatura. VHH-6B es su causa más frecuente.','fiebre','erupcion'],
     ['Pico térmico','A los 18 meses hay fiebre y una única crisis generalizada breve con recuperación completa, sin infección del SNC.','Fiebre en la infancia','Convulsión febril simple',1,'La fiebre puede precipitar una crisis breve. Una convulsión febril simple no implica por sí misma que el virus haya invadido el encéfalo.','fiebre','cerebro'],
     ['Tras un trasplante','Tras recibir progenitores hematopoyéticos aparecen amnesia reciente, confusión y lesiones temporales mediales.','Posible reactivación','Encefalitis límbica',0,'En este contexto, la pérdida de control inmunitario puede favorecer la reactivación de VHH-6B. El compromiso del hipocampo explica el déficit de memoria.','medula','cerebro']
    ]],
   ['Tropismo','Cambiá el roseolovirus','¿Qué receptor de entrada se asocia clásicamente?',
    ['CD134','CD4','CD46'],[
     ['VHH-6B','La especie más vinculada a roséola reconoce un receptor que aumenta en linfocitos T activados.','Reconocimiento de OX40','CD134',0,'CD134, también llamado OX40, es el receptor característico del VHH-6B. La expresión en células T activadas ayuda a explicar el tropismo.','linfocito','receptor'],
     ['VHH-6A','La otra especie de VHH-6 utiliza una proteína que regula el complemento en muchas células nucleadas.','Control del complemento','CD46',2,'CD46 se expresa en numerosos tipos celulares. VHH-6A y VHH-6B son especies distintas y tienen preferencias de entrada diferentes.','celula','receptor'],
     ['VHH-7','Este roseolovirus reconoce el correceptor que caracteriza al linfocito T colaborador.','Unión a la célula T','CD4',1,'CD4 participa en la entrada del VHH-7. Que ambos virus puedan infectar linfocitos T no significa que usen el mismo receptor.','linfocito','receptor']
    ]],
   ['ADN viral','Cambiá el contexto de la detección','¿Qué interpretación del ADN de VHH-6 es más sólida?',
    ['Sospechar integración heredada','Detección sin causalidad demostrada','Encefalitis por VHH-6B respaldada'],[
     ['Hallazgo aislado','La PCR en sangre detecta ADN en una persona sin síntomas. No hay otra evidencia de enfermedad.','Persistencia posible','Causalidad incierta',1,'La PCR detecta genoma. La latencia, la integración cromosómica y la replicación activa requieren interpretaciones diferentes según el contexto.','pcr','lupa'],
     ['Patrón familiar','Hay cerca de una copia viral por célula nucleada en distintos tejidos y el mismo patrón en un progenitor.','Genoma en cromosomas','Integración heredada',0,'El VHH-6 puede integrarse en cromosomas de la línea germinal y heredarse. Esto explica que haya abundante ADN viral sin enfermedad activa.','adn','nucleo'],
     ['Cuadro neurológico','Tras el trasplante hay amnesia aguda y ADN de VHH-6B en LCR. Se descartaron otras causas e integración heredada.','Clínica y LCR concuerdan','Encefalitis por VHH-6B',2,'La detección en líquido cefalorraquídeo respalda el diagnóstico cuando coincide con el síndrome neurológico y se han descartado explicaciones alternativas.','cerebro','pcr']
    ]]
  ],
  oral:['Dos nombres','¿Qué relación hay entre sexta enfermedad, roséola infantil y exantema súbito? ¿El nombre identifica al virus?','Los tres nombres describen el mismo síndrome. La mayoría de los casos se vincula con VHH-6B y una proporción menor con VHH-7. El aspecto clínico por sí solo no permite distinguirlos.','bebe','erupcion']
 },
 'herpesvirus-humano-7':{
  subtitulo:'VHH-7 · Betaherpesvirus · Roseolovirus',
  fuentes:[roseola,['VHH-7 · persistencia y saliva','https://pmc.ncbi.nlm.nih.gov/articles/PMC7094058/'],['VHH-7 · interpretación del ADN viral','https://pmc.ncbi.nlm.nih.gov/articles/PMC12342223/'],['Roseolovirus · receptores','https://pmc.ncbi.nlm.nih.gov/articles/PMC4753783/']],
  ejes:[
   ['Recorrido','Cambiá el lugar donde se detecta el virus','¿Qué papel cumple ese sitio en el ciclo del VHH-7?',
    ['Persistencia en células T','Eliminación por saliva','Entrada mediante CD4'],[
     ['Glándula salival','Un adulto sano elimina virus desde el epitelio glandular. ¿Qué vía de transmisión ayuda a explicar?','Secreción oral','Eliminación por saliva',1,'La replicación en glándulas salivales favorece el paso del virus a las secreciones orales. El contacto con saliva puede transmitirlo sin enfermedad visible.','boca','gotas'],
     ['Superficie celular','El virus reconoce en la membrana del linfocito T colaborador una molécula necesaria para ingresar.','Reconocimiento celular','Entrada mediante CD4',2,'El VHH-7 utiliza CD4 como receptor. El VHH-6B también infecta células T, pero su receptor característico es CD134.','linfocito','receptor'],
     ['Luego de la fiebre','La recuperación clínica se acompaña de genoma viral en linfocitos T sin producción de viriones.','Latencia','Persistencia en células T',0,'El ADN puede persistir en linfocitos T CD4. La desaparición de la fiebre no demuestra que se haya eliminado el virus del organismo.','reloj','latencia']
    ]],
   ['Exantemas','Cambiá la secuencia clínica','¿Qué síndrome explica mejor la erupción?',
    ['Roséola infantil','Varicela','Herpes labial'],[
     ['Máculas en tronco','En un niño, la fiebre alta cede de golpe y aparece una erupción rosada sin vesículas.','Exantema tras la fiebre','Roséola infantil',0,'El VHH-7 puede producir exantema súbito, aunque el VHH-6B es más frecuente. La secuencia orienta al síndrome sin identificar la especie.','fiebre','erupcion'],
     ['Ardor localizado','Vuelven pequeñas vesículas agrupadas en el mismo punto del labio después de un hormigueo.','Recurrencia localizada','Herpes labial',2,'Un brote focal recurrente en el borde labial orienta a herpes simple. La eliminación de VHH-7 en saliva no explica por sí sola esa lesión.','boca','ulcera'],
     ['Lesiones en brotes','La piel presenta a la vez máculas, pápulas, vesículas y costras que producen prurito generalizado.','Etapas simultáneas','Varicela',1,'Las lesiones en diferentes estadios sugieren una primoinfección por VVZ. La roséola tiene típicamente un exantema maculopapular al bajar la fiebre.','piel','erupcion']
    ]],
   ['Evidencia','Cambiá el tipo de hallazgo','¿Qué puede explicar ese hallazgo aislado?',
    ['Memoria frente al virus','Persistencia en linfocitos','Eliminación oral posible'],[
     ['PCR en sangre','Se detecta ADN de VHH-7 en la fracción de glóbulos blancos de un niño con fiebre.','Genoma en células','Posible latencia en T',1,'Los linfocitos pueden contener genoma latente. Encontrar ADN en ellos no basta para atribuirle la fiebre al VHH-7.','sangre','adn'],
     ['IgG aislada','Un adulto sano tiene una sola determinación positiva de IgG específica para VHH-7.','Memoria inmunitaria','Exposición previa',0,'La IgG aislada no permite fechar la infección. Para relacionar un episodio reciente con el virus importa la evolución de los marcadores.','igg','memoria'],
     ['PCR en saliva','Se identifica ADN de VHH-7 en una secreción oral durante un período sin síntomas.','ADN en secreciones','Posible eliminación oral',2,'El genoma en la saliva es compatible con eliminación asintomática. El resultado aislado no demuestra enfermedad activa ni infectividad del material.','muestra','boca']
    ]]
  ],
  oral:['Comparación','¿Con qué herpesvirus agruparías al VHH-7 por subfamilia y cuál comparte además su género?','El VHH-7 pertenece a los betaherpesvirus junto al CMV y los VHH-6A y 6B. Comparte el género Roseolovirus con los VHH-6. El CMV pertenece a otro género.','virus','linfocito']
 },
 'epstein-barr':{
  subtitulo:'VEB · VHH-4 · Gammaherpesvirus · Lymphocryptovirus',
  fuentes:[['CDC · interpretación de anticuerpos','https://www.cdc.gov/epstein-barr/php/laboratories/index.html'],['CDC · mononucleosis','https://www.cdc.gov/epstein-barr/about/mononucleosis.html'],['Infección primaria e inmunidad','https://pmc.ncbi.nlm.nih.gov/articles/PMC3021204/'],['Latencia en linfocitos B de memoria','https://pmc.ncbi.nlm.nih.gov/articles/PMC400374/']],
  ejes:[
   ['Serología','Cambiá los anticuerpos detectados','¿Qué interpretación encaja con el perfil típico?',
    ['Infección pasada','Sin evidencia serológica de infección','Primoinfección reciente'],[
     ['Perfil A','Hay fiebre, faringitis y adenopatías. IgM e IgG contra VCA positivas con IgG anti-EBNA negativa.','IgM precoz sin EBNA','Primoinfección reciente',2,'La IgM anti-VCA aparece temprano y la IgG anti-VCA ya puede ser positiva. La IgG contra el antígeno nuclear EBNA suele aparecer meses después.','igm','calendario'],
     ['Perfil B','Un año después del episodio hay IgG anti-VCA e IgG anti-EBNA positivas, con IgM anti-VCA negativa.','Persistencia de IgG','Infección pasada',0,'La IgM anti-VCA suele desaparecer en semanas. La IgG contra VCA y EBNA suele persistir de por vida y no prueba una nueva infección aguda.','igg','memoria'],
     ['Perfil C','En una persona sana sin exposición reciente, IgM e IgG anti-VCA e IgG anti-EBNA son negativas.','Sin anti-VCA','Sin evidencia serológica',1,'La ausencia de anticuerpos contra la cápside orienta a susceptibilidad. Una exposición muy reciente obligaría a considerar el período previo a la respuesta.','anticuerpo','lupa']
    ]],
   ['Células','Cambiá la función inmunológica','¿Qué célula cumple ese papel?',
    ['Linfocito B con CD21','Linfocito T CD8 activado','Linfocito B de memoria en latencia'],[
     ['Hemograma','Durante la mononucleosis aparecen linfocitos atípicos grandes que reconocen células infectadas.','Respuesta citotóxica','Linfocito T CD8',1,'Muchos linfocitos atípicos son T CD8 reactivos frente a los B infectados. La célula que responde y la que aloja al virus cumplen funciones distintas.','sangre','linfocito'],
     ['Adhesión','En el tejido linfoide, la glucoproteína viral gp350 reconoce el receptor del complemento CR2 en su célula diana.','Unión gp350–CD21','Linfocito B susceptible',0,'CR2 también se llama CD21. La interacción con gp350 favorece la unión del VEB al linfocito B antes de la entrada.','proteina','receptor'],
     ['Persistencia','Luego de la recuperación, una población de larga vida conserva el genoma viral sin formar viriones.','Expresión restringida','B de memoria latente',2,'El VEB persiste en linfocitos B de memoria. El reservorio explica por qué la resolución de la mononucleosis no elimina el virus del huésped.','memoria','latencia']
    ]],
   ['Marcadores','Cambiá el blanco de la prueba','¿Qué buscó el estudio?',
    ['IgG anti-EBNA','Anticuerpos heterófilos','IgG anti-EA'],[
     ['Monotest','La prueba reconoce anticuerpos que aglutinan eritrocitos de otra especie.','Reactividad cruzada','Anticuerpos heterófilos',1,'El Monotest orienta en el contexto adecuado, pero puede dar falsos positivos y negativos. En niños pequeños un resultado negativo es especialmente poco concluyente.','globulo','anticuerpo'],
     ['Antígeno temprano','El blanco se expresa al comienzo del ciclo lítico. Algunos adultos sanos conservan anticuerpos contra él.','Respuesta al antígeno EA','IgG anti-EA',2,'EA es el antígeno temprano. La IgG anti-EA puede aparecer en la fase aguda y persistir durante años, por lo que aislada no demuestra reactivación.','antigeno','igg'],
     ['Antígeno nuclear','El anticuerpo específico suele aparecer dos a cuatro meses después del comienzo de los síntomas.','Seroconversión tardía','IgG anti-EBNA',0,'EBNA es un antígeno nuclear del VEB. Su IgG suele aparecer en la convalecencia y ayuda a distinguir infección pasada de primoinfección reciente.','nucleo','igg']
    ]]
  ],
  oral:['Otro episodio','Reaparecen fiebre y adenopatías un año después. La IgG anti-VCA y anti-EBNA siguen positivas sin IgM anti-VCA. ¿Cómo lo razonás?','El perfil es compatible con infección pasada por VEB. Para explicar el síndrome actual consideraría otras causas según la exposición, como CMV, primoinfección por VIH o toxoplasmosis.','ganglio','lupa']
 },
 'herpesvirus-humano-8':{
  subtitulo:'VHH-8 · Gammaherpesvirus · Rhadinovirus',
  fuentes:[['NIH · enfermedades asociadas a VHH-8','https://clinicalinfo.hiv.gov/en/guidelines/hiv-clinical-guidelines-adult-and-adolescent-opportunistic-infections/human-herpesvirus'],['Kaposi · latencia y oncogénesis','https://pmc.ncbi.nlm.nih.gov/articles/PMC4721662/'],['VHH-8 · espectro clínico','https://pmc.ncbi.nlm.nih.gov/articles/PMC118087/']],
  ejes:[
   ['Síndromes','Cambiá el patrón de enfermedad','¿Qué entidad asociada a VHH-8 reconocés?',
    ['Castleman multicéntrica','Sarcoma de Kaposi','Linfoma primario de derrames'],[
     ['Piel y paladar','Una persona con inmunodeficiencia avanzada presenta placas violáceas y proliferación de células fusiformes.','Proliferación vascular','Sarcoma de Kaposi',1,'El VHH-8 se asocia a una neoplasia vascular que puede comprometer piel, mucosas y vísceras. Las células fusiformes muestran rasgos endoteliales.','piel','vasos'],
     ['Ganglios y bazo','Hay fiebre recurrente, adenopatías generalizadas, esplenomegalia y plasmablastos con VHH-8 en el ganglio.','Proliferación linfoide','Castleman multicéntrica',0,'La forma multicéntrica asociada a VHH-8 combina alteraciones ganglionares con episodios de inflamación sistémica. Pueden coexistir citopenias.','ganglio','bazo'],
     ['Cavidad pleural','El líquido pleural contiene células linfoides malignas con VHH-8. No se identifica una masa sólida.','Linfoma en una cavidad','Linfoma de derrames',2,'La presentación clásica del linfoma primario de derrames es una acumulación de líquido con células malignas en pleura, pericardio o peritoneo.','pulmon','linfocito']
    ]],
   ['Patogenia','Cambiá la escala de observación','¿Qué mecanismo explica el cambio?',
    ['Formación de vasos','Mantenimiento del episoma','Menor vigilancia inmunitaria'],[
     ['Núcleo infectado','La proteína viral LANA conserva el ADN circular del virus en las células hijas durante las divisiones.','Persistencia del ADN','Mantenimiento episómico',1,'LANA es un antígeno nuclear asociado a latencia. Ayuda a que el ADN viral persista fuera de los cromosomas del huésped al dividirse la célula.','nucleo','latencia'],
     ['Lesión cutánea','En una placa de Kaposi se observan espacios vasculares irregulares entre las células fusiformes.','Señales proangiogénicas','Formación de vasos',0,'Las señales de crecimiento y la angiogénesis contribuyen al componente vascular del tumor. La sangre en la lesión ayuda a explicar el tono violáceo.','tejido','vasos'],
     ['Huésped','En una persona con VHH-8, la pérdida marcada de función celular por VIH avanzado eleva el riesgo de Kaposi.','Control celular reducido','Vigilancia disminuida',2,'La inmunodepresión favorece la progresión de las células infectadas. También existe Kaposi en personas sin VIH, por ejemplo tras un trasplante.','linfocito','alerta']
    ]],
   ['Evidencia','Cambiá la muestra o el hallazgo','¿Qué podés afirmar con esa evidencia?',
    ['Kaposi confirmado en tejido','Sospecha clínica de Kaposi','Eliminación oral de ADN viral'],[
     ['Biopsia','Hay morfología vascular típica de Kaposi y expresión nuclear de LANA en las células fusiformes.','Histología y LANA','Kaposi confirmado',0,'La inmunohistoquímica vincula el antígeno viral con las células de la lesión. La interpretación conjunta con la morfología confirma el diagnóstico.','tejido','antigeno'],
     ['Inspección','Se ven lesiones violáceas compatibles en piel, sin estudio del tejido.','Aspecto orientador','Sospecha de Kaposi',1,'El aspecto clínico puede sugerir Kaposi, pero otras lesiones pueden parecerse. Para confirmarlo se estudia el tejido.','piel','lupa'],
     ['Saliva','Una persona sin lesiones tiene una PCR positiva para VHH-8 en saliva.','Genoma en secreciones','ADN viral en saliva',2,'El VHH-8 puede eliminarse en saliva sin síntomas. La detección del genoma en una secreción no demuestra una neoplasia.','boca','adn']
    ]]
  ],
  oral:['Virus y tumor','¿Qué comparten el VEB y el VHH-8 y qué pistas te permiten distinguirlos en un parcial?','Los dos son gammaherpesvirus con potencial oncogénico. El VEB se asocia al linfoma de Burkitt y persiste en linfocitos B. El VHH-8 se vincula al sarcoma de Kaposi y también a enfermedades linfoides.','linfocito','vasos']
 }
};
