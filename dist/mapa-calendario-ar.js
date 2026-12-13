// Ministerio de Salud de la Nación, Argentina. Edición de estudio, diciembre de 2026.
// Las edades se refieren al esquema habitual. Las condiciones especiales figuran en cada ficha.
export const enlaceCalendario='https://www.argentina.gob.ar/sites/default/files/2026-03-10_calendario_nacional_vacunacion_70x50_web.pdf';
export const calendario=[
 {
  "id": "bcg",
  "nombre": "BCG",
  "alias": [
   "bcg",
   "tuberculosis",
   "tuberculose",
   "antituberculosa"
  ],
  "esquema": "Previene formas graves de tuberculosis. Dosis única al recién nacido antes del alta de la maternidad.",
  "fuente": "https://www.argentina.gob.ar/salud/vacunas/tuberculosis"
 },
 {
  "id": "hepatitis-b",
  "nombre": "Hepatitis B",
  "alias": [
   "hepatitis b",
   "hepatite b",
   "vhb",
   "hbv",
   "antihepatitis b",
   "hepatite tipo b"
  ],
  "esquema": "Dosis neonatal en las primeras 12 horas de vida. Luego se incluye en la quíntuple a los 2, 4 y 6 meses y en su refuerzo de los 15 a 18 meses. Desde los 11 años, si no hubo vacunación previa, el esquema es 0, 1 y 6 meses.",
  "fuente": "https://www.argentina.gob.ar/salud/vacunas/hepatitisb"
 },
 {
  "id": "neumococo",
  "nombre": "Antineumocócica conjugada",
  "alias": [
   "neumococo",
   "pneumococo",
   "neumococica",
   "antineumococica",
   "pneumococica",
   "vcn20",
   "vcn13",
   "vcn 20",
   "vcn 13"
  ],
  "esquema": "A los 2 y 4 meses, con refuerzo a los 12 meses. Desde los 65 años, una dosis de VCN20 si no hubo vacunación antineumocócica previa. Hay esquemas específicos según riesgo y antecedentes.",
  "fuente": "https://www.argentina.gob.ar/salud/vacunas/neumococo"
 },
 {
  "id": "ipv",
  "nombre": "IPV (Salk)",
  "alias": [
   "polio",
   "poliovirus",
   "poliomielitis",
   "poliomielite",
   "antipoliomielitica",
   "ipv",
   "salk",
   "vip"
  ],
  "esquema": "Contra la poliomielitis. Tres dosis a los 2, 4 y 6 meses y un refuerzo en el año en que se cumplen 5 años.",
  "fuente": "https://www.argentina.gob.ar/salud/vacunas/polio"
 },
 {
  "id": "quintuple",
  "nombre": "Quíntuple o pentavalente",
  "alias": [
   "quintuple",
   "pentavalente",
   "penta",
   "hib",
   "haemophilus influenzae tipo b",
   "coqueluche",
   "tos convulsa",
   "tos ferina",
   "difteria",
   "tetanos",
   "tetano",
   "pertussis",
   "quíntupla"
  ],
  "esquema": "Cubre difteria, tétanos, coqueluche, hepatitis B e infecciones invasivas por Haemophilus influenzae tipo b. Dosis a los 2, 4 y 6 meses y refuerzo entre los 15 y 18 meses.",
  "fuente": "https://www.argentina.gob.ar/salud/vacunas/cuadruple-o-quintuple-pentavalente"
 },
 {
  "id": "rotavirus",
  "nombre": "Rotavirus",
  "alias": [
   "rotavirus",
   "antirrotavirus",
   "antirotavirus"
  ],
  "esquema": "Previene la diarrea grave por rotavirus. Dos dosis a los 2 y 4 meses. Edad máxima de la primera dosis, 14 semanas y 6 días. Edad máxima de la segunda, 24 semanas.",
  "fuente": "https://www.argentina.gob.ar/salud/vacunas/rotavirus"
 },
 {
  "id": "meningococo",
  "nombre": "Antimeningocócica conjugada (ACWY)",
  "alias": [
   "meningococo",
   "meningococica",
   "antimeningococica",
   "menacwy",
   "acwy",
   "acyw",
   "neisseria meningitidis"
  ],
  "esquema": "Previene la enfermedad meningocócica invasiva. Dosis a los 3 y 5 meses y refuerzo a los 15 meses. En la adolescencia, una dosis a los 11 años.",
  "fuente": "https://www.argentina.gob.ar/salud/vacunas/novedadmeningococo"
 },
 {
  "id": "antigripal",
  "nombre": "Antigripal",
  "alias": [
   "antigripal",
   "gripe",
   "influenza",
   "antigripales"
  ],
  "esquema": "Anual contra la influenza. De 6 a 24 meses, dos dosis separadas al menos 4 semanas si no se recibieron dos antes en total, o una si ya se recibieron dos. También en cada embarazo (cualquier trimestre), hasta 10 días posparto si se omitió, personal de salud, personas de 2 a 64 años con factores de riesgo y desde los 65 años.",
  "fuente": enlaceCalendario
 },
 {
  "id": "hepatitis-a",
  "nombre": "Hepatitis A",
  "alias": [
   "hepatitis a",
   "hepatite a",
   "vha",
   "hav",
   "antihepatitis a",
   "hepatite tipo a"
  ],
  "esquema": "Esquema infantil habitual de una dosis a los 12 meses. Existen esquemas especiales para grupos de riesgo.",
  "fuente": "https://www.argentina.gob.ar/salud/vacunas/hepatitisa"
 },
 {
  "id": "triple-viral",
  "nombre": "Triple viral (SRP)",
  "alias": [
   "triple viral",
   "triplice viral",
   "srp",
   "mmr",
   "sarampion",
   "sarampo",
   "rubeola",
   "paperas",
   "parotiditis",
   "caxumba",
   "doble viral",
   "dupla viral",
   "tríplice viral",
   "triviral"
  ],
  "esquema": "La triple viral cubre sarampión, rubéola y paperas. La doble viral cubre solo sarampión y rubéola. Primera SRP a los 12 meses. Segunda entre los 15 y 18 meses para nacidos desde el 01/07/2024. Para nacidos del 01/01/2021 al 30/06/2024 inclusive, la segunda se mantiene en el año en que cumplen 5 años.",
  "fuente": "https://www.argentina.gob.ar/salud/vacunas/doble-triple-viral"
 },
 {
  "id": "varicela",
  "nombre": "Varicela",
  "alias": [
   "varicela",
   "varicella",
   "antivaricela",
   "catapora",
   "vzv",
   "vvz"
  ],
  "esquema": "Vacuna atenuada contra la varicela. Primera dosis a los 15 meses y segunda a los 5 años.",
  "fuente": "https://www.argentina.gob.ar/salud/vacunas/varicela"
 },
 {
  "id": "fiebre-amarilla",
  "nombre": "Fiebre amarilla",
  "alias": [
   "fiebre amarilla",
   "febre amarela",
   "antiamarilica",
   "antiamarilla",
   "yfv"
  ],
  "esquema": "Para residentes de zonas de riesgo, primera dosis a los 18 meses y refuerzo a los 11 años. Si la vacunación se inicia entre los 2 y los 59 años, corresponde una dosis única.",
  "fuente": "https://www.argentina.gob.ar/salud/fiebreamarilla/vacuna"
 },
 {
  "id": "dtp",
  "nombre": "Triple bacteriana celular (DTP)",
  "alias": [
   "triple bacteriana celular",
   "triplice bacteriana celular",
   "dtp",
   "dpt",
   "coqueluche",
   "tos convulsa",
   "tos ferina",
   "pertussis",
   "difteria",
   "tetanos",
   "tetano"
  ],
  "esquema": "Refuerzo contra difteria, tétanos y coqueluche en el año en que se cumplen 5 años.",
  "fuente": "https://www.argentina.gob.ar/salud/vacunas/triplebacterianacelular"
 },
 {
  "id": "dtpa",
  "nombre": "Triple bacteriana acelular (dTpa)",
  "alias": [
   "triple bacteriana acelular",
   "triplice bacteriana acelular",
   "dtpa",
   "tdap",
   "dtap",
   "dpta",
   "coqueluche",
   "tos convulsa",
   "tos ferina",
   "pertussis",
   "difteria",
   "tetanos",
   "tetano"
  ],
  "esquema": "Contra difteria, tétanos y coqueluche. Una dosis a los 11 años y una en cada embarazo desde la semana 20 de gestación.",
  "fuente": "https://www.argentina.gob.ar/node/8941"
 },
 {
  "id": "vph",
  "nombre": "VPH",
  "alias": [
   "vph",
   "hpv",
   "papiloma humano",
   "papilomavirus",
   "papillomavirus",
   "papilomavirus humano"
  ],
  "esquema": "Una dosis a los 11 años en el esquema habitual, para todos los géneros. El recupero y las situaciones especiales pueden requerir otras pautas.",
  "fuente": "https://www.argentina.gob.ar/salud/vacunas/vph"
 },
 {
  "id": "dt",
  "nombre": "Doble bacteriana (dT)",
  "alias": [
   "doble bacteriana",
   "doble adultos",
   "dupla bacteriana",
   "dupla adulto",
   "dt",
   "antitetanica",
   "tetanos",
   "tetano",
   "difteria"
  ],
  "esquema": "Protege contra difteria y tétanos. En adultos, iniciar o completar tres dosis si falta el esquema básico y luego aplicar un refuerzo cada 10 años.",
  "fuente": "https://www.argentina.gob.ar/salud/vacunas/vacunacion-adultos"
 },
 {
  "id": "fha",
  "nombre": "Fiebre hemorrágica argentina (FHA)",
  "alias": [
   "fha",
   "fiebre hemorragica argentina",
   "febre hemorragica argentina",
   "junin",
   "candid 1",
   "candid",
   "candid1"
  ],
  "esquema": "Una dosis a partir de los 15 años para quienes viven o trabajan en áreas endémicas.",
  "fuente": enlaceCalendario
 },
 {
  "id": "vsr",
  "nombre": "Virus sincicial respiratorio (VSR)",
  "alias": [
   "vsr",
   "rsv",
   "virus sincicial respiratorio",
   "virus respiratorio sincicial",
   "virus sincitial respiratorio",
   "vrs",
   "vírus sincicial respiratório"
  ],
  "esquema": "Durante la campaña estacional, una dosis por embarazo entre las 32 semanas y las 36 semanas y 6 días de gestación. Brinda protección al bebé frente a bronquiolitis y neumonía por VSR en sus primeros seis meses.",
  "fuente": "https://www.argentina.gob.ar/sites/default/files/lineamientos-vsr.pdf"
 }
];
