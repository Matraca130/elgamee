import {broteVha,tablaVhb,ventanaVhb,evidenciaVhc} from './mapa-laminas-hepatitis-arte.js';

// Casos didácticos de la GP Cursada, no interpretaciones de paneles individuales.
// Referencia para los cuatro perfiles y la persistencia de HBsAg:
// https://www.cdc.gov/mmwr/volumes/72/rr/rr7201a1.htm#T1_down
const perfiles = [
 ['Aguda|Infección aguda|Hepatitis B aguda|Hepatitis aguda|VHB agudo|Fase aguda',
  'IgM anti-HBc|Anti-HBc IgM|IgM anticore|IgM Core|IgM anti-HBc positiva|Anti-core IgM|IgM anti core|IgM contra el core|HBcAc IgM|IgM anti-HBc reactiva|Anti-HBc IgM positivo|IgM anti-HBc +',
  'Fila 1. Los marcadores eran negativos hace tres meses. ¿Qué fase sugiere el cambio?',
  'Justificá con el anticuerpo que orienta a infección reciente. Indicá clase y blanco.',
  'Tené en cuenta el resultado previo. En una reactivación el mismo anticuerpo puede reaparecer.','anticuerpo',
  'La IgM anti-HBc y el cambio respecto del primer panel orientan a infección reciente.'],
 ['Crónica|Infección crónica|Hepatitis B crónica|Hepatitis crónica|VHB crónico|Fase crónica|Infección persistente',
  'HBsAg|Antígeno de superficie|Ag de superficie|Antígeno de Australia|Antígeno S|Ag HBs|HBsAg persistente|HBsAg positivo|HBsAg reactivo|HBsAg +|HBsAg por al menos seis meses|Persistencia del HBsAg|Persistencia de HBsAg',
  'Fila 2. El antígeno sigue detectable al séptimo mes. ¿Qué fase sugiere esa persistencia?',
  'Justificá con el marcador cuya presencia se documentó durante al menos seis meses.',
  'Buscá el componente de la envoltura que sigue en circulación.','tiempo',
  'La persistencia del HBsAg al séptimo mes cumple el criterio de la guía y de los CDC.'],
 ['Resuelta|Infección resuelta|Hepatitis B resuelta|Pasada|Infección pasada|Curada|Recuperado|Recuperada|Inmunidad natural|Inmunidad por infección',
  'Anti-HBc total|Anticore total|Core total|Anti-core total|Anti-HBc|Anticore|Anti HBc totales|Anticuerpos totales contra el core|Anti-HBc total positivo|Anti-HBc total reactivo|Anti-HBc positivo|Anti-HBc total +',
  'Fila 3. Hubo infección previa documentada. ¿Qué evolución sugiere el patrón actual?',
  'Justificá con el anticuerpo que distingue la exposición natural de la vacunación sola.',
  'Compará las dos últimas filas y buscá la columna que cambia.','escudo',
  'Con HBsAg ausente y anti-HBs presente, el anti-HBc total evidencia exposición natural previa.'],
 ['Vacunación|Vacunado|Vacunada|Vacuna|Inmunidad por vacuna|Inmunidad por vacunación|Respuesta a la vacuna|Respuesta vacunal|Inmunidad vacunal|Inmunidad posvacunal|Inmunización activa artificial',
  'Anti-HBs|Anticuerpo de superficie|Anticuerpo contra el antígeno de superficie|Anticuerpo anti S|HBsAc|Ac anti HBs|Solo Ac anti-HBs|Anti-HBs aislado|Solo anti-HBs|Anti-HBs positivo|Anti-HBs reactivo|Anti-HBs +|Anti-HBs sin anti-HBc|Anti-HBs positivo y anti-HBc negativo',
  'Fila 4. Con esquema completo, ¿qué origen de la inmunidad sugiere este perfil?',
  'Justificá con el anticuerpo protector que aparece aislado en esta fila.',
  'La inmunización con el antígeno de superficie deja una respuesta selectiva.','escudo',
  'Tras responder a la vacuna aparece anti-HBs sin anti-HBc.']
];

// Tanto las respuestas como el SVG proceden de esta matriz. El orden es el
// de la tabla 1 de los CDC, distinto del de otras tablas del mismo organismo.
const marcadores = ['HBsAg','anti-HBs','anti-HBc total','IgM anti-HBc'];
const patrones = ['+-++','+-+-','-++-','-+--'];
const simbolos = {mas:'+',positivo:'+',positiva:'+',menos:'-',negativo:'-',negativa:'-'};
function validarSignos(valor,indice){
 if(!Number.isInteger(indice)||!patrones[indice]||typeof valor!=='string'||valor.length>180)return false;
 const fila=valor.trim().toLowerCase().replaceAll('á','a').replace(/[−–—﹣－]/g,'-').replaceAll('＋','+')
  .replace(/\b(mas|menos|positiv[oa]|negativ[oa])\b/g,p=>simbolos[p]);
 // No descartar texto desconocido, negaciones ni signos extra.
 return /^[+-](?:[\s,;·/]*[+-]){3}$/.test(fila)&&fila.replace(/[\s,;·/]/g,'')===patrones[indice];
}

const matrizVhb=tablaVhb(perfiles,marcadores,patrones);
const casos=['Infección aguda reciente','Infección crónica, antígeno persistente al séptimo mes','Infección resuelta','Respuesta vacunal'];
const construirVhb={
 dibujar:matrizVhb(true),validarSignos,
 partes:perfiles.map((p,i)=>[
  [...patrones[i]].join(' ').replaceAll('-','−')+'|'+patrones[i],p[1],
  casos[i]+'. Escribí los cuatro signos en el orden de la tabla.',p[3],
  'Separá el antígeno, la respuesta de superficie y los dos marcadores contra el core.',p[5],p[6]
 ])
};

export const laminas=[
 {id:'vha-huellas',tema:'hepatitis-a',titulo:'VHA · Del brote a la inmunidad',
  fuente:'GP Cursada · pp. 147–149 · CDC, Pink Book, cap. 9 y serología de VHA',claves:['hepatitis a','VHA','HAV','anti VHA','anti HAV','fecal oral'],tipo:'serie',dibujar:broteVha,partes:[
   ['Fecal-oral|Oral-fecal|Fecooral|Vía fecal oral|Transmisión fecal oral|Feco oral',
    'Antes de los síntomas|Antes de la ictericia|Antes|Presintomática|Fase presintomática|Incubación|Durante la incubación|Al final de la incubación|En la incubación',
    'Al ingerir agua contaminada con materia fecal, ¿qué vía de transmisión interviene?',
    '¿Cuándo empieza la eliminación en heces respecto de los síntomas?',
    'Una persona que se siente bien ya puede participar en un brote.','agua','La vía es fecal-oral y la eliminación del virus por heces puede empezar antes de los síntomas.'],
   ['IgM anti-VHA|Anti-VHA IgM|IgM anti-HAV|Anti-HAV IgM|IgM anti hepatitis A|IgM',
    'Infección reciente|Reciente|Infección aguda|Aguda|Hepatitis aguda|Fase aguda|Hepatitis A aguda|Infección aguda reciente',
    'Con ictericia y sin vacunación reciente, ¿qué clase de anticuerpo anti-VHA se busca?',
    'Si es reactivo, ¿qué fase de la infección sugiere?',
    'Es la inmunoglobulina que predomina en la primera respuesta.','anticuerpo','En este caso sintomático sin vacuna reciente, la IgM orienta a infección reciente.'],
   ['IgG anti-VHA|Anti-VHA IgG|IgG anti-HAV|Anti-HAV IgG|IgG anti hepatitis A|IgG',
    'Vacunación|Vacuna|Inmunización por vacuna|Vacuna contra hepatitis A|Vacunación previa|Inmunización activa artificial',
    'Anti-VHA total positivo con IgM negativa. ¿Qué clase persiste?',
    'Además de una infección pasada, ¿qué otra causa explica esa inmunidad?',
    'Pensá en una forma de adquirir protección sin cursar hepatitis.','escudo','La IgG puede persistir luego de la infección o aparecer como respuesta a la vacuna.']
  ]},
 {id:'vhb-matriz',tema:'hepatitis-b',titulo:'VHB · Cuatro perfiles serológicos',
  fuente:'GP Cursada 2025 · pp. 151–156 · 2.º parcial 2025, n.º 4 y 29 · CDC, MMWR 2023, 72(RR-1), tabla 1 · Perfiles típicos para practicar.',
  claves:['hepatitis b','VHB','HBV','serología VHB','marcadores hepatitis b','HBsAg','anti HBs','anti HBc','anticore'],
  tipo:'arbol',partes:perfiles,dibujar:matrizVhb(false),construir:construirVhb},
 {id:'vhb-ventana',tema:'hepatitis-b',titulo:'VHB · Hitos de la recuperación',
  fuente:'GP Cursada · pp. 151–153, 155–156 · CDC, vigilancia del VHB, tabla 3-1',claves:['ventana VHB','ventana serológica','antígeno de australia','IgM anti HBc','seroconversión VHB'],tipo:'serie',dibujar:ventanaVhb,partes:[
   ['HBsAg|Ag HBs|Antígeno de superficie|Antígeno S|Antígeno de Australia',
    'Envoltura|Envoltura viral|Superficie|Superficie viral|Membrana viral|En la envoltura',
    '¿Qué antígeno circulante deja de detectarse al caer la primera curva?',
    '¿En qué cubierta del virión se localiza?',
    'Es el blanco de los anticuerpos neutralizantes frente al VHB.','virus','El HBsAg de la envoltura deja de detectarse antes de que aparezca el anticuerpo de superficie.'],
   ['Ventana serológica|Período ventana|Ventana|Periodo de ventana|Ventana inmunológica|Periodo de ventana serológica',
    'IgM anti-HBc|Anti-HBc IgM|IgM anticore|Anti-core IgM|IgM anti core|HBcAc IgM',
    'Entre la caída del antígeno y la aparición de su anticuerpo, ¿cómo se llama el intervalo?',
    '¿Qué anticuerpo contra el core orienta a infección reciente? Indicá la clase.',
    'El antígeno y su anticuerpo están por debajo del límite de detección.','tiempo','En la ventana clásica faltan HBsAg y anti-HBs detectables, pero puede encontrarse IgM anti-HBc.'],
   ['Anti-HBs|HBsAc|Anticuerpo de superficie|Anticuerpo contra el antígeno de superficie|Ac anti HBs',
    'Neutralización|Neutralizar|Neutralizante|Neutraliza el virus|Neutralizar el virus|Neutralización viral|Neutralización del virus',
    '¿Qué anticuerpo contra la envoltura aparece en la última curva?',
    '¿Cómo se llama su función al impedir la entrada del virus?',
    'También explica la protección tras responder a la vacuna.','escudo','La detección de anti-HBs marca el fin de esta ventana. El anticuerpo neutraliza al virus.']
  ]},
 {id:'vhc-evidencia',tema:'hepatitis-c',titulo:'VHC · Anticuerpos y viremia',
  fuente:'GP Cursada · pp. 162–163 · CDC, Clinical Screening and Diagnosis for Hepatitis C',
  claves:['hepatitis c','VHC','HCV','anti VHC','anti HCV','ARN del VHC','viremia VHC'],tipo:'arbol',dibujar:evidenciaVhc,partes:[
   ['Anti-VHC|Anti-HCV|Anticuerpos anti VHC|Anticuerpos contra VHC|Anticuerpos anti HCV|Ac anti VHC|Anticuerpos',
    'ARN del VHC|ARN VHC|ARN viral|ARN|RNA|RNA HCV|HCV RNA|ARN del virus|ARN de VHC',
    '¿Qué marcador indirecto se busca en el tamizaje habitual?',
    'Si es reactivo, ¿qué molécula viral hay que buscar para evaluar infección actual?',
    'La respuesta del huésped puede persistir aun cuando el virus ya no se detecta.','anticuerpo','Un anti-VHC reactivo por sí solo no demuestra viremia. Se busca ARN del VHC.'],
   ['Infección actual|Infección activa|Activa|Actual|Viremia|Infección en curso|Hepatitis C activa|Viremia detectable',
    'Duración|Tiempo de evolución|Antigüedad|Antigüedad de la infección|Tiempo de infección|Cronicidad|Aguda o crónica|Si es aguda o crónica|Tiempo|Duración de la infección',
    'Caso A. Anti-VHC reactivo y ARN detectable. ¿Qué estado de infección indica?',
    '¿Qué dato temporal falta para distinguir una infección aguda de una crónica?',
    'Un único resultado no indica desde cuándo hay virus circulante.','sangre','La línea verde representa el ARN viral detectable. Indica infección actual, pero no define su duración.'],
   ['Infección resuelta|Resuelta|Infección pasada|Curada|Curación|Resolución|Eliminación viral|Infección curada|Aclaramiento viral|Sin infección actual|Sin viremia detectable',
    'Anti-VHC|Anti-HCV|Anticuerpos|Anticuerpos anti VHC|Anticuerpos anti HCV|Ac anti VHC',
    'Caso B. Viremia previa confirmada, ARN indetectable sostenido y sin nueva exposición. ¿Qué evolución sugiere?',
    '¿Qué marcador puede seguir reactivo a pesar de esa evolución?',
    'Diferenciá la huella inmunológica del material genético circulante.','escudo','En el segundo caso ya no se detecta ARN. El anti-VHC puede seguir presente tras la resolución.']
  ]},
 {id:'vih1-entrada',dibujar:entrada,siguiente:'vih1-salida',extra:repasoEntrada,tema:'vih-1',titulo:'VIH-1 · 1. De la unión al provirus',
  fuente:'GP Cursada · pp. 170–172 · PMC8876946, fig. 2 · Recorrido esquemático',claves:['ciclo VIH','entrada VIH','replicación VIH','gp120','gp41','retrotranscripción','integrasa','integración','complejo de preintegración','preintegración','provirus','ADN proviral'],tipo:'serie',partes:[
   ['Unión|Fijación|Adhesión|Adsorción|Enlace|Acoplamiento|Unión a CD4|Unión al receptor',
    'CD4|Receptor CD4|CD 4|Molécula CD4',
    '¿Cómo se llama el contacto inicial específico del VIH con la célula?',
    '¿A qué receptor se une primero gp120, antes del correceptor?',
    'El receptor principal da nombre al linfocito T diana.','celula'],
   ['Fusión|Fusión de membranas|Fusión de las membranas|Fusión de envoltura|Fusión viral',
    'gp41|gp 41|Glucoproteína 41|Glicoproteína 41',
    'Tras el contacto con el correceptor, ¿qué proceso une las dos membranas?',
    '¿Qué glucoproteína transmembrana viral lo permite?',
    'La espícula tiene una subunidad externa y otra anclada a la envoltura.','virus'],
   ['Retrotranscripción|Transcripción inversa|Transcripción reversa|Retrotranscripción viral',
    'ADN bicatenario|ADN de doble cadena|ADN de doble hebra|ADN doble cadena|ADN de doble banda|ADN viral bicatenario|ADN de dos cadenas|ADN de dos hebras|ADN viral de doble cadena|ADN viral de doble hebra|ADNbc|ADNdc',
    '¿Qué proceso copia la información del ARN viral en otro ácido nucleico?',
    '¿Qué molécula queda al final? Indicá también el número de hebras.',
    'La copia debe poder incorporarse al cromosoma celular.','genoma','La copia final es ADN bicatenario. El límite entre citoplasma y núcleo es una referencia espacial.'],
   ['Preintegración|Complejo de preintegración|Complejo preintegración|Complejo de pre integración|Complejo de preintegracion viral|PIC',
    'Núcleo|Núcleo celular|Al núcleo|Al núcleo celular|Núcleo de la célula',
    '¿Qué complejo reúne ADN viral y proteínas antes de la inserción cromosómica?',
    '¿En qué compartimento celular está su destino cromosómico?',
    'Todavía no hay unión estable con el ADN del huésped.','nucleo'],
   ['Provirus|ADN proviral|Provirus integrado|ADN proviral integrado|ADN viral integrado',
    'Integrasa|Integrasa viral|Integrasa del VIH|IN',
    '¿Cómo se llama el ADN del VIH una vez integrado al cromosoma?',
    '¿Qué enzima viral cataliza esa inserción?',
    'Distinguí el ADN ya incorporado del complejo que lo precede.','genoma']
  ]},
 {id:'vih1-salida',dibujar:salida,tema:'vih-1',titulo:'VIH-1 · 2. De la expresión a la salida',
  fuente:'GP Cursada · pp. 172–173 · NIH, El ciclo de vida del VIH',
  claves:['ciclo VIH','replicación VIH','expresión VIH','Tat','Rev','ensamblaje VIH','gemación VIH','maduración VIH','proteasa VIH'],tipo:'serie',partes:[
   ['Transcripción|Transcripción viral|Transcripción del provirus|Transcripción del ADN proviral',
    'Tat|Proteína Tat|Transactivador Tat',
    '¿Qué proceso genera ARN a partir del provirus activo?',
    '¿Qué proteína viral favorece la elongación de esos transcritos?',
    'Es un regulador viral distinto del factor celular NF-κB.','nucleo'],
   ['Traducción|Síntesis proteica|Síntesis de proteínas|Traducción del ARN|Traducción viral',
    'Ribosomas|Ribosoma|Ribosomas celulares|Ribosomas del huésped|Ribosoma celular|Ribosomas de la célula',
    '¿Qué proceso convierte el mensaje del ARN en proteínas?',
    '¿Qué estructuras celulares leen sus codones?',
    'Se necesitan dos subunidades que forman la maquinaria de síntesis proteica.','proteina'],
   ['Ensamblaje|Ensamblado|Ensamble|Montaje|Armado|Ensamblaje viral',
    'ARN genómico|ARN viral|ARN|Genoma viral|ARN genómico viral|ARN del VIH|Dos copias de ARN|ARN monocatenario|Dos copias de ARN monocatenario',
    '¿Qué proceso reúne los componentes de la partícula inmadura?',
    '¿Qué ácido nucleico se empaqueta como genoma?',
    'Se incorporan dos copias del material hereditario del virión.','genoma'],
   ['Gemación|Brotación|Budding|Gemación viral',
    'Membrana plasmática|Membrana celular|Membrana de la célula|Membrana del huésped|Membrana plasmática del huésped|Membrana plasmática celular',
    '¿Cómo se llama la salida en forma de brote?',
    '¿De qué membrana de la célula procede la envoltura lipídica?',
    'La partícula se desprende desde el límite externo de la célula.','celula'],
   ['Maduración|Maduración viral|Maduración del virión',
    'Proteasa|Proteasa viral|Proteasa del VIH|PR',
    '¿Qué proceso final vuelve infecciosa a la partícula inmadura?',
    '¿Qué enzima viral corta las poliproteínas en esta etapa?',
    'El procesamiento puede comenzar durante el desprendimiento.','virus']
  ]},
 {id:'vih1-genes',dibujar:genes,siguiente:'vih1-pol',extra:[{...repasoGenes[2],zona:1}],tema:'vih-1',titulo:'VIH-1 · Tres genes principales',
  fuente:'GP Cursada · p. 169 · Testimonios, p. 3 · PMC8876946, fig. 1',
  claves:['genes VIH','genes estructurales','gag','pol','env','gag pol env','gen gag','gen pol','gen env'],tipo:'red',partes:[
   ['gag|Gen gag','p17|p 17|Proteína p17|Matriz p17|MA',
    '¿Qué gen codifica la proteína p24 de la cápside?',
    '¿Qué otra proteína de ese gen forma la matriz? Usá su código.',
    'La matriz está justo debajo de la envoltura.','proteina'],
   ['pol|Gen pol','Integrasa|Integrasa viral|Integrasa del VIH|IN',
    '¿Qué gen aporta las enzimas virales principales?',
    'Además de la proteasa y la transcriptasa inversa, ¿cuál falta?',
    'La tercera enzima participa en la inserción cromosómica.','genoma','La integrasa interviene en la incorporación del ADN viral al cromosoma.'],
   ['env|Gen env','gp160|gp 160|Glicoproteína 160|Glucoproteína 160',
    '¿Qué gen da origen a las glucoproteínas de la envoltura?',
    '¿Qué precursor se escinde para dar gp120 y gp41?',
    'Su nombre usa la masa aproximada de la proteína precursora.','virus','La escisión de gp160 libera las subunidades de superficie y transmembrana.']
  ]},
 {id:'vih1-pol',dibujar:pol,tema:'vih-1',titulo:'VIH-1 · Las tres enzimas de Pol',
  fuente:'GP Cursada · pp. 169, 171–173 · Testimonios, p. 3 · PMC8876946, fig. 1',
  claves:['pol','gen pol','enzimas de pol','enzimas VIH','transcriptasa reversa','transcriptasa inversa','integrasa','proteasa'],tipo:'red',partes:[
   ['Transcriptasa inversa|Transcriptasa reversa|Retrotranscriptasa|RT|TI|TR|ADN polimerasa dependiente de ARN',
    'ARN viral|ARN|ARN del VIH|ARN genómico|ARN monocatenario|ARN genómico viral|ARN del virus',
    '¿Qué enzima de Pol sintetiza la primera hebra de ADN?',
    '¿Qué molécula usa como molde inicial?',
    'La dirección del flujo de información es la característica de los retrovirus.','genoma'],
   ['Integrasa|Integrasa viral|Integrasa del VIH|IN',
    'ADN del huésped|ADN celular|ADN del hospedador|Cromosoma|Cromosoma celular|Cromosoma del huésped|Genoma celular|Genoma del huésped|ADN cromosómico|Genoma del hospedador|ADN de la célula|ADN humano',
    '¿Qué enzima de Pol permite formar el provirus?',
    '¿En qué material genético de la célula inserta el ADN viral?',
    'Pensá en el destino estable de la copia viral dentro del núcleo.','nucleo'],
   ['Proteasa|Proteasa viral|Proteasa del VIH|PR',
    'Poliproteínas|Poliproteínas virales|Gag y Gag-Pol|Gag-Pol y Gag|Poliproteínas Gag y Gag-Pol|Precursores poliproteicos',
    '¿Qué enzima de Pol permite la maduración del virión?',
    '¿Qué clase de precursores corta? Podés nombrar los dos principales.',
    'De una cadena larga se obtienen varias proteínas funcionales.','proteina']
  ]},
 {id:'vih2-comparacion',dibujar:comparacion,tema:'vih-2',titulo:'VIH-2 · Dos lentivirus humanos',
  fuente:'GP Cursada · pp. 167–169 · ICTV, MSL 41 · NIH, HIV-2 Infection',
  claves:['VIH 2','VIH2','HIV 2','HIV2','lentivirus','África occidental','inmunodeficiencia humana tipo 2'],tipo:'arbol',partes:[
   ['Lentivirus|Género Lentivirus','Retroviridae|Familia Retroviridae',
    '¿Qué género comparten los dos tipos de VIH?',
    '¿A qué familia pertenece ese género?',
    'El género alude al curso lento y la familia a una forma de transcripción.','genoma','La familia es Retroviridae. El ICTV ubica este género en la subfamilia Orthoretrovirinae, a diferencia de la p. 167 de la guía.'],
   ['VIH-1|VIH1|HIV-1|HIV1|Tipo 1|VIH tipo 1|HIV tipo 1',
    'p24|p 24|Proteína p24|Cápside p24|CA p24',
    '¿Qué tipo predomina a escala mundial?',
    '¿Cuál es el código de su principal proteína de la cápside?',
    'Es el antígeno clásico de los ensayos combinados para este tipo.','virus'],
   ['VIH-2|VIH2|HIV-2|HIV2|Tipo 2|VIH tipo 2|HIV tipo 2',
    'Más prolongada|Más larga|Mayor|Mayor duración|Más duradera|Prolongada|Larga|Dura más|Más extensa|Más tiempo|Se prolonga',
    '¿Qué tipo se concentra en África occidental?',
    'En promedio y sin tratamiento, ¿cómo es la duración de su fase asintomática frente al otro tipo?',
    'Ambos pueden progresar a sida, pero este suele hacerlo más lentamente.','tiempo']
  ]}
];

import {entrada, salida, genes, pol, comparacion, repasoEntrada, repasoGenes} from './mapa-laminas-vih.js';
