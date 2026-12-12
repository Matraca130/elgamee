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
     ['Rascado','Una persona arrastra las heces de una vinchuca infectada hacia la lesión de la picadura.','Piel lesionada','Entrada del parásito',1,'Los tripomastigotas metacíclicos de las heces penetran por la lesión. La saliva de la vinchuca no es el vehículo de T. cruzi.','heces','piel'],
     ['Piel intacta','Las heces infectadas quedan en piel sana, lejos de heridas y mucosas.','Barrera conservada','Sin entrada por esa vía',2,'El depósito de heces y la entrada del parásito son dos eventos distintos. El contacto con la conjuntiva cambiaría el riesgo.','piel','barrera'],
     ['Hematofagia','Una ninfa sana ingiere sangre de un mamífero con tripomastigotas circulantes.','Ingestión de parásitos','Infección del vector',0,'La vinchuca puede adquirir T. cruzi al alimentarse. Las formas sanguíneas se transforman en su tubo digestivo.','sangre','ninfaTriatoma']
    ]
   ],
   ['Formas','Cambiá el compartimento','¿Qué forma de T. cruzi corresponde?',
    ['Tripomastigota sanguíneo','Amastigota','Epimastigota'],
    [
     ['Intestino medio','Buscás la forma que se multiplica en el tubo digestivo de la vinchuca.','División en el insecto','Epimastigota',2,'El epimastigota prolifera en el intestino medio. En el intestino posterior aparecen los tripomastigotas metacíclicos infectantes.','intestino','epimastigota'],
     ['Sangre ingerida','Identificá la forma que circulaba en el mamífero justo antes de alimentar a la vinchuca.','Diseminación en sangre','Tripomastigota sanguíneo',0,'El tripomastigota sanguíneo viaja entre tejidos e infecta al vector. La multiplicación en el mamífero ocurre dentro de células.','sangre','tripomastigota'],
     ['Miocardio','La forma observada se divide en el citoplasma de una célula muscular cardíaca.','División intracelular','Amastigota',1,'El amastigota es la forma replicativa del mamífero. Los tripomastigotas salen de la célula y llegan a la circulación.','corazon','amastigota']
    ]
   ],
   ['Desarrollo','Cambiá el hallazgo','¿Qué etapa de la vinchuca reconocés?',
    ['Ninfa','Huevo','Adulto'],
    [
     ['Sin alas','El insecto se alimenta de sangre y se parece al adulto, pero aún no tiene alas desarrolladas.','Desarrollo incompleto','Ninfa hematófaga',0,'La vinchuca tiene cinco estadios ninfales y carece de pupa. Una ninfa infectada también puede transmitir T. cruzi.','lupa','ninfaTriatoma'],
     ['Última muda','El ejemplar ya tiene alas desarrolladas y puede reproducirse.','Madurez sexual','Adulto alado',2,'Con la última muda aparecen las alas funcionales. Tanto las hembras como los machos adultos son hematófagos.','personaje','adulto'],
     ['Antes de eclosionar','La estructura inmóvil hallada en una grieta contiene un embrión.','Desarrollo embrionario','Huevo',1,'Del huevo sale la primera ninfa. La vinchuca adquiere habitualmente T. cruzi al alimentarse de un mamífero infectado.','lupa','huevo']
    ]
   ]
  ],
  oral:['Vigilancia','¿Por qué encontrar ninfas, huevos y mudas en una casa aporta más información que ver una sola vinchuca adulta?','Una adulta alada pudo entrar desde afuera. Los estadios inmaduros y las mudas sugieren colonización local. Ninguno confirma por sí solo infección humana.','huevo','lupa']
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
     ['Entre los dedos','Hay surcos finos en manos y muñecas, prurito nocturno intenso y convivientes con síntomas.','Surcos en capa córnea','Escabiosis clásica',1,'La hembra fecundada excava el estrato córneo y deposita huevos. El contacto cutáneo estrecho y prolongado favorece la transmisión.','mano','piel'],
     ['Placas gruesas','Una persona inmunodeprimida tiene placas hiperqueratósicas y muchísimos ácaros, pero le pica poco.','Gran carga de ácaros','Escabiosis costrosa',2,'La forma costrosa es muy contagiosa. La intensidad del prurito puede ser baja aunque haya gran cantidad de ácaros.','piel','alerta'],
     ['Contacto canino','Tras el contacto con un perro con sarna, la irritación cede sola y no aparecen nuevos surcos.','Sin ciclo persistente','Dermatitis transitoria',0,'Las variantes animales de Sarcoptes pueden causar picazón transitoria en humanos. Por lo general, no mantienen su ciclo en nuestra piel.','perro','erupcion']
    ]
   ],
   ['Prurito','Cambiá el antecedente','¿Qué explica el momento de la picazón?',
    ['Sensibilización inicial','Inflamación residual','Memoria inmunitaria'],
    [
     ['Primera infestación','Tras el primer contacto efectivo pasan varias semanas sin síntomas antes del prurito.','Respuesta tardía','Sensibilización inicial',0,'La hipersensibilidad a componentes del ácaro y sus excretas tarda en aparecer. Durante este intervalo la persona puede transmitir la infestación.','reloj','inflamacion'],
     ['Nueva infestación','Tras una nueva exposición efectiva, una persona que ya tuvo sarna siente prurito en pocos días.','Sensibilización previa','Respuesta más rápida',2,'La memoria inmunitaria acorta el intervalo hasta la picazón. La aparición rápida de síntomas no exige una mayor cantidad de ácaros.','memoria','erupcion'],
     ['Tras la eliminación','Se erradicaron los ácaros, pero la picazón persiste por un tiempo sin nuevos surcos.','Respuesta a antígenos','Prurito residual',1,'La inflamación puede persistir después de eliminar al ácaro. El prurito aislado no demuestra que queden ejemplares vivos.','piel','inflamacion']
    ]
   ],
   ['Ciclo','Cambiá el rasgo','¿Qué forma del ácaro observás?',
    ['Ninfa','Hembra adulta','Larva'],
    [
     ['Surco con huevos','Un ácaro excava una galería permanente en el estrato córneo y deja huevos detrás.','Excavación y puesta','Hembra adulta',1,'La hembra fecundada origina el surco característico. Los huevos eclosionan y liberan larvas que llegan a la superficie cutánea.','piel','huevo'],
     ['Tras la eclosión','El ejemplar recién salido del huevo tiene tres pares de patas.','Seis patas','Larva',2,'La larva es hexápoda. Contar solo sus patas puede inducir a clasificarla como insecto, aunque Sarcoptes es un ácaro.','huevo','larva'],
     ['Tras la primera muda','Se observan cuatro pares de patas en una forma inmadura que aún debe mudar.','Ocho patas, inmadura','Ninfa',0,'Las ninfas y los adultos tienen ocho patas. Para distinguirlos también importa la madurez del ejemplar.','lupa','personaje']
    ]
   ]
  ],
  oral:['Confirmación','¿Qué hallazgos confirman una escabiosis y por qué un examen negativo puede fallar?','La observación del ácaro, de sus huevos o de sus heces confirma la infestación. En la forma clásica suele haber pocos ácaros y pueden pasar inadvertidos.','muestra','lupa']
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
     ['En la nuca','Un insecto alargado de seis patas se mueve entre los cabellos y se aferra con sus uñas.','Piojo vivo','Infestación activa',1,'Encontrar una ninfa o un adulto vivo confirma actividad. La nuca y la región detrás de las orejas son localizaciones frecuentes.','pelo','lupa'],
     ['A varios centímetros','Solo ves cubiertas vacías, firmemente adheridas a cabellos lejos del cuero cabelludo.','Liendres ya abiertas','Evidencia pasada',2,'Al crecer el pelo, las cubiertas vacías se alejan de la raíz. Por sí solas no demuestran que sigan vivos los piojos.','pelo','reloj'],
     ['Partícula suelta','Una lámina blanca irregular se desprende al deslizar los dedos por el pelo.','Sin fijación al pelo','Probable descamación',0,'Las liendres quedan firmemente cementadas al tallo. Una escama que se desprende con facilidad orienta a caspa.','mano','pelo']
    ]
   ],
   ['Localización','Cambiá el sitio de la puesta','¿Qué ectoparásito encaja mejor?',
    ['Pediculus de la cabeza','Pediculus del cuerpo','Pthirus pubis'],
    [
     ['En las costuras','Los huevos y ejemplares alargados están en la ropa interior. El insecto pasa a la piel para alimentarse.','Refugio en la ropa','Pediculosis corporal',1,'El piojo del cuerpo vive y ovipone en la ropa. Puede transmitir agentes de tifus epidémico, fiebre de las trincheras y fiebre recurrente.','ropa','vector'],
     ['En la raíz del pelo','Hay liendres cerca del cuero cabelludo y piojos alargados vivos detrás de las orejas.','Fijación al cabello','Pediculosis de cabeza',0,'La variedad capitis completa el ciclo en el cabello. El contacto directo entre cabezas es la principal vía de transmisión.','cabeza','pelo'],
     ['En vello grueso','Los adultos adheridos al vello pubiano son cortos, anchos y tienen grandes pinzas.','Sujeción al vello','Pediculosis pubiana',2,'La morfología similar a un cangrejo orienta a Pthirus pubis, un género distinto de Pediculus.','pelo','lupa']
    ]
   ],
   ['Desarrollo','Cambiá el momento del ciclo','¿Qué estadio del piojo identificás?',
    ['Ninfa','Adulto','Liendre'],
    [
     ['Recién nacido','La forma que sale del huevo ya se mueve y necesita alimentarse de sangre.','Eclosión sin fase pupal','Ninfa hematófaga',0,'El piojo tiene metamorfosis incompleta. Del huevo sale una ninfa parecida al adulto, de menor tamaño y todavía inmadura.','huevo','sangre'],
     ['Antes de eclosionar','La estructura oval está fijada a un cabello y contiene un embrión.','Huevo cementado','Liendre',2,'La liendre contiene al embrión en desarrollo. Carece de movilidad propia y no se alimenta de sangre.','pelo','huevo'],
     ['Después de las mudas','El insecto ya puede reproducirse y sigue necesitando sangre humana.','Madurez reproductiva','Piojo adulto',1,'Los adultos y las ninfas son hematófagos. Se desplazan caminando y carecen de alas y de patas adaptadas al salto.','sangre','adulto']
    ]
   ]
  ],
  oral:['Cuatro géneros','Si te piden cuatro géneros de ectoparásitos humanos, ¿cómo evitás contar dos veces a Pediculus?','Podés nombrar Pediculus, Pthirus, Sarcoptes y Pulex. Los piojos de cabeza y cuerpo pertenecen a Pediculus humanus y cuentan como un solo género.','cabeza','ropa']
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
     ['Pinzas grandes','El insecto es corto y ancho. El segundo y el tercer par de patas terminan en grandes uñas prensiles.','Agarre del vello grueso','Pthirus',2,'La ladilla tiene aspecto de cangrejo. Sus uñas le permiten aferrarse al vello y permanecer cerca de la piel del huésped.','lupa','pelo'],
     ['Cuerpo alargado','Un insecto de seis patas y abdomen alargado se desplaza entre los cabellos de la nuca.','Agarre del cabello','Pediculus',1,'El adulto de Pediculus es más largo que ancho. La distribución en el cuero cabelludo refuerza la identificación.','cabeza','lupa'],
     ['Cuerpo redondeado','Se observa un adulto diminuto de ocho patas al final de un surco de la epidermis.','Excavación en la piel','Sarcoptes',0,'La hembra del ácaro excava el estrato córneo. Los piojos adultos tienen seis patas y se mantienen en la superficie.','piel','lupa']
    ]
   ],
   ['Contagio','Cambiá la exposición','¿Qué papel tiene en la transmisión de la ladilla?',
    ['Es la vía más frecuente','Es una vía indirecta ocasional','No es una fuente de Pthirus'],
    [
     ['Contacto íntimo','Dos adultos tienen contacto corporal íntimo con contacto directo de las zonas con vello.','Paso entre personas','Vía directa habitual',0,'La pediculosis pubiana suele transmitirse durante el contacto sexual. La proximidad permite que el insecto pase de un huésped a otro.','piel','personaje'],
     ['Mascota','La única exposición planteada es el contacto con un perro que tiene ectoparásitos.','Especificidad humana','Sin reservorio canino',2,'Pthirus pubis vive en el ser humano. Las mascotas pueden tener otros artrópodos, pero no transmiten la ladilla humana.','perro','barrera'],
     ['Ropa de cama','Una persona usa sábanas recién utilizadas por alguien con pediculosis pubiana.','Contacto con fómites','Vía indirecta ocasional',1,'La transmisión por textiles es posible y menos frecuente. La ladilla necesita alimentarse de sangre humana y sobrevive poco tiempo fuera del huésped.','ropa','reloj']
    ]
   ],
   ['Manifestaciones','Cambiá el hallazgo','¿Qué mecanismo lo explica?',
    ['Hipersensibilidad a la saliva','Fijación del huevo al pelo','Alimentación hematófaga'],
    [
     ['Prurito intenso','Una persona con ladillas presenta mucha picazón en la zona afectada. ¿Qué explica esa reacción?', 'Respuesta del huésped','Reacción a la saliva',0,'La saliva que el piojo deposita al picar puede desencadenar hipersensibilidad. El rascado puede lesionar la piel.','picadura','inflamacion'],
     ['Contenido intestinal','Una ninfa móvil presenta sangre en su tubo digestivo.','Ingestión de sangre','Hematofagia',2,'Las ninfas y los adultos se alimentan de sangre. La capacidad de picar ya está presente antes de la madurez sexual.','personaje','sangre'],
     ['Estructura inmóvil','Una estructura ovalada con embrión permanece fuertemente adherida a un tallo piloso.','Puesta con adhesión','Liendre fija',1,'La hembra cementa el huevo al vello. La presencia de una ninfa o un adulto vivo permite demostrar que la infestación está activa.','pelo','huevo']
    ]
   ]
  ],
  oral:['Otra localización','¿Excluirías Pthirus pubis si encontrás un insecto ancho con grandes pinzas en las pestañas de un adulto?','También puede infestar las pestañas, cejas o axilas. El cuerpo ancho y las uñas de los dos pares posteriores ayudan a reconocer la ladilla fuera de su localización típica.','ojo','lupa']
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
     ['Patas posteriores','El adulto tiene seis patas, cuerpo comprimido de lado y un par de patas largas adaptadas al salto.','Compresión lateral','Pulga',2,'Las pulgas son insectos sin alas que saltan. En Pulex irritans faltan los peines genal y pronotal, dos hileras de espinas.','lupa','personaje'],
     ['Uñas prensiles','El adulto tiene seis patas y cuerpo aplanado de arriba abajo. Camina entre los cabellos y se aferra a ellos.','Agarre del cabello','Piojo de la cabeza',0,'Los piojos se sujetan con las uñas y se desplazan caminando. Las pulgas tienen patas posteriores adaptadas al salto.','pelo','cabeza'],
     ['Escudo dorsal','El adulto tiene cuatro pares de patas, un escudo rígido en el dorso y se mantiene adherido a la piel.','Arácnido con escudo','Garrapata dura',1,'El escudo dorsal identifica a la familia Ixodidae. La larva de garrapata tiene seis patas y el adulto tiene ocho.','piel','garrapata']
    ]
   ],
   ['Papel sanitario','Cambiá el encuentro con la pulga','¿Qué mecanismo explica el daño?',
    ['Reacción a la picadura','Ingestión de un intermediario','Transmisión vectorial bacteriana'],
    [
     ['Pulga ingerida','Una persona traga sin querer una pulga de perro que contiene un cisticercoide de Dipylidium caninum.','Cisticercoide ingerido','Cestodo intestinal',1,'La pulga actúa como hospedador intermediario. Es habitual que pertenezca a Ctenocephalides. El cestodo llega al intestino por ingestión, no por picadura.','boca','intestino'],
     ['Pápulas','Tras picaduras de Pulex irritans aparecen lesiones pruriginosas agrupadas sin datos de infección.','Respuesta a la saliva','Pulicosis',0,'Las proteínas salivales pueden desencadenar una reacción local. El prurito puede deberse a la picadura sin que se transmita un agente infeccioso.','picadura','erupcion'],
     ['Pulga de rata','La pulga Xenopsylla cheopis participa en la transmisión de Yersinia pestis.','Bacteria transmitida','Riesgo de peste',2,'Xenopsylla cheopis es un vector clásico de peste. La capacidad de transmitir un agente depende de la especie de pulga.','roedor','alerta']
    ]
   ],
   ['Metamorfosis','Cambiá la fase','¿Qué estadio de la pulga reconocés?',
    ['Larva','Pupa','Adulto'],
    [
     ['En el ambiente','Sale del huevo una forma alargada que consume restos orgánicos del entorno.','Nutrición ambiental','Larva',0,'La larva de la pulga vive en el ambiente. Tras completar el desarrollo larvario forma un capullo y pasa a la fase de pupa.','suelo','larva'],
     ['Sobre el huésped','La forma móvil salta, pica a un mamífero y se alimenta de sangre.','Hematofagia','Adulto',2,'En la pulga, la hematofagia corresponde al adulto. Los huevos y las formas inmaduras explican por qué importa también el ambiente.','picadura','sangre'],
     ['En el capullo','La forma inmadura ya terminó de alimentarse y está en plena transformación antes de emerger.','Transformación interna','Pupa',1,'La pupa separa la larva del adulto en una metamorfosis completa. En el ciclo del piojo se pasa de ninfa a adulto sin pupa.','suelo','reloj']
    ]
   ]
  ],
  oral:['Especie','¿Alcanza con observar una pulga sin peines para identificar a Pulex irritans?','También Xenopsylla cheopis carece de ambos peines. En Pulex irritans orientan la frente ampliamente redondeada y la cerda ocular situada debajo del ojo.','lupa','ojo']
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
     ['Escudo anterior','Una garrapata con madurez sexual tiene ocho patas. Su escudo cubre solo la parte anterior del dorso.','Dorso posterior flexible','Hembra adulta',1,'En la hembra adulta el escudo deja libre parte del dorso, que se expande durante la ingesta. Las ninfas también tienen escudo parcial.','garrapata','sangre'],
     ['Seis patas','Un ejemplar recién salido del huevo tiene escudo anterior y tres pares de patas.','Primera fase móvil','Larva de garrapata',2,'La larva de garrapata tiene seis patas. Después de la muda, tanto la ninfa como el adulto tienen ocho.','huevo','larva'],
     ['Escudo completo','Una garrapata adulta tiene un escudo rígido que abarca casi todo el dorso.','Dorso rígido extenso','Macho adulto',0,'En los machos de garrapatas duras el escudo ocupa prácticamente todo el dorso. La cobertura ayuda a distinguir los sexos en adultos.','lupa','adulto']
    ]
   ],
   ['Ciclo','Cambiá dónde ocurren las mudas','¿Qué ciclo de garrapata dura corresponde?',
    ['Un hospedador','Dos hospedadores','Tres hospedadores'],
    [
     ['Ambas afuera','La larva y la ninfa se desprenden después de alimentarse. Cada muda ocurre en el ambiente.','Dos desprendimientos','Tres hospedadores',2,'Larva, ninfa y adulto se fijan por separado. Los tres encuentros pueden ser con animales de una misma especie.','suelo','garrapata'],
     ['Solo la segunda','La larva muda sobre el primer animal. La ninfa se desprende y el adulto busca otro hospedador.','Una muda en el ambiente','Dos hospedadores',1,'La larva y la ninfa comparten el primer hospedador. La fase adulta requiere una segunda fijación.','larva','adulto'],
     ['Ambas en el animal','La larva permanece sobre el mismo animal al mudar a ninfa y después a adulto.','Sin cambio en las mudas','Un hospedador',0,'Las tres fases móviles permanecen en el mismo hospedador. La hembra alimentada se desprende para depositar los huevos en el ambiente.','garrapata','huevo']
    ]
   ],
   ['Daño','Cambiá la manifestación','¿Qué mecanismo explica mejor el hallazgo?',
    ['Infección transmitida','Lesión mecánica local','Toxina salival'],
    [
     ['Debilidad ascendente','Durante una fijación prolongada aparece parálisis flácida ascendente compatible con parálisis por garrapata.','Acción neurotóxica','Parálisis por garrapata',2,'La saliva de ciertas garrapatas puede producir debilidad motora progresiva sin que intervenga una infección. Es un cuadro de urgencia.','garrapata','nervio'],
     ['Herida de fijación','Hay una pequeña lesión justo donde penetraron las piezas bucales de la garrapata.','Penetración de la piel','Daño directo',1,'La fijación puede lesionar la piel por sí misma. Una herida local inmediata no demuestra transmisión de un patógeno.','picadura','piel'],
     ['Eritema migratorio','Días después de una picadura de Ixodes en una región endémica de Lyme aparece una placa que se expande.','Transmisión de Borrelia','Sospecha de Lyme',0,'El eritema migratorio orienta a borreliosis de Lyme. Importan la especie de garrapata, la región y la evolución de la lesión.','picadura','erupcion']
    ]
   ]
  ],
  oral:['Clasificación','¿Por qué no sirve escribir Ixodidae y Argasidae cuando te piden dos especies de ectoparásitos?','Son familias de garrapatas. Para dar especies de ectoparásitos podés nombrar Sarcoptes scabiei y Pulex irritans. Cada nombre incluye género y epíteto específico.','garrapata','lupa']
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
     ['Vista dorsal','El dorso es coriáceo y carece de escudo. Las piezas bucales se ven al mirar la cara ventral.','Capítulo ventral','Argasidae',1,'En las garrapatas blandas adultas el capítulo se ubica por debajo del cuerpo. En la larva puede estar en el extremo anterior.','lupa','garrapata'],
     ['Patas','El único dato disponible es que el adulto tiene cuatro pares de patas.','Rasgo compartido','Familia indeterminada',2,'Ambas familias tienen adultos de ocho patas. Para diferenciarlas ayudan el escudo dorsal y la ubicación de las piezas bucales.','garrapata','lupa'],
     ['Placa dorsal','Se distingue un escudo rígido y el capítulo sobresale hacia adelante, visible desde arriba.','Capítulo anterior','Ixodidae',0,'Las garrapatas duras poseen un escudo dorsal. Su extensión cambia según el sexo, pero está presente en ambos.','lupa','garrapata']
    ]
   ],
   ['Desarrollo','Cambiá la etapa de la garrapata blanda','¿Qué estadio explica la observación?',
    ['Adulto','Larva','Ninfa'],
    [
     ['Mudas sucesivas','El ejemplar tiene ocho patas y atraviesa varias mudas antes de alcanzar la madurez sexual.','Instares sucesivos','Fase ninfal',2,'Las garrapatas blandas suelen tener varios estadios ninfales con comidas de sangre entre mudas. En las duras hay un único estadio ninfal.','garrapata','reloj'],
     ['Puestas separadas','La hembra se alimenta varias veces y deposita huevos en grupos sucesivos.','Reproducción repetida','Hembra adulta',0,'Las hembras de garrapatas blandas pueden alternar alimentación y puesta. Las duras suelen concentrar la puesta en una sola tanda.','sangre','huevo'],
     ['Primer estadio móvil','El ejemplar que acaba de salir del huevo tiene seis patas y piezas bucales anteriores.','Tres pares de patas','Larva',1,'La larva es hexápoda. La posición ventral típica de las piezas bucales aparece en las ninfas y los adultos de Argasidae.','huevo','larva']
    ]
   ],
   ['Vectores','Cambiá el agente de la borreliosis','¿Qué vector se asocia clásicamente?',
    ['Ornithodoros, garrapata blanda','Ixodes, garrapata dura','Pediculus del cuerpo'],
    [
     ['B. hermsii','Hay episodios febriles separados por intervalos sin fiebre tras dormir en una cabaña del oeste de EE. UU.','Picadura breve nocturna','Ornithodoros',0,'Ornithodoros puede transmitir Borrelia hermsii. Las garrapatas blandas suelen permanecer en refugios y salir brevemente para alimentarse.','roedor','garrapata'],
     ['B. recurrentis','Se investiga un brote de fiebre recurrente epidémica en condiciones de hacinamiento.','Transmisión por piojos','Pediculus del cuerpo',2,'El vector clásico de Borrelia recurrentis es el piojo del cuerpo. El patrón de fiebre por sí solo no identifica al artrópodo.','fiebre','ropa'],
     ['B. burgdorferi','El agente se asocia con la enfermedad de Lyme y con eritema migratorio en una zona endémica.','Vector de Lyme','Ixodes',1,'Ciertas especies del género Ixodes transmiten Borrelia burgdorferi. El género bacteriano por sí solo no distingue una garrapata dura de una blanda.','erupcion','garrapata']
    ]
   ]
  ],
  oral:['Tiempo de fijación','¿Por qué no encontrar una garrapata al despertar no excluye la exposición a Ornithodoros?','Las ninfas y los adultos suelen alimentarse en períodos breves y volver al refugio. Una picadura nocturna puede pasar inadvertida. Muchas garrapatas duras permanecen adheridas varios días.','reloj','picadura']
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
     ['Nueva picadura','La hembra tiene virus infeccioso en la saliva y vuelve a alimentarse de sangre.','Inoculación con saliva','Transmisión al humano',2,'La hembra infectante puede transmitir el virus al picar. En la transmisión vectorial del Chagas, en cambio, el parásito sale con las heces.','mosquito','picadura'],
     ['Primera exposición','Una hembra sin infección ingiere sangre con virus de una persona virémica.','Ingestión de sangre','Adquisición del virus',0,'El virus llega al intestino del mosquito con la sangre. Adquirirlo y poder transmitirlo son momentos distintos del ciclo.','sangre','intestino'],
     ['Entre picaduras','El virus se replica en el intestino medio y se extiende hacia otros tejidos del mosquito.','Incubación extrínseca','Diseminación interna',1,'Antes de la transmisión por saliva, el virus debe alcanzar las glándulas salivales. Esa multiplicación hace de Aedes un vector biológico.','intestino','replicacion']
    ]
   ],
   ['Ciclo','Cambiá el hallazgo en el recipiente','¿Qué fase reconocés?',
    ['Pupa','Huevo','Larva'],
    [
     ['Pared seca','Se observa una estructura adherida a la pared interna del recipiente, por encima del nivel previo del agua.','Resiste la desecación','Huevo',1,'Los huevos pueden persistir aunque el recipiente se seque. Al quedar cubiertos por agua, pueden eclosionar y liberar larvas.','agua','huevo'],
     ['Forma que se nutre','La forma acuática recién eclosionada se alimenta de partículas del agua y crece mediante mudas.','Crecimiento acuático','Larva',2,'La larva se alimenta y pasa por varios estadios. La forma acuática que le sigue es la pupa.','agua','larva'],
     ['Antes del vuelo','La forma acuática puede moverse, ya no come y dará origen al adulto alado.','Transformación final','Pupa',0,'La pupa permanece en el agua hasta que emerge el adulto. La secuencia huevo, larva, pupa y adulto corresponde a metamorfosis completa.','agua','pupaAedes']
    ]
   ],
   ['Prevención','Cambiá la medida preventiva','¿Qué eslabón se bloquea de forma más directa?',
    ['El desarrollo en el agua','La picadura a las personas','La persistencia de huevos'],
    [
     ['Cepillar paredes','Además de vaciar el recipiente, se frotan sus paredes internas para desprender las estructuras adheridas.','Se retiran los huevos','Menos huevos adheridos',2,'El vaciado puede dejar huevos resistentes en las paredes. Cepillarlas ayuda a retirarlos y reduce la posibilidad de eclosión al volver a llover.','mano','huevo'],
     ['Evitar agua acumulada','Un recipiente sin uso se mantiene invertido y no vuelve a juntar agua de lluvia.','Sin medio acuático','Sin larvas ni pupas',0,'Las fases de larva y pupa requieren agua. Un recipiente que se mantiene seco impide su desarrollo, aunque puedan quedar huevos viables.','agua','barrera'],
     ['Mosquiteros','Las aberturas de una vivienda quedan cubiertas con mallas intactas.','Barrera física','Menos contacto humano',1,'Las mallas dificultan la entrada de mosquitos adultos. Los recipientes del entorno pueden seguir albergando estadios inmaduros.','barrera','picadura']
    ]
   ]
  ],
  oral:['Arbovirus','¿Qué tres flavivirus de la cursada comparten a Aedes aegypti como vector y qué otra arbovirosis permite contrastarlos?','Dengue, Zika y fiebre amarilla en su ciclo urbano. Aedes aegypti también transmite chikungunya, cuyo agente es un alfavirus. Compartir vector no implica pertenecer a la misma familia viral.','mosquito','virus']
 }
};
