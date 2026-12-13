// Una red por consigna obligatoria del segundo parcial. Los ejemplos elegidos
// alcanzan la cantidad pedida. Cada pista delimita a qué representante apunta.
// Los nombres de los genotipos de hantavirus siguen la nomenclatura de la guía.
const ascaris='Ascaris lumbricoides|A. lumbricoides';
const trichuris='Trichuris trichiura|T. trichiura';
const ancylostoma='Ancylostoma duodenale|A. duodenale|Ancilostoma duodenale';
const necator='Necator americanus|N. americanus';
const strongyloides='Strongyloides stercoralis|S. stercoralis';
const ciego='Ciego|Ceco|Ciego intestinal|Región cecal|Intestino ciego|Ciego y colon ascendente';
const parcial=(p,n)=>'2.º parcial 2025 · p. '+p+' · n.º '+n;
// Cortes esquemáticos sin escala. Las estructuras usadas como respuesta
// se completan sólo al acertar. Ocultar el texto conserva lo ya dibujado.
const repetir=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
function trichurisHuevo(ok){
 return `<g transform="rotate(-19)">
  <path d="M-43 -12Q0-39 43-12V12Q0 39-43 12Z" fill="#955535" stroke="#ffd695" stroke-width="3"/>
  <path d="M-36 -8Q0 -29 36 -8V8Q0 29-36 8Z" fill="#d09459" stroke="#ffc985" stroke-width="2"/>
  ${repetir(11,i=>`<circle cx="${i*6-30}" cy="${8*Math.sin(i*2)}" r="3" fill="#764933"/>`)}
  ${[1,-1].map(k=>`<path transform="scale(${k} 1)" d="M43 -10Q61 -12 52 9Q50 11 43 10Z" stroke="#f9d99b" fill="${ok?'#ffe8be':'none'}" stroke-width="2.5" ${ok?'':'stroke-dasharray="3 3"'}/>`).join('')}
 </g>`;
}
function boca(ok,rasgo){
 return `<ellipse rx="53" ry="38" fill="#9f5666" stroke="#ffbf9c" stroke-width="2.5"/>
  <ellipse rx="42" ry="29" fill="#472a48" stroke="#ee8990" stroke-width="4"/>
  ${ok?rasgo:'<ellipse rx="32" ry="20" fill="none" stroke="#f7ad93" stroke-width="2" stroke-dasharray="3 5"/>'}`;
}
const forma=(x,y,g=0)=>`<g transform="translate(${x} ${y}) rotate(${g})">
  <path d="M-9 -5Q-2 4 9-3Q1 9-9-5" fill="#f8cda0" stroke="#ffdda0" stroke-width="1.5"/>
  <circle cy="1" r="2" fill="#985369"/></g>`;
const envoltura=(r,contenido)=>`<circle r="${r}" fill="#18475e" stroke="#9aebdf" stroke-width="3"/>
 <circle r="${r-5}" fill="none" stroke="#55aaa7" stroke-width="1.5"/>${contenido}`;
const anatomia={
 'monoxenos':[
  ok=>`<g transform="rotate(24)">
    <path d="M-45 14C-67 11-38-27 0-27S67 11 45 14Z" fill="#356281" stroke="#b8dce9" stroke-width="3"/>
    <path d="M-33 4C-40-5 9-28 19-9S34 2 36-3" stroke="#ffc289" stroke-linecap="round" stroke-width="5" fill="none"/>
    ${ok?'<path d="M-45 14H45" stroke="#71efda" stroke-width="4"/>':''}</g>`,
  trichurisHuevo
 ],
 'geohelmintos':[
  ok=>boca(ok,`<g transform="scale(1.12 .84)">${repetir(3,i=>`<path transform="rotate(${120*i})" d="M-25 -18 Q0 -46 25 -18L10 -6Q0 1-10 -6Z" fill="#db8f7f" stroke="#ffdaac" stroke-width="2.5"/>`)}</g>`),
  trichurisHuevo,
  ok=>boca(ok,[-1,1].map(k=>`<path transform="scale(${k} 1)" d="M5 28L12 -6L19 25 M20 25L29 -7L33 16" stroke="#ffe1a2" fill="#f5cca1" stroke-width="2" stroke-linejoin="round"/>`).join('')),
  ok=>boca(ok,[-1,1].map(k=>`<path transform="scale(${k} 1)" d="M5 28Q23 6 40 2Q37 23 5 28Z" stroke="#ffe1a2" fill="#f5cca1" stroke-width="2.5"/>`).join(''))
 ],
 'apicomplejos':[
  ok=>envoltura(39,ok?[-17,0,17].map(x=>[-15,0,15].map(y=>forma(x,y,x-y)).join('')).join(''):''),
  ok=>`<circle r="39" fill="#a34758" stroke="#ffa395" stroke-width="3"/>
     <circle r="27" fill="#ce6b70"/><circle r="20" fill="#e69686"/>
     ${ok?'<circle cx="6" cy="-5" r="12" fill="none" stroke="#99d9ed" stroke-width="4"/><circle cx="12" cy="-15" r="5" fill="#6b3a7d"/>':''}`,
  ok=>envoltura(29,ok?[0,1,2,3].map(i=>forma((i%2?1:-1)*9,i<2?-8:8,15)).join(''):''),
  ok=>envoltura(39,ok?[-14,14].map(x=>`<g transform="translate(${x} 0)"><ellipse rx="12" ry="24" fill="#175c66" stroke="#a2f9ce" stroke-width="2"/>${forma(-4,0,90)}${forma(4,0,90)}</g>`).join(''):'')
 ]
};
function compararFormas(arte,partes){
 return (done,active,labels)=>`<g font-family="system-ui,sans-serif">
  ${arte.map((dibujar,i)=>{
   const n=partes[i][0].split('|')[0],ver=done[i]&&labels,par=arte.length===2;
   const tinta=i===active?'#ffd99e':done[i]?'#64e9c4':'#9fbfd9';
   return `<g data-part="${i}" role="button" tabindex="0" aria-label="Zona ${i+1}${ver?', '+n:''}" transform="translate(0 ${par?105+i*190:53+i*98})">
    <rect x="10" y="${par?-88:-45}" width="500" height="${par?176:90}" rx="20" fill="${tinta}" fill-opacity="${i===active?.09:.02}" stroke="${tinta}" stroke-opacity="${i===active?.85:.25}"/>
    <circle cx="43" r="19" fill="#122743" stroke="${tinta}" stroke-width="2"/>
    ${i===active?'<circle cx="43" r="25" fill="none" stroke="#ffd99e" stroke-dasharray="3 4"/>':''}
    <text x="43" y="7" fill="${tinta}" font-size="20" font-weight="700" text-anchor="middle">${i+1}</text>
    <g transform="translate(158 0) scale(${par?1.5:1})">${dibujar(done[i])}</g>
    <path d="M244 0H264" stroke="${tinta}" stroke-width="2"/>
    ${ver?`<text x="278" y="6" fill="#cefff5" font-size="${n.length>18?18:20}" ${n.length>18?'textLength="220" lengthAdjust="spacingAndGlyphs"':''} font-weight="600" font-style="italic">${n}</text>`:'<path d="M278 5H481" stroke="#6888ae" stroke-dasharray="4 5" stroke-width="2"/>'}
   </g>`;
  }).join('')}
 </g>`;
}

function grupo(id,titulo,fuente,claves,partes){
 const l={id:'grupo-'+id,tema:'grupos',tipo:'red',titulo,fuente,claves,partes};
 if(anatomia[id])l.dibujar=compararFormas(anatomia[id],partes);
 return l;
}

export const laminas=[
 grupo('cestodos','Cuatro géneros de cestodos',
  'Parciales · p. 1 · n.º 3 · Banco de preguntas, pp. 6 y 14 · CDC DPDx, Hymenolepiasis y Dipylidium',
  ['cestodos','cestodes','géneros de cestodos','géneros de cestodes','cestódeos'],[
   ['Taenia|Taenia solium|Taenia saginata',
    'Cisticerco|Cisticercos|Cisticerco muscular|Cysticercus',
    '¿Qué género agrupa a las especies solium y saginata?',
    '¿Qué forma larvaria en la carne origina al adulto intestinal?',
    'El género cuenta una sola vez, aunque cambie el animal intermediario.','intestino'],
   ['Echinococcus|Echinococcus granulosus',
    'Hidátide|Quiste hidatídico|Quiste hidático|Quiste de hidátide|Quiste hidatídico fértil',
    '¿Qué género incluye al cestodo adulto diminuto del ciclo perro y oveja?',
    '¿Cómo se llama su forma larvaria quística en la oveja?',
    'En una sola lesión fértil puede haber múltiples protoescólices.','quiste'],
   ['Hymenolepis|Hymenolepis nana',
    'Filamentos polares|Filamentos|Filamentos del polo|Filamentos de los polos',
    '¿Qué género incluye la especie nana, capaz de completar un ciclo directo?',
    '¿Qué estructuras finas parten de los polos de la membrana interna de su huevo?',
    'En la especie diminuta del mismo género faltan esos hilos.','huevo'],
   ['Dipylidium|Dipylidium caninum',
    'Pulga|Pulgas|Pulga del perro|Pulga del gato|Pulga infectada|Ctenocephalides|Ctenocephalides felis|Ctenocephalides canis',
    '¿Qué género incluye la especie caninum, con paquetes de huevos y doble poro genital?',
    '¿Qué insecto saltador es su intermediario habitual?',
    'El hospedador definitivo ingiere accidentalmente el insecto.','vector']
  ]),
 grupo('trematodos','Dos géneros de trematodos',
  'Parciales · p. 2 · n.º 52 · Banco de preguntas, p. 13 · CDC DPDx, Fascioliasis y Schistosomiasis',
  ['trematodos','trematodes','géneros de trematodos','géneros de trematodes','trematódeos'],[
   ['Fasciola|Fasciola hepatica',
    'Metacercaria|Metacercarias|Metacercaria enquistada|Metacercarias enquistadas',
    '¿Qué género de duelas hepáticas se asocia a la ingesta de berros?',
    '¿Cómo se llama el estadio adherido a la planta acuática?',
    'El adulto tiene forma de hoja y se aloja en las vías biliares.','higado'],
   ['Schistosoma|Schistosoma mansoni|Schistosoma haematobium|Schistosoma japonicum',
    'Cercaria|Cercarias|Furcocercaria|Furcocercarias|Cercaria de cola bifurcada|Cercaria bifurcada',
    '¿Qué género de trematodos sanguíneos presenta machos y hembras separados?',
    '¿Qué larva de cola bifurcada penetra la piel en agua dulce?',
    'El estadio liberado por el caracol puede entrar directamente por la piel.','agua']
  ]),
 grupo('apicomplejos','Cuatro géneros de apicomplejos',
  'Parciales · p. 2 · n.º 66 · Banco de preguntas, p. 20 (primeros tres géneros) · CDC DPDx, malaria, criptosporidiosis y ciclosporiasis',
  ['apicomplejos','apicomplexa','apicomplexos','protozoos apicomplejos','protozoos apicomplexa','géneros de apicomplejos'],[
   ['Toxoplasma|Toxoplasma gondii',
    'Bradizoítos|Bradizoíto|Bradyzoitos|Bradyzoito',
    '¿Qué género tiene a los felinos como huéspedes definitivos y forma quistes tisulares?',
    '¿Qué formas de multiplicación lenta contiene el quiste?',
    'Diferencialas de las formas de diseminación rápida.','quiste'],
   ['Plasmodium|Plasmodium falciparum|Plasmodium vivax|Plasmodium malariae|Plasmodium ovale|Plasmodium knowlesi',
    'Eritrocitos|Eritrocito|Glóbulos rojos|Glóbulo rojo|Hematíes|Hematíe|Glóbulos rojos y reticulocitos',
    '¿Qué género transmitido por Anopheles tiene una fase hepática en el humano?',
    '¿Qué células sanguíneas invade después de esa fase?',
    'Es el agente del paludismo.','sangre'],
   ['Cryptosporidium|Cryptosporidium parvum|Cryptosporidium hominis',
    'Esporulado|Esporulados|Ya esporulado|Ooquiste esporulado|Infectante|Infectivo|Ya infectante|Maduro|Esporulado e infectante',
    '¿Qué género intestinal forma ooquistes pequeños de 4 a 6 μm con cuatro esporozoítos sin esporoquistes?',
    '¿En qué estado de maduración sale el ooquiste de pared gruesa?',
    'Puede transmitirse sin una maduración ambiental previa.','intestino'],
   ['Cyclospora|Cyclospora cayetanensis',
    'Dos|2|Dos esporoquistes|2 esporoquistes|Dos esporocistos|2 esporocistos',
    '¿Qué género causa diarrea y elimina ooquistes esféricos de 8 a 10 μm aún sin esporular?',
    '¿Cuántos esporoquistes contiene cada ooquiste maduro?',
    'Los cuatro esporozoítos se distribuyen de a pares.','agua']
  ]),
 grupo('libres','Dos amebas de vida libre',
  parcial(7,65)+' · CDC DPDx, Free Living Amebic Infections',
  ['amebas de vida libre','amebas libres','rizopodarios de vida libre','rizópodos de vida libre','amebas de vida livre'],[
   ['Naegleria|Naegleria fowleri|N. fowleri',
    'Vía olfatoria|Olfatoria|Nervio olfatorio|Nervios olfatorios|Fibras olfatorias|Epitelio olfatorio|Primer par craneal|I par craneal|Vía del nervio olfatorio',
    '¿Qué género causa meningoencefalitis amebiana primaria tras la entrada nasal de agua dulce?',
    '¿Por qué vía nerviosa llega al encéfalo?',
    'Recordá el sentido que se origina en la parte superior de las fosas nasales.','cerebro'],
   ['Acanthamoeba|Acanthamoeba spp|Acanthamoeba castellanii|Acanthamoeba polyphaga',
    'Córnea|La córnea|Epitelio corneal|Estroma corneal|Tejido corneal',
    '¿Qué género de amebas se asocia a queratitis en usuarios de lentes de contacto?',
    '¿Qué estructura transparente anterior del ojo se inflama?',
    'También puede producir encefalitis granulomatosa.','ojo']
  ]),
 grupo('geohelmintos','Cuatro geohelmintos por especie',
  'Parciales · p. 1 · n.º 21 · '+parcial(11,91)+' · Study.Orimed, Intestinales, pp. 1–8 · CDC DPDx, Ascariasis, Trichuriasis y Hookworm',
  ['geohelmintos','geohelmintiasis','geohelmintos intestinales','cuatro geohelmintos','geohelmintos género y especie'],[
   [ascaris,'Tres|3|Tres labios|3 labios|Trilabiada|Trilabiado',
    '¿Qué especie de gran tamaño produce huevos fecundados con cubierta mamelonada típica?',
    '¿Cuántos labios rodean la boca del adulto?',
    'El adulto libre en la luz intestinal puede producir obstrucción.','huevo'],
   [trichuris,ciego,
    '¿Qué especie de aspecto de látigo tiene huevos con dos tapones polares?',
    '¿Qué fondo de saco intestinal ocupa preferentemente el adulto?',
    'La porción delgada del adulto se introduce en la mucosa cerca del apéndice.','intestino'],
   [ancylostoma,'Dos pares|2 pares|Dos|2|Dos pares de dientes|2 pares de dientes',
    '¿Qué especie de uncinaria de la guía tiene dientes en la cápsula bucal?',
    '¿Cuántos pares de dientes tiene?',
    'Contá pares, no piezas individuales. Puede presentar latencia muscular.','gusano'],
   [necator,'Placas cortantes|Placas|Placas bucales|Placas semilunares|Láminas cortantes|Placas de corte|Placas cortantes semilunares',
    '¿Qué uncinaria humana de la guía carece de dientes y tiene un epíteto geográfico?',
    '¿Qué estructuras cortantes presenta en su lugar?',
    'El huevo se parece al de la otra uncinaria. La comparación se hace entre adultos.','sangre']
  ]),
 grupo('loffler','Löffler · tres especies y sus recorridos',
  parcial(6,55)+' · Study.Orimed, Intestinales, pp. 1–8',
  ['parásitos asociados a Löffler','parásitos de Löffler','tres especies Löffler','síndrome de Löffler','síndrome de Loeffler','síndrome de Loafer','Löffler','Loeffler'],[
   [ascaris,'Deglución|Deglutir|Deglución de larvas|Deglución de la larva|Tragar|Son deglutidas|Se degluten|Se tragan',
    '¿Qué especie de esta terna inicia la migración pulmonar tras ingerir huevos embrionados?',
    'Tras ascender hasta la faringe, ¿qué acto devuelve las larvas al tubo digestivo?',
    'El recorrido termina otra vez en el intestino delgado.','pulmon'],
   [ancylostoma,'Músculo|Músculos|Tejido muscular|Músculo estriado|Músculo esquelético|Tejido muscular estriado|Músculo estriado esquelético',
    '¿Qué uncinaria con dos pares de dientes puede ingresar por la piel o por vía oral?',
    '¿En qué tejido pueden quedar sus larvas en latencia?',
    'La pista es la hipobiosis en un tejido contráctil.','larva'],
   [necator,'Larva filariforme|Filariforme|Larva L3|L3|Larva filariforme L3|L3 filariforme|Larva de tercer estadio',
    '¿Qué especie con placas cortantes puede dar infiltrados transitorios tras la entrada por piel?',
    '¿Qué forma larvaria inicia ese recorrido al penetrar la piel?',
    'Es el tercer estadio larvario, distinto del que eclosiona del huevo.','piel']
  ]),
 grupo('ectos','Cuatro especies de ectoparásitos',
  parcial(9,76)+' · GP Cursada, pp. 289–295',
  ['ectoparásitos','especies de ectoparásitos','ectoparásitos humanos','ectoparasitas','ectoparasitosis'],[
   ['Sarcoptes scabiei|S. scabiei|Sarcoptes scabiei var hominis',
    'Estrato córneo|Capa córnea|Estrato córneo de la epidermis|Capa córnea de la epidermis',
    '¿Qué especie de ácaro excava túneles superficiales y causa sarna?',
    '¿En qué estrato de la epidermis excava la hembra?',
    'Es el estrato más externo de la epidermis.','piel'],
   ['Pediculus humanus|P. humanus|Pediculus humanus capitis|Pediculus humanus corporis|Pediculus humanus humanus',
    'Liendre|Liendres',
    '¿Qué especie agrupa los piojos alargados de la cabeza y del cuerpo?',
    '¿Qué nombre recibe el huevo adherido al pelo en la forma de la cabeza?',
    'La variedad capitis y la del cuerpo cuentan como una sola especie.','huevo'],
   ['Pthirus pubis|Phthirus pubis|P. pubis',
    'Pinzas|Garras|Uñas|Pinzas robustas|Grandes pinzas|Garras robustas|Uñas prensiles|Garras prensiles|Pinzas prensiles',
    '¿Qué especie de piojo ancho y corto se conoce como ladilla?',
    '¿Qué estructuras de los dos pares posteriores de patas sujetan el vello grueso?',
    'Su silueta recuerda a un cangrejo.','persona'],
   ['Pulex irritans|P. irritans',
    'Lateral|Lateralmente|Compresión lateral|Aplanamiento lateral|De lado a lado|Comprimido lateralmente|Laterolateral|Látero lateral',
    '¿Qué especie de pulga humana de la guía tiene patas posteriores adaptadas al salto?',
    '¿En qué sentido está comprimido el cuerpo de la pulga?',
    'De frente se ve estrecha. En los piojos el aplanamiento es dorsoventral.','vector']
  ]),
 grupo('heteroxenos','Dos parásitos heteroxenos',
  parcial(1,1)+' · GP Cursada, pp. 267–269 y 278–280',
  ['heteroxenos','parásitos de ciclo heteroxeno','ciclo heteroxeno','parásitos heteroxenos','heteroxeno'],[
   ['Toxoplasma gondii|T. gondii',
    'Felinos|Felino|Félidos|Félido|Gatos|Gato|Gato doméstico|Los felinos|Familia Felidae|Felidae',
    '¿Qué especie forma quistes con bradizoítos y puede atravesar la placenta como taquizoíto?',
    '¿Qué grupo de mamíferos actúa como huésped definitivo?',
    'Allí ocurre la reproducción sexual y se originan los ooquistes.','animal'],
   ['Trypanosoma cruzi|Tripanosoma cruzi|T. cruzi',
    'Vinchuca|Triatomino|Triatominos|Vinchucas|Triatoma infestans|T. infestans|Chinche triatomina|Triatomíneo',
    '¿Qué especie presenta amastigotes en el miocardio y tripomastigotes circulantes?',
    '¿Qué insecto es el vector biológico clásico en Argentina?',
    'El parásito se desarrolla en el tubo digestivo de un hemíptero.','corazon']
  ]),
 grupo('monoxenos','Dos nematodos monoxenos',
  parcial(2,12)+' · Study.Orimed, Intestinales, pp. 3–4 y 12–14 · CDC DPDx, Enterobiasis y Trichuriasis',
  ['monoxenos','monoxeno','ciclo monoxeno','nematodos monoxenos','nematodes monoxenos'],[
   ['Enterobius vermicularis|E. vermicularis',
    'Planoconvexo|Plano convexo|Planoconvexa|Plano convexa|Una cara plana y otra convexa|Una cara plana|En D|Forma de D|Una cara convexa y otra plana|Cara plana y cara convexa',
    '¿Qué especie deposita sus huevos en los pliegues perianales por la noche?',
    '¿Qué perfil tiene el huevo visto de lado?',
    'Compará la curvatura de sus dos lados largos.','huevo'],
   [trichuris,'Tapones polares|Dos tapones polares|2 tapones polares|Tapones bipolares|Tapones mucosos|Tapones|Opérculos polares',
    '¿Qué especie con extremo anterior delgado se fija en el ciego sin migración pulmonar?',
    '¿Qué estructuras cierran los extremos de su huevo en barril?',
    'El adulto parece un látigo y el huevo recuerda a un limón.','intestino']
  ]),
 grupo('eosinofilia','Tres parásitos asociados a eosinofilia',
  parcial(5,45)+' · Study.Orimed, Intestinales, pp. 1–3 y 6–8 · GP Cursada, pp. 248–249',
  ['eosinofilia','parásitos con eosinofilia','aumento de eosinófilos','parásitos que aumentan eosinófilos','eosinofilia parasitaria'],[
   [ascaris,'Larva|Larvas|Fase larvaria|Estadio larvario|Larva migrante|Larvas migrantes|Migración larvaria|Fase de migración larvaria',
    '¿Qué nematodo de boca trilabiada puede provocar eosinofilia antes de la puesta intestinal?',
    '¿Qué estadio atraviesa los tejidos en ese momento?',
    'El adulto puede obstruir el intestino, pero el fenómeno temprano ocurre antes.','pulmon'],
   [strongyloides,'Autoinfección|Autoinfección interna|Autoinfección externa|Endoautoinfección|Auto infección|Autoinfestación',
    '¿Qué especie con hembra partenogénica se asocia a larva currens?',
    '¿Qué mecanismo permite repetir el ciclo parasitario sin otra exposición externa?',
    'Una larva nacida en ese huésped puede volver a penetrar sus tejidos.','larva'],
   ['Trichinella spiralis|T. spiralis|Triquinella spiralis',
    'Músculo estriado esquelético|Músculo esquelético|Músculo estriado|Musculatura estriada|Musculatura esquelética|Músculo estriado voluntario|Tejido muscular estriado esquelético|Músculo voluntario',
    '¿Qué especie vinculada a carne porcina puede causar mialgias, edema palpebral y eosinofilia?',
    '¿En qué tipo de músculo se forma la célula nodriza?',
    'La larva modifica una fibra de contracción voluntaria.','animal']
  ]),
 grupo('flavivirus','Tres flavivirus de la cursada',
  parcial(9,79)+' · GP Cursada, pp. 212–219 · OMS, Zika y fiebre amarilla',
  ['flavivirus','ortoflavivirus','orthoflavivirus','tres flavivirus','especies de flavivirus'],[
   ['Dengue|Virus del dengue|DENV|Virus dengue',
    'Cuatro|4|Cuatro serotipos|4 serotipos|DENV 1 2 3 y 4|DENV 1 DENV 2 DENV 3 DENV 4',
    '¿Qué virus se asocia a fuga de plasma cerca de la defervescencia?',
    '¿Cuántos serotipos clásicos se agrupan en este ejemplo?',
    'Una segunda infección por otro serotipo puede elevar el riesgo de enfermedad grave.','sangre'],
   ['Fiebre amarilla|Virus de la fiebre amarilla|YFV|Virus amarílico|Virus de fiebre amarilla',
    'Hígado|Hepático|Hepatocitos|El hígado',
    '¿Qué virus presenta ciclos selvático y urbano y puede dar una fase de intoxicación con ictericia?',
    '¿En qué órgano se describen los cuerpos de Councilman en este cuadro?',
    'El mosquito urbano es Aedes aegypti. En la selva americana interviene Haemagogus.','higado'],
   ['Zika|Virus del Zika|Virus de Zika|Virus Zika|ZIKV',
    'Microcefalia|Microcefalia congénita',
    '¿Qué flavivirus asociado a exantema y conjuntivitis también se transmite por vía sexual?',
    '¿Qué alteración del perímetro cefálico caracteriza su síndrome congénito clásico?',
    'El desarrollo cerebral fetal puede verse afectado.','cerebro']
  ]),
 grupo('oculares','Tres virus y sus lesiones oculares',
  parcial(2,17)+' · GP Cursada, pp. 142, 197, 199 y 205 · Atlas, Virus y compromiso ocular',
  ['virus oculares','afectación ocular','compromiso ocular','virus con afección ocular','virus con afectación ocular','virus con compromiso ocular','infecciones virales oculares'],[
   ['Herpes simple 1|Herpes simple tipo 1|HSV 1|HSV1|VHS 1|VHS1|Virus herpes simple 1|Virus del herpes simple tipo 1|HHV 1',
    'Ganglio trigémino|Ganglio del trigémino|Ganglio de Gasser|Ganglio semilunar|Ganglio trigeminal|Trigémino|Ganglios del trigémino',
    '¿Qué herpesvirus de las recurrencias labiales se asocia a úlceras corneales dendríticas? Incluí el tipo.',
    '¿En qué ganglio sensitivo craneal mantiene la latencia típica?',
    'Ese ganglio pertenece al quinto par craneal.','ojo'],
   ['Citomegalovirus|CMV|HCMV|HHV 5|VHH 5|Citomegalovirus humano',
    'Retinitis|Retinitis viral|Retinitis por CMV|Retinitis por citomegalovirus|Retinitis necrotizante|Retinitis citomegálica',
    '¿Qué betaherpesvirus puede producir lesiones blanquecinas con hemorragias en el fondo de ojo?',
    '¿Cómo se denomina la inflamación de la capa fotosensible del ojo?',
    'El cuadro clásico se asocia a inmunosupresión avanzada.','ojo'],
   ['Adenovirus|Adenovirus humano|HAdV|ADV',
    'Queratoconjuntivitis|Queratoconjuntivitis epidémica|Queratoconjuntivitis viral|Queratoconjuntivitis adenoviral|Queratoconjuntivitis por adenovirus',
    '¿Qué virus de ADN sin envoltura se asocia a brotes de fiebre, faringitis y ojo rojo?',
    '¿Cómo se llama la forma epidémica que afecta córnea y conjuntiva?',
    'Buscá un término que reúna los dos tejidos inflamados.','ojo']
  ]),
 grupo('lenti','Dos lentivirus humanos',
  parcial(10,82)+' · GP Cursada, pp. 167–169 · NIH, HIV-2 Infection · ICTV, Retroviridae',
  ['lentivirus','lentivirus humanos','dos lentivirus','lentivirus similares','género lentivirus'],[
   ['VIH-1|VIH1|HIV-1|HIV1|VIH tipo 1|HIV tipo 1',
    'p24|p 24|Proteína p24|Antígeno p24|CA p24',
    '¿Qué lentivirus humano predomina a escala mundial?',
    '¿Qué código identifica a la proteína principal de su cápside?',
    'Este tipo incluye los grupos M, N, O y P.','proteina'],
   ['VIH-2|VIH2|HIV-2|HIV2|VIH tipo 2|HIV tipo 2',
    'África occidental|África del oeste|Oeste de África|África oeste|Región occidental de África|África occidental subsahariana',
    '¿Qué otro lentivirus humano suele mostrar menor viremia y progresión más lenta sin tratamiento?',
    '¿En qué región africana se concentra?',
    'Recordá la zona de Guinea-Bisáu e identificá el otro tipo de VIH.','virus','VIH-2 se concentra en África occidental. Los dos VIH pertenecen al género Lentivirus. El ICTV clasifica HTLV-1 y HTLV-2 en Deltaretrovirus.']
  ]),
 grupo('hanta','Hantavirus · tres nombres de la guía',
  parcial(4,32)+' · GP Cursada, p. 221 · Genotipos en Argentina',
  ['subtipos de hantavirus','genotipos de hantavirus','hantavirus en Argentina','subtipos hantavirus','genotipos hantavirus','hantavirus argentinos'],[
   ['Andes Sur|Sur|Virus Andes Sur|AND Sur',
    'Cordillera|Cordillera de los Andes|Patagonia|Patagonia andina|Región cordillerana|Zona cordillerana|Región sur|Sur andino|Patagonia cordillerana',
    '¿Qué nombre usa la guía para el genotipo del área de Epuyén?',
    '¿En qué zona argentina lo ubica la guía?',
    'El nombre combina una cadena montañosa y un punto cardinal.','animal'],
   ['Orán|Andes Orán|Virus Andes Orán',
    'Noroeste|NOA|Noroeste argentino|Noroeste de Argentina|Región noroeste|Salta|Noroeste de la Argentina',
    '¿Qué genotipo de la terna toma el nombre de una ciudad salteña?',
    '¿A qué región del país corresponde?',
    'La guía lo agrupa con Bermejo y Laguna Negra.','persona'],
   ['Central Plata|Andes Central Plata|Virus Andes Central Plata',
    'Pampa Húmeda|La Pampa Húmeda|Región pampeana|Pampa húmeda argentina|Llanura pampeana|Región centro|Centro del país',
    '¿Qué nombre de la terna acompaña a Lechiguanas y Pergamino en la guía?',
    '¿En qué llanura argentina los sitúa la guía?',
    'El nombre tiene dos palabras. La segunda se refiere a un metal.','pulmon']
  ])
];
