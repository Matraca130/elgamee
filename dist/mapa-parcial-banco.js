// Casos originales. Cada criterio vale medio punto en la autoevaluación.
// La fuente señala el tema de referencia, no la autoría de la consigna.
function caso(tema,fuente,situacion,consigna,...criterios){
 return {tema,fuente,situacion,consigna,criterios};
}
export const bloques=[
 [
  caso('Enterobiasis y tricuriasis','Study.Orimed 2025, pp. 3–4 y 12–14 · Banco 1 y 14',
   'Dos hermanos se despiertan por prurito anal. En las heces de uno se ven huevos en forma de barril con dos tapones polares. El examen del otro es negativo.',
   'Interpretá los informes. ¿Qué otra parasitosis investigarías en ambos? Justificá la muestra y describí el hallazgo esperado.',
   'Los tapones polares orientan a Trichuris trichiura en el primer chico.',
   'El prurito nocturno sugiere Enterobius vermicularis en ambos. El síntoma solo no confirma coinfección.',
   'La hembra deposita los huevos en la región perianal. Un examen de heces negativo no excluye enterobiasis.',
   'El test de Graham busca en pliegues perianales huevos asimétricos, con una cara plana y otra convexa.'),
  caso('Uncinarias y estrongiloidiasis','Study.Orimed 2025, pp. 4–9 · Banco 10, 12, 13 y 15',
   'Después de caminar descalza, una persona tuvo prurito en los pies y tos con eosinofilia. Meses más tarde tiene ferropenia y huevos ovales de pared fina con blastómeros en heces.',
   'Proponé dos especies. ¿Qué etapa explica cada síntoma? ¿Hasta dónde llega la identificación y qué cambia en Strongyloides?',
   'Ancylostoma duodenale y Necator americanus son compatibles. Sus huevos no permiten distinguirlas de rutina.',
   'La penetración cutánea de larvas filariformes explica el prurito y la migración pulmonar puede producir tos y eosinofilia.',
   'La fijación de los adultos en el intestino delgado y la pérdida crónica de sangre explican la ferropenia.',
   'En Strongyloides stercoralis los huevos suelen eclosionar en la mucosa. En heces se esperan sobre todo larvas rabditoides.'),
  caso('Giardiasis','Study.Orimed 2025, pp. 9–12 · Banco 6 y 7',
   'En un campamento varios chicos presentan distensión, pérdida de peso y diarrea grasosa sin sangre. Bebieron agua de un arroyo. El primer coproparasitológico de uno fue negativo.',
   'Proponé agente y forma infectante. Relacioná el daño con la clínica y defendé cómo estudiarías el caso pese al primer resultado.',
   'Giardia intestinalis, también llamada G. duodenalis o G. lamblia, es compatible. Ingresan quistes por vía oral.',
   'El trofozoíto se adhiere al intestino delgado mediante el disco ventral.',
   'La alteración del borde en cepillo favorece la malabsorción y la esteatorrea sin requerir invasión profunda.',
   'La eliminación de quistes puede ser intermitente. Sirven muestras seriadas de heces o detección de antígenos fecales.'),
  caso('Ascariasis y Löffler','Study.Orimed 2025, pp. 1–3 y 8–9 · Banco 11 y 15',
   'Tras ingerir alimentos con tierra, un chico presenta infiltrados pulmonares fugaces y eosinofilia. El coproparasitario es negativo. Tres meses más tarde se observan huevos de cubierta mamelonada.',
   'Reconstruí la secuencia desde la entrada hasta la puesta. Explicá la aparente contradicción e indicá dos helmintos con un cuadro pulmonar similar.',
   'Ascaris lumbricoides ingresa como huevo embrionado. La larva eclosiona en el intestino y migra por hígado y circulación hacia el pulmón.',
   'El paso larvario pulmonar puede causar síndrome de Löffler con infiltrados transitorios y eosinofilia.',
   'Tras el ascenso bronquial y la deglución madura en el delgado. La puesta posterior explica el negativo temprano.',
   'Otros ejemplos son Ancylostoma duodenale, Necator americanus y Strongyloides stercoralis. Alcanza con dos.')
 ],
 [
  caso('Taenia solium','GP Cursada, pp. 247–266 · Banco 8 y 9',
   'Un informe dice «huevos de Taenia spp. en heces». Un conviviente que nunca comió cerdo presenta convulsiones y lesiones quísticas cerebrales. Su examen de heces es negativo.',
   '¿Podrían vincularse los cuadros? Distinguí la vía de adquisición, el papel del humano y la evidencia necesaria en cada caso.',
   'Los huevos apoyan teniasis intestinal. Para distinguir T. solium de T. saginata sirven las proglótides grávidas o el escólex.',
   'La ingestión de cisticercos en carne origina el adulto intestinal. El humano actúa como hospedador definitivo.',
   'Si el portador elimina huevos de T. solium, su ingestión fecal-oral puede causar cisticercosis. El humano es intermediario accidental.',
   'Se evalúa la neurocisticercosis con neuroimágenes, clínica y serología de apoyo según el caso. No exige teniasis simultánea.'),
  caso('Hidatidosis','GP Cursada, pp. 247–266 · Banco 23 y 24',
   'En un campo los perros comen vísceras ovinas. Una mujer presenta un quiste hepático con vesículas hijas. Su serología es negativa y se propone buscar huevos en sus heces.',
   'Identificá el agente probable. Describí los tres hospedadores y el estadio que cada uno adquiere. Evaluá la propuesta diagnóstica.',
   'Echinococcus granulosus. El perro es definitivo e ingiere protoescólices de hidátides fértiles. En su intestino se desarrolla el adulto.',
   'La oveja es intermediaria. Ingiere huevos eliminados por el perro y desarrolla hidátides en vísceras.',
   'El humano es intermediario accidental. Ingiere huevos y la oncosfera migra a órganos donde se forma el quiste.',
   'La ecografía orienta en hígado. La serología negativa no excluye hidatidosis y el humano con quistes no elimina huevos en heces.'),
  caso('Chagas congénito','Banco 19 y 21 · Algoritmo argentino de Chagas, 2025',
   'Una mujer sin síntomas tiene dos serologías distintas reactivas para T. cruzi. Su hijo recién nacido tiene IgG reactiva y un primer estudio parasitológico negativo.',
   'Justificá por qué la serología tiene distinto valor en ambos. ¿Qué se busca al nacer y cómo sigue el estudio si las pruebas tempranas son negativas?',
   'En la infección crónica la parasitemia suele ser baja e intermitente. Dos técnicas serológicas distintas concordantes sostienen el diagnóstico materno.',
   'La IgG materna cruza la placenta. Detectarla al nacer no demuestra infección del niño.',
   'En el bebé se busca el parásito por un método directo o su ADN por PCR validada. Un negativo inicial no cierra el caso.',
   'Si los estudios tempranos son negativos, el algoritmo argentino indica dos técnicas serológicas a partir de los 10 meses.'),
  caso('Toxoplasmosis gestacional','Banco 25–27 · Serología de Toxoplasma, ARUP Consult',
   'Dos gestantes tienen IgG e IgM positivas para Toxoplasma e IgG de alta avidez. Una está en la semana 9 y la otra en la 30. No hay análisis previos.',
   '¿Se puede sacar la misma conclusión en ambas? Explicá qué aportaría una seroconversión y diferenciá la evidencia materna de la fetal.',
   'La IgM puede persistir o ser falsamente positiva. Por sí sola no fecha la infección.',
   'En la semana 9 una avidez alta, con un ensayo validado, orienta a infección anterior al embarazo.',
   'En la semana 30 pudo madurar la avidez tras una infección al inicio de la gestación. Una seroconversión de IgG documentaría adquisición entre controles.',
   'La serología materna no demuestra infección fetal. Detectar ADN de T. gondii en líquido amniótico por PCR aporta evidencia directa.')
 ],
 [
  caso('Hepatitis B','Banco 38–41 · Testimonios, comisiones 22 y 23',
   'A y B tienen HBsAg negativo y anti-HBs positivo. Solo B tiene anti-HBc total positivo. C tuvo HBsAg positivo hace semanas y ahora tiene HBsAg y anti-HBs negativos con IgM anti-HBc positiva.',
   'Interpretá cada perfil y justificá qué marcador distingue A de B. ¿Qué dato longitudinal permitiría hablar de infección crónica?',
   'A es compatible con respuesta a la vacuna. El antígeno de superficie induce anti-HBs sin inducir anti-HBc.',
   'B sugiere infección natural resuelta. El anti-HBc indica exposición al virus y el anti-HBs acompaña la recuperación.',
   'C es compatible con la ventana entre la desaparición del HBsAg y la aparición de anti-HBs. La IgM anti-HBc apoya infección reciente.',
   'La persistencia documentada de HBsAg durante al menos seis meses indica cronicidad.'),
  caso('Hepatitis C','Banco 2 y 43 · Testimonios, comisión 22',
   'A tiene anti-VHC reactivo y ARN del VHC indetectable. B tuvo una exposición reciente y presenta anti-VHC no reactivo con ARN detectable. Se afirma que solo A tiene infección activa.',
   'Evaluá la afirmación. Explicá qué mide cada prueba, proponé dos explicaciones para A e interpretá la cronología de B.',
   'El anti-VHC mide la respuesta humoral. Puede persistir después de la eliminación del virus.',
   'El ARN evidencia viremia. En A no se demuestra infección activa al momento de la muestra.',
   'Son posibles una infección resuelta espontáneamente o tras tratamiento y también un anticuerpo falsamente reactivo. Alcanza con dos posibilidades.',
   'B tiene evidencia de infección actual. El antecedente orienta a una fase temprana previa a la seroconversión.'),
  caso('Diagnóstico del VIH','Banco 46–47 · Algoritmos ETMI-Plus, Argentina, 2025',
   'Un adulto tiene un tamizaje combinado para VIH reactivo. Un lactante de dos meses con exposición perinatal tiene anticuerpos anti-VIH detectables. En ambos se propone repetir solo anticuerpos para confirmar.',
   'Criticá la propuesta. Diferenciá tamizaje y confirmación en el adulto, explicá la interferencia en el lactante y qué harías ante un primer resultado virológico positivo en él.',
   'Un tamizaje reactivo del adulto requiere confirmación. Repetir sin más la misma prueba no establece el diagnóstico.',
   'En el algoritmo argentino se solicita carga viral de VIH-1 como parte de la confirmación y se estudian discordancias con pruebas complementarias.',
   'La IgG materna transferida por placenta puede persistir en el lactante. Se requieren pruebas virológicas que detecten material genético del virus.',
   'Un resultado virológico positivo en el lactante requiere confirmación en otra muestra independiente.'),
  caso('Genes y proteínas del VIH','Banco 4 y 48 · Testimonios, comisión 24',
   'En un oral un compañero asigna p24 a env, gp120 y gp41 a gag y las tres enzimas principales a pol. Sostiene que la integrasa genera el ADN viral.',
   'Corregí las asociaciones. Vinculá cada producto con su función y distinguí la síntesis del ADN de su integración.',
   'gag codifica proteínas estructurales internas, entre ellas la proteína de la cápside p24.',
   'env origina las glucoproteínas de envoltura. gp120 reconoce receptores y gp41 interviene en la fusión.',
   'pol codifica la transcriptasa inversa, que sintetiza ADN a partir del ARN, y la integrasa, que incorpora el ADN viral al genoma celular.',
   'pol también codifica la proteasa, que procesa poliproteínas durante la maduración.')
 ],
 [
  caso('Dengue','Banco 62–64 · Testimonios, comisión 20',
   'En zona de circulación de dengue, una persona con fiebre y dolor retroocular tiene IgM negativa el día 2. El día 5 baja la fiebre, aparece dolor abdominal intenso y aumenta el hematocrito mientras caen las plaquetas.',
   'Interpretá la primera muestra. Compará el estudio de los días 2 y 8. ¿Por qué la evolución del día 5 merece atención aunque haya bajado la fiebre?',
   'La IgM puede ser indetectable al comienzo. El negativo del día 2 no excluye dengue.',
   'En la fase temprana se busca evidencia directa, como ARN viral por RT-PCR o antígeno NS1.',
   'El día 8 cobra importancia la IgM. Una IgM aislada puede presentar reactividad cruzada y se interpreta en contexto.',
   'La defervescencia puede marcar el inicio de la fase crítica. El dolor intenso y el aumento del hematocrito con descenso plaquetario alertan sobre posible fuga plasmática.'),
  caso('Epstein-Barr','Banco 55–56 · Testimonios, comisión 20',
   'En un adolescente con faringitis y adenopatías, los heterófilos son negativos. Tiene anti-VCA IgM e IgG positivas y anti-EBNA IgG negativa. Un año después vuelve por cansancio.',
   'Interpretá el primer episodio. Predecí los tres marcadores al año y explicá si ese segundo perfil bastaría para atribuir el cansancio a una infección activa.',
   'La IgM anti-VCA con IgG anti-VCA y ausencia de anti-EBNA orienta a primoinfección por VEB.',
   'Un resultado negativo de heterófilos no excluye mononucleosis por VEB, sobre todo al inicio.',
   'Al año se espera pérdida de la IgM anti-VCA, persistencia de la IgG anti-VCA y aparición de la IgG anti-EBNA.',
   'El segundo perfil indica contacto pasado. No demuestra replicación actual ni explica por sí solo el cansancio.'),
  caso('Influenza','Banco 70–71 y 82 · Testimonios, comisiones 3 y 14',
   'En dos temporadas se detectan pequeñas variaciones de la hemaglutinina de influenza B. En otro informe aparece influenza A con una hemaglutinina de un subtipo nuevo para la población.',
   'Clasificá los dos cambios, vinculalos con sus mecanismos y su alcance epidemiológico. Diferenciá el papel de HA y NA.',
   'La deriva o drift acumula cambios antigénicos menores. Ocurre en influenza A y B y contribuye a epidemias estacionales.',
   'El salto o shift es un cambio antigénico mayor de influenza A. Puede deberse a la reasociación de segmentos.',
   'La escasa inmunidad poblacional favorece el riesgo pandémico. También se requiere transmisión sostenida entre humanos.',
   'La hemaglutinina interviene en la unión y la fusión. La neuraminidasa facilita la liberación de los viriones.'),
  caso('Varicela y zóster','Banco 55 y 57 · GP Cursada, pp. 193–211',
   'De chico tuvo un exantema generalizado con vesículas en diferentes etapas. Años después presenta dolor y vesículas agrupadas en una franja unilateral del tórax.',
   'Explicá cómo un solo agente puede causar ambos cuadros. Compará diseminación, sitio de persistencia y distribución de la erupción.',
   'El virus varicela-zóster, un alfaherpesvirus, puede causar ambos episodios.',
   'La primoinfección causa varicela. La diseminación por sangre explica las lesiones generalizadas en brotes sucesivos.',
   'Tras la primoinfección el genoma viral persiste en latencia en neuronas de ganglios sensitivos.',
   'La reactivación y el recorrido por el nervio sensitivo explican el zóster doloroso de distribución dermatomérica, habitualmente unilateral.')
 ],
 [
  caso('Inmunización perinatal','Banco 5 y 100 · ETMI-Plus, hepatitis B',
   'Un recién nacido de término tiene una madre HBsAg positiva. Un compañero propone usar solo anticuerpos específicos porque «la protección inmediata ya resuelve el problema».',
   'Evaluá esa propuesta. Nombrá las dos intervenciones iniciales, su oportunidad y el mecanismo, duración y memoria de cada una.',
   'Corresponden vacuna monovalente contra hepatitis B e inmunoglobulina específica antihepatitis B dentro de las primeras 12 horas, en sitios distintos.',
   'La inmunoglobulina proporciona anticuerpos preformados de acción inmediata. Es inmunización pasiva.',
   'Esa protección es transitoria y no induce memoria inmunológica propia.',
   'El HBsAg de la vacuna induce una respuesta activa más lenta y memoria. Se completa el esquema para sostener la protección.'),
  caso('Contraindicaciones vacunales','Banco 84–85 · Testimonios, comisiones 4 y 22',
   'Se propone aplazar la triple viral en tres personas por motivos diferentes. A tiene rinitis leve y toma amoxicilina. B está embarazada. C tuvo anafilaxia confirmada por una dosis previa de la misma vacuna.',
   'Clasificá cada motivo y fundamentalo según el tipo de vacuna. ¿Qué cambiaría ante una inmunodeficiencia grave?',
   'El cuadro leve y el uso de amoxicilina no contraindican la triple viral.',
   'La triple viral contiene virus vivos atenuados. El embarazo contraindica su administración.',
   'Una anafilaxia confirmada por una dosis previa contraindica repetir la misma vacuna.',
   'En inmunodeficiencia grave se evita la triple viral por el riesgo de replicación de los virus vacunales. La restricción no se extiende a todas las vacunas inactivadas.'),
  caso('Inmunidad activa y pasiva','Banco 5, 86 y 87 · Testimonios, comisión 27',
   'En un oral se afirma que el toxoide diftérico y la antitoxina son intercambiables porque ambos se relacionan con una toxina. También se confunde la protección recibida por placenta con una vacuna.',
   'Refutá las dos afirmaciones. Indicá qué se transfiere, cuándo empieza la protección y qué forma de inmunidad deja memoria propia.',
   'El toxoide es una toxina inactivada que conserva capacidad antigénica. Se usa para inducir inmunidad activa.',
   'La respuesta propia necesita tiempo y genera memoria. El toxoide no neutraliza de inmediato la toxina circulante.',
   'La antitoxina aporta anticuerpos preformados que neutralizan toxina libre. Proporciona protección pasiva inmediata y transitoria.',
   'Por placenta pasan IgG maternas. Es inmunidad pasiva natural y no genera memoria propia en el bebé.'),
  caso('Eficacia y efectividad','Banco 88 · Testimonios, comisión B',
   'En un ensayo aleatorizado enfermaron 8 de 400 vacunados y 40 de 400 controles. En una campaña se observó una reducción relativa del 60 % en personas vacunadas frente a no vacunadas.',
   'Calculá los riesgos y la eficacia del ensayo. Diferenciá ese valor del observado en campaña. ¿Qué dato falta para inferir protección indirecta?',
   'Los riesgos del ensayo son 2 % en vacunados y 10 % en controles.',
   'La eficacia es 1 − (0,02 / 0,10) = 0,80, es decir, 80 %. La diferencia absoluta es de 8 puntos porcentuales.',
   'El 60 % estima efectividad en condiciones reales. Pueden influir diferencias de población, cumplimiento y sesgos del estudio.',
   'Haría falta evidencia de menor riesgo entre no vacunados por menor transmisión, por ejemplo al comparar poblaciones similares con coberturas distintas.')
 ]
];

export function mezclar(lista,azar=Math.random){
 const v=lista.slice();
 for(let i=v.length-1;i>0;i--){
  const j=Math.floor(azar()*(i+1));
  [v[i],v[j]]=[v[j],v[i]];
 }
 return v;
}
// Una consigna por bloque, sin repetir en cuatro parciales consecutivos.
export function crearSorteo(azar=Math.random){
 let colas;
 return ()=>{
  if(!colas||!colas[0].length)colas=bloques.map(b=>mezclar(b,azar));
  return mezclar(colas.map(c=>c.pop()),azar);
 };
}
export const puntos=marcas=>marcas.filter(Boolean).length/2;
