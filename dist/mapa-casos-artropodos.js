// Los nombres de las dos familias de garrapatas se conservan al comparar especies.
export const cursos={
 'triatoma-infestans':{
  subtitulo:'Vinchuca · vector biológico de Trypanosoma cruzi',
  fuentes:[
   ['Ministerio de Salud · Chagas y la vinchuca','https://www.argentina.gob.ar/salud/chagas/chagas-y-la-vinchuca'],
   ['Ministerio de Salud · Guía de vigilancia vectorial','https://www.argentina.gob.ar/sites/default/files/2021/07/guia_vectorial_chagas.pdf'],
   ['CDC · Ciclo de T. cruzi','https://www.cdc.gov/dpdx/trypanosomiasisamerican/index.html']
  ],
  ejes:[
   ['Transmisión','Cambiá el contacto','¿Qué paso del ciclo se vuelve posible?',
    ['La vinchuca adquiere T. cruzi','El parásito entra en la persona','Falta la puerta de entrada'],
    [
     ['Rascado','Al rascarse, una persona arrastra material fecal de la vinchuca infectada hasta una excoriación. ¿Qué permite ese contacto?','Piel lesionada','Entrada del parásito',1,'Los tripomastigotas metacíclicos de las heces penetran por la lesión. La saliva de la vinchuca no es el vehículo de T. cruzi.','heces','piel'],
     ['Piel intacta','Hay deyecciones con parásitos sobre el antebrazo. La piel está íntegra y no hubo contacto con ojos ni otras mucosas.','Barrera conservada','Sin entrada por esa vía',2,'El depósito de heces y la entrada del parásito son dos eventos distintos. El contacto con la conjuntiva cambiaría el riesgo.','piel','barrera'],
     ['Hematofagia','Una ninfa que no estaba infectada toma sangre de un mamífero con parasitemia. No se depositan heces sobre la piel.','Ingestión de parásitos','Infección del vector',0,'La vinchuca puede adquirir T. cruzi al alimentarse. Las formas sanguíneas se transforman en su tubo digestivo.','sangre','ninfaTriatoma']
    ]
   ],
   ['Formas','Cambiá el compartimento','¿Qué forma de T. cruzi corresponde?',
    ['Tripomastigota sanguíneo','Amastigota','Epimastigota'],
    [
     ['Intestino medio','Tras la comida de sangre, aumenta el número de parásitos por división en el intestino de la vinchuca. ¿Qué forma prolifera allí?','División en el insecto','Epimastigota',2,'El epimastigota prolifera en el intestino medio. En el intestino posterior aparecen los tripomastigotas metacíclicos infectantes.','intestino','epimastigota'],
     ['Sangre ingerida','La vinchuca acaba de alimentarse. ¿Qué forma llegó con la sangre del mamífero antes de transformarse en el intestino del insecto?','Diseminación en sangre','Tripomastigota sanguíneo',0,'El tripomastigota sanguíneo viaja entre tejidos e infecta al vector. La multiplicación en el mamífero ocurre dentro de células.','sangre','tripomastigota'],
     ['Miocardio','Un paciente tiene parasitemia baja, pero persisten grupos de parásitos en división dentro de los cardiomiocitos.','División intracelular','Amastigota',1,'El amastigota es la forma replicativa del mamífero. Los tripomastigotas salen de la célula y llegan a la circulación.','corazon','amastigota']
    ]
   ],
   ['Desarrollo','Cambiá el hallazgo','¿Qué etapa de la vinchuca reconocés?',
    ['Ninfa','Huevo','Adulto'],
    [
     ['Sin alas','Se halla un ejemplar hematófago junto a varios restos de muda. Tiene el aspecto de una vinchuca pequeña y carece de alas funcionales.','Desarrollo incompleto','Ninfa hematófaga',0,'La vinchuca tiene cinco estadios ninfales y carece de pupa. Una ninfa infectada también puede transmitir T. cruzi.','lupa','ninfaTriatoma'],
     ['Última muda','Una vinchuca aislada llegó volando a una vivienda donde no se hallaron huevos ni mudas. ¿Qué estadio pudo dispersarse así?','Madurez sexual','Adulto alado',2,'Con la última muda aparecen las alas funcionales. Tanto las hembras como los machos adultos son hematófagos.','personaje','adulto'],
     ['Antes de eclosionar','En una grieta se observa una estructura inmóvil con embrión. De ella saldrá una forma hematófaga sin pasar por pupa.','Desarrollo embrionario','Huevo',1,'Del huevo sale la primera ninfa. La vinchuca adquiere habitualmente T. cruzi al alimentarse de un mamífero infectado.','lupa','huevo']
    ]
   ]
  ],
  oral:['Vivienda y riesgo','En una casa hallan ninfas, huevos y mudas. ¿Qué sugiere esto? Explicá cómo adquiere y transmite T. cruzi una ninfa y qué conclusión no podés sacar sobre los habitantes.','Los estadios inmaduros sugieren colonización local. La ninfa ingiere tripomastigotas sanguíneos. En su intestino se multiplican epimastigotas y se forman tripomastigotas metacíclicos. Estos salen con las heces y pueden entrar por una lesión o mucosa. El hallazgo domiciliario no diagnostica infección humana.','huevo','lupa']
 },
 'sarcoptes-scabiei':{
  subtitulo:'Ácaro excavador · escabiosis humana',
  fuentes:[
   ['CDC · Ciclo de Sarcoptes scabiei','https://www.cdc.gov/dpdx/scabies/index.html'],
   ['CDC · Escabiosis y diagnóstico','https://www.cdc.gov/scabies/about/index.html'],
   ['CDC · Escabiosis costrosa','https://www.cdc.gov/scabies/hcp/clinical-overview/index.html']
  ],
  ejes:[
   ['Lesiones','Cambiá la presentación','¿Qué explica mejor el cuadro?',
    ['Dermatitis por ácaro animal','Escabiosis clásica','Escabiosis costrosa'],
    [
     ['Entre los dedos','Varias personas de la casa tienen picazón al acostarse. Hay surcos interdigitales y en las muñecas, aunque se encontraron muy pocos ácaros.','Surcos en capa córnea','Escabiosis clásica',1,'La hembra fecundada excava el estrato córneo y deposita huevos. El contacto cutáneo estrecho y prolongado favorece la transmisión.','mano','piel'],
     ['Placas gruesas','En una residencia aparecen varios casos tras cuidar a un paciente inmunodeprimido con hiperqueratosis extensa y escaso prurito.','Gran carga de ácaros','Escabiosis costrosa',2,'La forma costrosa es muy contagiosa. La intensidad del prurito puede ser baja aunque haya gran cantidad de ácaros.','piel','alerta'],
     ['Contacto canino','Luego de cuidar a un perro con sarna aparecen pápulas que ceden solas al terminar el contacto. No se forman surcos persistentes.','Sin ciclo persistente','Dermatitis transitoria',0,'Las variantes animales de Sarcoptes pueden causar picazón transitoria en humanos. Por lo general, no mantienen su ciclo en nuestra piel.','perro','erupcion']
    ]
   ],
   ['Prurito','Cambiá el antecedente','¿Qué explica el momento de la picazón?',
    ['Sensibilización inicial','Inflamación residual','Memoria inmunitaria'],
    [
     ['Primera infestación','Una persona sin episodios previos pudo contagiar a su pareja durante las semanas en que todavía no sentía picazón.','Respuesta tardía','Sensibilización inicial',0,'La hipersensibilidad a componentes del ácaro y sus excretas tarda en aparecer. Durante este intervalo la persona puede transmitir la infestación.','reloj','inflamacion'],
     ['Nueva infestación','Dos convivientes se exponen al mismo tiempo. Quien ya había tenido escabiosis desarrolla síntomas en apenas unos días.','Sensibilización previa','Respuesta más rápida',2,'La memoria inmunitaria acorta el intervalo hasta la picazón. La aparición rápida de síntomas no exige una mayor cantidad de ácaros.','memoria','erupcion'],
     ['Tras la eliminación','Tras confirmar la eliminación de los ácaros, la picazón disminuye lentamente y no aparecen nuevos surcos.','Respuesta a antígenos','Prurito residual',1,'La inflamación puede persistir después de eliminar al ácaro. El prurito aislado no demuestra que queden ejemplares vivos.','piel','inflamacion']
    ]
   ],
   ['Ciclo','Cambiá el rasgo','¿Qué forma del ácaro observás?',
    ['Ninfa','Hembra adulta','Larva'],
    [
     ['Surco con huevos','En una galería del estrato córneo hay huevos en fila detrás del ejemplar que continúa avanzando. ¿Qué forma produjo el surco?','Excavación y puesta','Hembra adulta',1,'La hembra fecundada origina el surco característico. Los huevos eclosionan y liberan larvas que llegan a la superficie cutánea.','piel','huevo'],
     ['Tras la eclosión','Un ácaro recién eclosionado tiene tantas patas como un piojo adulto. ¿Qué fase de Sarcoptes evita confundirlos?','Seis patas','Larva',2,'La larva es hexápoda. Contar solo sus patas puede inducir a clasificarla como insecto, aunque Sarcoptes es un ácaro.','huevo','larva'],
     ['Tras la primera muda','Se cuentan ocho patas en un ejemplar que ya mudó, pero que aún deberá volver a mudar antes de reproducirse.','Ocho patas, inmadura','Ninfa',0,'Las ninfas y los adultos tienen ocho patas. Para distinguirlos también importa la madurez del ejemplar.','lupa','personaje']
    ]
   ]
  ],
  oral:['Prurito y carga','Una familia tiene prurito nocturno y surcos, pero un examen fue negativo. Otro paciente tiene costras extensas y casi no se rasca. ¿Cómo explicás la diferencia y qué confirmaría la infestación?','En la forma clásica, la hipersensibilidad puede causar prurito intenso con pocos ácaros, fáciles de pasar por alto. En la forma costrosa puede haber una carga enorme y gran contagiosidad pese al escaso prurito. Ver ácaros, huevos o heces del parásito confirma la infestación.','muestra','lupa']
 },
 'pediculus-humanus':{
  subtitulo:'Piojo humano · formas de la cabeza y del cuerpo',
  fuentes:[
   ['CDC · Biología de Pediculus humanus','https://www.cdc.gov/dpdx/pediculosis/index.html'],
   ['CDC · Piojos de la cabeza','https://www.cdc.gov/lice/about/head-lice.html'],
   ['CDC · Piojos del cuerpo','https://www.cdc.gov/lice/about/body-lice.html'],
   ['CDC · Ladilla y localización','https://www.cdc.gov/dpdx/pthiriasis/index.html']
  ],
  ejes:[
   ['Diagnóstico','Cambiá lo que observás','¿Qué conclusión permite el hallazgo?',
    ['Escama compatible con caspa','Evidencia de infestación activa','Resto de una infestación previa'],
    [
     ['En la nuca','Ya no hay prurito y solo se ven liendres lejanas a la raíz, pero detrás de una oreja se encuentra una ninfa móvil.','Piojo vivo','Infestación activa',1,'Encontrar una ninfa o un adulto vivo confirma actividad. La nuca y la región detrás de las orejas son localizaciones frecuentes.','pelo','lupa'],
     ['A varios centímetros','Una niña sigue con picazón. Solo se identifican cubiertas abiertas sin embrión, cementadas lejos de la raíz. ¿Qué prueban esas cubiertas?','Liendres ya abiertas','Evidencia pasada',2,'Al crecer el pelo, las cubiertas vacías se alejan de la raíz. Por sí solas no demuestran que sigan vivos los piojos.','pelo','reloj'],
     ['Partícula suelta','En un compañero de curso aparecen partículas blancas irregulares que se desprenden al rozarlas. No hay insectos visibles.','Sin fijación al pelo','Probable descamación',0,'Las liendres quedan firmemente cementadas al tallo. Una escama que se desprende con facilidad orienta a caspa.','mano','pelo']
    ]
   ],
   ['Localización','Cambiá el sitio de la puesta','¿Qué ectoparásito encaja mejor?',
    ['Pediculus de la cabeza','Pediculus del cuerpo','Pthirus pubis'],
    [
     ['En las costuras','Hay excoriaciones en el tronco, pero la puesta se concentra en las costuras de la ropa. Los ejemplares se acercan a la piel para comer.','Refugio en la ropa','Pediculosis corporal',1,'El piojo del cuerpo vive y ovipone en la ropa. Puede transmitir agentes de tifus epidémico, fiebre de las trincheras y fiebre recurrente.','ropa','vector'],
     ['En la raíz del pelo','Dos hermanos tienen insectos alargados vivos detrás de las orejas y huevos cementados cerca de la raíz. Las costuras están libres.','Fijación al cabello','Pediculosis de cabeza',0,'La variedad capitis completa el ciclo en el cabello. El contacto directo entre cabezas es la principal vía de transmisión.','cabeza','pelo'],
     ['En vello grueso','Se identifican adultos anchos, de abdomen corto y uñas posteriores potentes, adheridos al vello de la axila.','Sujeción al vello','Pediculosis pubiana',2,'La morfología similar a un cangrejo orienta a Pthirus pubis, un género distinto de Pediculus.','pelo','lupa']
    ]
   ],
   ['Desarrollo','Cambiá el momento del ciclo','¿Qué estadio del piojo identificás?',
    ['Ninfa','Adulto','Liendre'],
    [
     ['Recién nacido','El ejemplar ya toma sangre, aunque aún debe mudar varias veces para alcanzar la madurez sexual.','Eclosión sin fase pupal','Ninfa hematófaga',0,'El piojo tiene metamorfosis incompleta. Del huevo sale una ninfa parecida al adulto, de menor tamaño y todavía inmadura.','huevo','sangre'],
     ['Antes de eclosionar','Se observa una cubierta oval adherida al cabello. En su interior hay un embrión que todavía no se alimenta del huésped.','Huevo cementado','Liendre',2,'La liendre contiene al embrión en desarrollo. Carece de movilidad propia y no se alimenta de sangre.','pelo','huevo'],
     ['Después de las mudas','Un insecto sin alas se alimenta de sangre y deposita huevos. ¿Qué estadio reúne ambas capacidades?','Madurez reproductiva','Piojo adulto',1,'Los adultos y las ninfas son hematófagos. Se desplazan caminando y carecen de alas y de patas adaptadas al salto.','sangre','adulto']
    ]
   ]
  ],
  oral:['Géneros y actividad','Un alumno cuenta al piojo de la cabeza y al del cuerpo como dos géneros. Corregí la lista hasta reunir cuatro géneros, diferenciá ambos piojos por la puesta y justificá cómo probar actividad en la cabeza.','Pediculus, Pthirus, Sarcoptes y Pulex son cuatro géneros. El piojo de la cabeza y el del cuerpo pertenecen a Pediculus humanus. Uno fija huevos al cabello y el otro a las costuras de la ropa. Una ninfa o un adulto vivo en la cabeza confirma actividad. Las cubiertas vacías solas no alcanzan.','cabeza','ropa']
 },
 'pthirus-pubis':{
  subtitulo:'Ladilla · insecto hematófago del vello humano',
  fuentes:[
   ['CDC · Morfología y ciclo de Pthirus pubis','https://www.cdc.gov/dpdx/pthiriasis/index.html'],
   ['CDC · Transmisión y signos de la pediculosis pubiana','https://www.cdc.gov/lice/about/pubic-lice.html'],
   ['CDC · Comparación con Pediculus','https://www.cdc.gov/dpdx/pediculosis/index.html'],
   ['CDC · Comparación con Sarcoptes','https://www.cdc.gov/dpdx/scabies/index.html']
  ],
  ejes:[
   ['Morfología','Cambiá el aspecto del adulto','¿Qué género reconocés?',
    ['Sarcoptes','Pediculus','Pthirus'],
    [
     ['Pinzas grandes','En las pestañas de un adulto hay un insecto ancho con uñas muy desarrolladas en el segundo y tercer par de patas.','Agarre del vello grueso','Pthirus',2,'La ladilla tiene aspecto de cangrejo. Sus uñas le permiten aferrarse al vello y permanecer cerca de la piel del huésped.','lupa','pelo'],
     ['Cuerpo alargado','El paciente refiere picazón en la nuca. El insecto tiene tres pares de patas y el abdomen es mucho más largo que ancho.','Agarre del cabello','Pediculus',1,'El adulto de Pediculus es más largo que ancho. La distribución en el cuero cabelludo refuerza la identificación.','cabeza','lupa'],
     ['Cuerpo redondeado','En una lesión pruriginosa se observa un adulto redondeado con cuatro pares de patas dentro de una galería superficial.','Excavación en la piel','Sarcoptes',0,'La hembra del ácaro excava el estrato córneo. Los piojos adultos tienen seis patas y se mantienen en la superficie.','piel','lupa']
    ]
   ],
   ['Contagio','Cambiá la exposición','¿Qué papel tiene en la transmisión de la ladilla?',
    ['Es la vía más frecuente','Es una vía indirecta ocasional','No es una fuente de Pthirus'],
    [
     ['Contacto íntimo','Las parejas de una persona infestada tuvieron contacto directo entre las zonas con vello, sin compartir ropa de cama.','Paso entre personas','Vía directa habitual',0,'La pediculosis pubiana suele transmitirse durante el contacto sexual. La proximidad permite que el insecto pase de un huésped a otro.','piel','personaje'],
     ['Mascota','La única exposición que se propone es convivir con un perro que se rasca y presenta insectos entre el pelo.','Especificidad humana','Sin reservorio canino',2,'Pthirus pubis vive en el ser humano. Las mascotas pueden tener otros artrópodos, pero no transmiten la ladilla humana.','perro','barrera'],
     ['Ropa de cama','Una persona compartió sábanas recién usadas con alguien infestado, sin contacto corporal entre ambos.','Contacto con fómites','Vía indirecta ocasional',1,'La transmisión por textiles es posible y menos frecuente. La ladilla necesita alimentarse de sangre humana y sobrevive poco tiempo fuera del huésped.','ropa','reloj']
    ]
   ],
   ['Manifestaciones','Cambiá el hallazgo','¿Qué mecanismo lo explica?',
    ['Hipersensibilidad a la saliva','Fijación del huevo al pelo','Alimentación hematófaga'],
    [
     ['Prurito intenso','La intensidad de la picazón supera lo esperable por el número de insectos. ¿Qué reacción del huésped explica el síntoma?', 'Respuesta del huésped','Reacción a la saliva',0,'La saliva que el piojo deposita al picar puede desencadenar hipersensibilidad. El rascado puede lesionar la piel.','picadura','inflamacion'],
     ['Contenido intestinal','Un ejemplar que aún no se reproduce ya contiene sangre humana en el tubo digestivo. ¿Qué función comparte con el adulto?','Ingestión de sangre','Hematofagia',2,'Las ninfas y los adultos se alimentan de sangre. La capacidad de picar ya está presente antes de la madurez sexual.','personaje','sangre'],
     ['Estructura inmóvil','En el vello persisten estructuras ovaladas inmóviles que no se desprenden al rozarlas. Algunas contienen un embrión.','Puesta con adhesión','Liendre fija',1,'La hembra cementa el huevo al vello. La presencia de una ninfa o un adulto vivo permite demostrar que la infestación está activa.','pelo','huevo']
    ]
   ]
  ],
  oral:['Una localización atípica','Un adulto tiene prurito palpebral y un insecto vivo en las pestañas. ¿Cómo distinguirías Pthirus de Pediculus y de Sarcoptes sin basarte solo en la localización?','Pthirus también puede fijarse a las pestañas. Tiene seis patas, cuerpo ancho y grandes pinzas en los dos pares posteriores. Pediculus también tiene seis patas, pero es alargado. El adulto de Sarcoptes tiene ocho y la hembra excava surcos en la capa córnea.','ojo','lupa']
 },
 'pulex-irritans':{
  subtitulo:'Pulga humana · insecto sin alas y con metamorfosis completa',
  fuentes:[
   ['CDC · Pulgas y caracteres de Pulex irritans','https://www.cdc.gov/dpdx/fleas/index.html'],
   ['CDC · Ciclo de Dipylidium caninum','https://www.cdc.gov/dpdx/dipylidium/index.html'],
   ['CDC · Comparación con garrapatas','https://www.cdc.gov/dpdx/ticks/index.html'],
   ['CDC · Comparación con piojos','https://www.cdc.gov/dpdx/pediculosis/index.html']
  ],
  ejes:[
   ['Identificación','Cambiá el adulto observado','¿Qué artrópodo se ajusta a los rasgos?',
    ['Piojo de la cabeza','Garrapata dura','Pulga'],
    [
     ['Patas posteriores','Un ectoparásito sin alas escapa de un salto. De frente resulta estrecho y tiene el tercer par de patas muy desarrollado.','Compresión lateral','Pulga',2,'Las pulgas son insectos sin alas que saltan. En Pulex irritans faltan los peines genal y pronotal, dos hileras de espinas.','lupa','personaje'],
     ['Uñas prensiles','Un insecto aplanado de dorso a vientre camina por la nuca, se aferra al pelo con uñas y no salta.','Agarre del cabello','Piojo de la cabeza',0,'Los piojos se sujetan con las uñas y se desplazan caminando. Las pulgas tienen patas posteriores adaptadas al salto.','pelo','cabeza'],
     ['Escudo dorsal','Tras una excursión aparece un adulto fijado a la piel. Presenta ocho patas y una placa rígida que cubre parte del dorso.','Arácnido con escudo','Garrapata dura',1,'El escudo dorsal identifica a la familia Ixodidae. La larva de garrapata tiene seis patas y el adulto tiene ocho.','piel','garrapata']
    ]
   ],
   ['Papel sanitario','Cambiá el encuentro con la pulga','¿Qué mecanismo explica el daño?',
    ['Reacción a la picadura','Ingestión de un intermediario','Transmisión vectorial bacteriana'],
    [
     ['Pulga ingerida','Un chico elimina proglótides de Dipylidium caninum y el perro tiene pulgas. ¿Cómo llegó el cestodo al intestino del chico?','Cisticercoide ingerido','Cestodo intestinal',1,'La pulga actúa como hospedador intermediario. Es habitual que pertenezca a Ctenocephalides. El cestodo llega al intestino por ingestión, no por picadura.','boca','intestino'],
     ['Pápulas','Tras varias picaduras aparecen pápulas agrupadas que pican. El cuadro queda limitado a las zonas de contacto.','Respuesta a la saliva','Pulicosis',0,'Las proteínas salivales pueden desencadenar una reacción local. El prurito puede deberse a la picadura sin que se transmita un agente infeccioso.','picadura','erupcion'],
     ['Pulga de rata','En un foco de peste, el vínculo entre roedores y personas involucra a Xenopsylla cheopis. ¿Qué papel cumple esa pulga?','Bacteria transmitida','Riesgo de peste',2,'Xenopsylla cheopis es un vector clásico de peste. La capacidad de transmitir un agente depende de la especie de pulga.','roedor','alerta']
    ]
   ],
   ['Metamorfosis','Cambiá la fase','¿Qué estadio de la pulga reconocés?',
    ['Larva','Pupa','Adulto'],
    [
     ['En el ambiente','En la cama de una mascota hay formas alargadas que consumen restos orgánicos. Todavía no se alimentan sobre el animal.','Nutrición ambiental','Larva',0,'La larva de la pulga vive en el ambiente. Tras completar el desarrollo larvario forma un capullo y pasa a la fase de pupa.','suelo','larva'],
     ['Sobre el huésped','La forma hallada sobre el perro escapa de un salto y tiene sangre en el aparato digestivo. ¿En qué fase puede picar?','Hematofagia','Adulto',2,'En la pulga, la hematofagia corresponde al adulto. Los huevos y las formas inmaduras explican por qué importa también el ambiente.','picadura','sangre'],
     ['En el capullo','En el ambiente queda una forma que terminó de alimentarse. Dentro de una cubierta se transforma antes de comenzar a saltar.','Transformación interna','Pupa',1,'La pupa separa la larva del adulto en una metamorfosis completa. En el ciclo del piojo se pasa de ninfa a adulto sin pupa.','suelo','reloj']
    ]
   ]
  ],
  oral:['Identificación y daño','Una pulga sin peines aparece en una casa con un caso de dipilidiasis. ¿Alcanza para identificar a Pulex irritans? Diferenciá la vía de adquisición del cestodo del origen de las pápulas.','Xenopsylla cheopis también carece de peines. En Pulex orientan la frente redondeada y la cerda situada debajo del ojo. Para adquirir Dipylidium se ingiere una pulga con cisticercoide. Las pápulas pueden deberse solo a la reacción frente a la saliva de una pulga que pica.','lupa','ojo']
 },
 'ixodidae':{
  subtitulo:'Familia de garrapatas duras · arácnidos hematófagos',
  fuentes:[
   ['CDC · Ciclos y géneros de garrapatas','https://www.cdc.gov/dpdx/ticks/index.html'],
   ['Manual MSD · Morfología de Ixodidae','https://www.msdvetmanual.com/integumentary-system/ticks/ixodid-ticks'],
   ['CDC · Daño por fijación y parálisis','https://www.cdc.gov/ticks/about/index.html'],
   ['CDC · Manifestaciones de la enfermedad de Lyme','https://www.cdc.gov/lyme/signs-symptoms/index.html']
  ],
  ejes:[
   ['Morfología','Cambiá el ejemplar','¿Qué identificás al combinar los rasgos?',
    ['Macho adulto de Ixodidae','Hembra adulta de Ixodidae','Larva de Ixodidae'],
    [
     ['Escudo anterior','En una garrapata sexualmente madura, la zona posterior del dorso se distiende al alimentarse y solo la anterior es rígida.','Dorso posterior flexible','Hembra adulta',1,'En la hembra adulta el escudo deja libre parte del dorso, que se expande durante la ingesta. Las ninfas también tienen escudo parcial.','garrapata','sangre'],
     ['Seis patas','Un ejemplar con escudo anterior recién eclosionado tiene tantas patas como un insecto adulto. ¿Qué estadio lo explica?','Primera fase móvil','Larva de garrapata',2,'La larva de garrapata tiene seis patas. Después de la muda, tanto la ninfa como el adulto tienen ocho.','huevo','larva'],
     ['Escudo completo','El ejemplar maduro tiene ocho patas y una placa rígida que apenas deja superficie dorsal libre para expandirse.','Dorso rígido extenso','Macho adulto',0,'En los machos de garrapatas duras el escudo ocupa prácticamente todo el dorso. La cobertura ayuda a distinguir los sexos en adultos.','lupa','adulto']
    ]
   ],
   ['Ciclo','Cambiá dónde ocurren las mudas','¿Qué ciclo de garrapata dura corresponde?',
    ['Un hospedador','Dos hospedadores','Tres hospedadores'],
    [
     ['Ambas afuera','Cada fase móvil se alimenta en un animal diferente. Las dos mudas ocurren en el suelo, aunque todos los animales sean de la misma especie.','Dos desprendimientos','Tres hospedadores',2,'Larva, ninfa y adulto se fijan por separado. Los tres encuentros pueden ser con animales de una misma especie.','suelo','garrapata'],
     ['Solo la segunda','Se observa la muda de larva a ninfa sobre un bovino. Luego la ninfa cae al suelo y el adulto vuelve a buscar dónde fijarse.','Una muda en el ambiente','Dos hospedadores',1,'La larva y la ninfa comparten el primer hospedador. La fase adulta requiere una segunda fijación.','larva','adulto'],
     ['Ambas en el animal','La primera caída al suelo desde que se fijó la larva ocurre cuando la hembra fecundada ya terminó de alimentarse.','Sin cambio en las mudas','Un hospedador',0,'Las tres fases móviles permanecen en el mismo hospedador. La hembra alimentada se desprende para depositar los huevos en el ambiente.','garrapata','huevo']
    ]
   ],
   ['Daño','Cambiá la manifestación','¿Qué mecanismo explica mejor el hallazgo?',
    ['Infección transmitida','Lesión mecánica local','Toxina salival'],
    [
     ['Debilidad ascendente','Durante una fijación prolongada aparece debilidad flácida que avanza desde las piernas. El cuadro mejora al cesar la fijación.','Acción neurotóxica','Parálisis por garrapata',2,'La saliva de ciertas garrapatas puede producir debilidad motora progresiva sin que intervenga una infección. Es un cuadro de urgencia.','garrapata','nervio'],
     ['Herida de fijación','En el momento de la fijación aparece una pequeña herida limitada al sitio donde se anclan las piezas bucales.','Penetración de la piel','Daño directo',1,'La fijación puede lesionar la piel por sí misma. Una herida local inmediata no demuestra transmisión de un patógeno.','picadura','piel'],
     ['Eritema migratorio','Tras una excursión en una zona endémica de Lyme, la marca de una picadura de Ixodes comienza a expandirse varios días después.','Transmisión de Borrelia','Sospecha de Lyme',0,'El eritema migratorio orienta a borreliosis de Lyme. Importan la especie de garrapata, la región y la evolución de la lesión.','picadura','erupcion']
    ]
   ]
  ],
  oral:['Clasificación y ciclo','Un alumno identifica una hembra adulta solo porque tiene ocho patas y escudo parcial. Además, cuenta tres hospedadores de la misma especie como uno. Corregí ambos razonamientos y nombrá dos especies de ectoparásitos.','Una ninfa también tiene ocho patas y escudo parcial. Hay que confirmar la madurez antes de asignar el sexo. Se cuentan los hospedadores sucesivos, aunque pertenezcan a la misma especie. Ixodidae y Argasidae son familias. Sarcoptes scabiei y Pulex irritans sí son especies.','garrapata','lupa']
 },
 'argasidae':{
  subtitulo:'Familia de garrapatas blandas · varias fases ninfales',
  fuentes:[
   ['Manual MSD · Morfología y hábitos de Argasidae','https://www.msdvetmanual.com/integumentary-system/ticks/argasid-ticks'],
   ['CDC · Familias y ciclos de garrapatas','https://www.cdc.gov/dpdx/ticks/index.html'],
   ['CDC · Fiebre recurrente por garrapatas blandas','https://www.cdc.gov/relapsing-fever/about/about-strf.html'],
   ['CDC · Fiebre recurrente por piojos','https://www.cdc.gov/relapsing-fever/about/about-lbrf.html']
  ],
  ejes:[
   ['Familia','Cambiá el rasgo del adulto','¿A qué familia de garrapatas apunta?',
    ['Ixodidae','Argasidae','El dato no distingue familias'],
    [
     ['Vista dorsal','En un adulto, las piezas bucales quedan ocultas desde arriba. La superficie es coriácea y no se distingue placa rígida.','Capítulo ventral','Argasidae',1,'En las garrapatas blandas adultas el capítulo se ubica por debajo del cuerpo. En la larva puede estar en el extremo anterior.','lupa','garrapata'],
     ['Patas','El informe dice «adulto de ocho patas». La imagen no permite valorar ni el dorso ni la posición de las piezas bucales.','Rasgo compartido','Familia indeterminada',2,'Ambas familias tienen adultos de ocho patas. Para diferenciarlas ayudan el escudo dorsal y la ubicación de las piezas bucales.','garrapata','lupa'],
     ['Placa dorsal','En el adulto se ven desde arriba las piezas bucales y una placa rígida limitada a la porción anterior del dorso.','Capítulo anterior','Ixodidae',0,'Las garrapatas duras poseen un escudo dorsal. Su extensión cambia según el sexo, pero está presente en ambos.','lupa','garrapata']
    ]
   ],
   ['Desarrollo','Cambiá la etapa de la garrapata blanda','¿Qué estadio explica la observación?',
    ['Adulto','Larva','Ninfa'],
    [
     ['Mudas sucesivas','El ejemplar ya tiene cuatro pares de patas, pero todavía alterna comidas de sangre y mudas antes de poder reproducirse.','Instares sucesivos','Fase ninfal',2,'Las garrapatas blandas suelen tener varios estadios ninfales con comidas de sangre entre mudas. En las duras hay un único estadio ninfal.','garrapata','reloj'],
     ['Puestas separadas','El mismo ejemplar vuelve a alimentarse entre dos tandas de huevos. ¿Qué etapa permite esas puestas sucesivas?','Reproducción repetida','Hembra adulta',0,'Las hembras de garrapatas blandas pueden alternar alimentación y puesta. Las duras suelen concentrar la puesta en una sola tanda.','sangre','huevo'],
     ['Primer estadio móvil','En una garrapata blanda con tres pares de patas las piezas bucales se ven desde arriba. ¿Qué etapa explica la aparente contradicción?','Tres pares de patas','Larva',1,'La larva es hexápoda. La posición ventral típica de las piezas bucales aparece en las ninfas y los adultos de Argasidae.','huevo','larva']
    ]
   ],
   ['Vectores','Cambiá el agente de la borreliosis','¿Qué vector se asocia clásicamente?',
    ['Ornithodoros, garrapata blanda','Ixodes, garrapata dura','Pediculus del cuerpo'],
    [
     ['B. hermsii','Hay picos febriles separados por días sin fiebre tras pasar la noche en una cabaña del oeste de EE. UU. Nadie recuerda una picadura.','Picadura breve nocturna','Ornithodoros',0,'Ornithodoros puede transmitir Borrelia hermsii. Las garrapatas blandas suelen permanecer en refugios y salir brevemente para alimentarse.','roedor','garrapata'],
     ['B. recurrentis','En un brote de fiebre recurrente epidémica asociado al hacinamiento se hallan insectos en las costuras de la ropa.','Transmisión por piojos','Pediculus del cuerpo',2,'El vector clásico de Borrelia recurrentis es el piojo del cuerpo. El patrón de fiebre por sí solo no identifica al artrópodo.','fiebre','ropa'],
     ['B. burgdorferi','Un viajero vuelve de una región endémica de Lyme con una lesión cutánea que se expande tras una caminata por el bosque.','Vector de Lyme','Ixodes',1,'Ciertas especies del género Ixodes transmiten Borrelia burgdorferi. El género bacteriano por sí solo no distingue una garrapata dura de una blanda.','erupcion','garrapata']
    ]
   ]
  ],
  oral:['Fiebre recurrente','Un viajero vuelve de una cabaña del oeste de EE. UU. con fiebre recurrente. No vio garrapatas al despertar. ¿Qué vector considerarías y qué cambiaría ante un brote por B. recurrentis?','Consideraría Ornithodoros, garrapata blanda asociada a B. hermsii. Sus ninfas y adultos se alimentan brevemente y regresan al refugio. La picadura puede pasar inadvertida. En un brote por B. recurrentis el vector clásico es el piojo del cuerpo. La fiebre sola no los distingue.','reloj','picadura']
 },
 'aedes-aegypti':{
  subtitulo:'Mosquito urbano · vector biológico de arbovirus',
  fuentes:[
   ['Ministerio de Salud · Aedes aegypti y dengue','https://www.argentina.gob.ar/salud/mosquitos/queesdengue'],
   ['CDC · Ciclo de Aedes','https://www.cdc.gov/mosquitoes/about/life-cycle-of-aedes-mosquitoes.html'],
   ['OMS · Transmisión del dengue','https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue'],
   ['CDC · Ciclos de la fiebre amarilla','https://www.cdc.gov/yellow-fever/causes-and-spread/']
  ],
  ejes:[
   ['Transmisión','Cambiá el momento de la infección','¿Qué ocurre en este punto del ciclo del dengue?',
    ['El mosquito adquiere el virus','El virus se disemina en el vector','Puede transmitirlo a una persona'],
    [
     ['Nueva picadura','Una hembra que ya completó la incubación extrínseca vuelve a picar. ¿Qué nueva posibilidad existe durante esa comida?','Inoculación con saliva','Transmisión al humano',2,'La hembra infectante puede transmitir el virus al picar. En la transmisión vectorial del Chagas, en cambio, el parásito sale con las heces.','mosquito','picadura'],
     ['Primera exposición','Una hembra que nunca estuvo infectada se alimenta de una persona con dengue que aún tiene viremia. ¿Qué paso se inicia?','Ingestión de sangre','Adquisición del virus',0,'El virus llega al intestino del mosquito con la sangre. Adquirirlo y poder transmitirlo son momentos distintos del ciclo.','sangre','intestino'],
     ['Entre picaduras','La infección del mosquito dejó de estar limitada al intestino, pero todavía no hay virus infectante en la saliva.','Incubación extrínseca','Diseminación interna',1,'Antes de la transmisión por saliva, el virus debe alcanzar las glándulas salivales. Esa multiplicación hace de Aedes un vector biológico.','intestino','replicacion']
    ]
   ],
   ['Ciclo','Cambiá el hallazgo en el recipiente','¿Qué fase reconocés?',
    ['Pupa','Huevo','Larva'],
    [
     ['Pared seca','Se vació un balde y ya no se observan formas nadadoras. En las paredes, cerca de la antigua línea de agua, quedan estructuras adheridas.','Resiste la desecación','Huevo',1,'Los huevos pueden persistir aunque el recipiente se seque. Al quedar cubiertos por agua, pueden eclosionar y liberar larvas.','agua','huevo'],
     ['Forma que se nutre','En un recipiente se observan formas móviles que consumen partículas en suspensión y aumentan de tamaño entre mudas.','Crecimiento acuático','Larva',2,'La larva se alimenta y pasa por varios estadios. La forma acuática que le sigue es la pupa.','agua','larva'],
     ['Antes del vuelo','Aunque todavía se mueve en el agua, esta fase dejó de alimentarse. El siguiente cambio dará lugar al mosquito alado.','Transformación final','Pupa',0,'La pupa permanece en el agua hasta que emerge el adulto. La secuencia huevo, larva, pupa y adulto corresponde a metamorfosis completa.','agua','pupaAedes']
    ]
   ],
   ['Prevención','Cambiá la medida preventiva','¿Qué eslabón se bloquea de forma más directa?',
    ['El desarrollo en el agua','La picadura a las personas','La persistencia de huevos'],
    [
     ['Cepillar paredes','Dos familias vacían los recipientes. Solo una cepilla además las paredes internas. ¿Qué reduce específicamente ese paso adicional?','Se retiran los huevos','Menos huevos adheridos',2,'El vaciado puede dejar huevos resistentes en las paredes. Cepillarlas ayuda a retirarlos y reduce la posibilidad de eclosión al volver a llover.','mano','huevo'],
     ['Evitar agua acumulada','Un balde sigue en el patio sin cepillarse, pero se mantiene boca abajo y ya no acumula agua después de la lluvia.','Sin medio acuático','Sin larvas ni pupas',0,'Las fases de larva y pupa requieren agua. Un recipiente que se mantiene seco impide su desarrollo, aunque puedan quedar huevos viables.','agua','barrera'],
     ['Mosquiteros','Con mallas intactas en las ventanas, se reduce el contacto con adultos aunque persistan formas acuáticas en el patio.','Barrera física','Menos contacto humano',1,'Las mallas dificultan la entrada de mosquitos adultos. Los recipientes del entorno pueden seguir albergando estadios inmaduros.','barrera','picadura']
    ]
   ]
  ],
  oral:['Vector y clasificación','Una persona afirma que todos los virus transmitidos por Aedes aegypti son flavivirus y que el mosquito transmite dengue apenas lo adquiere. Refutá ambas afirmaciones con ejemplos.','Dengue, Zika y fiebre amarilla en su ciclo urbano son ejemplos de flavivirus. El chikungunya es un alfavirus y comparte vector. En el dengue, entre la adquisición y la transmisión debe transcurrir la incubación extrínseca hasta que haya virus infectante en la saliva.','mosquito','virus']
 }
};
