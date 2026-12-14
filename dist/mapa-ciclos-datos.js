// El tipo describe el ciclo habitual, no la cantidad de formas del parásito.
// Las formas facultativas se indican en la ficha y no se evalúan como exclusivas.
const intestinal='GP Cursada · PDF 226–246';
const tisular='GP Cursada · PDF 247–266';
const zoonosis='GP Cursada · PDF 267–288';
const cdc=tema=>'https://www.cdc.gov/dpdx/'+tema+'/';
const f=(id,tipo,descripcion,fuente,url,{extra=false,nota='',practicar=true,acepta=[]}={})=>
 ({id,tipo,descripcion,fuente,url,extra,nota,practicar,acepta});

export const gruposCiclos=[
 {id:'monoxeno',titulo:'Monoxenos',definicion:'El ciclo directo no necesita un hospedador intermediario obligatorio. Puede incluir una fase en el ambiente.'},
 {id:'heteroxeno',titulo:'Heteroxenos',definicion:'El ciclo habitual necesita más de un hospedador; cada uno alberga etapas diferentes.'},
 {id:'autoheteroxeno',titulo:'Autoheteroxenos',definicion:'Un mismo hospedador alberga adultos y larvas; para perpetuar el ciclo de Trichinella otro animal ingiere la carne con larvas.',
  nota:'Algunas fuentes también describen autoheteroxenia facultativa para Taenia solium y Toxoplasma gondii. Aquí figuran en heteroxenos por su ciclo habitual.',
  url:'https://bc.uns.edu.ar/pdfs/616_96_P212a2_Costamagna.pdf'},
 {id:'libre',titulo:'Vida libre y oportunistas',definicion:'Son amebas capaces de vivir en el ambiente; el ser humano puede infectarse accidentalmente y no es un hospedador obligatorio.'}
];

export const parasitosCiclos=[
 f('giardia-intestinalis-trofozoito','monoxeno','Quiste ingerido → trofozoítos en intestino → quistes en heces.',intestinal,cdc('giardiasis')),
 f('ascaris-lumbricoides-adulto','monoxeno','Huevos embrionan en suelo; la larva migra por pulmón y el adulto vive en intestino.',intestinal,cdc('ascariasis')),
 f('trichuris-trichiura-adulto','monoxeno','El huevo madura en suelo; el adulto se establece en ciego y colon.',intestinal,cdc('trichuriasis')),
 f('ancylostoma-duodenale','monoxeno','La larva infectante penetra principalmente por piel; el adulto se fija en el intestino.',intestinal,cdc('hookworm')),
 f('necator-americanus','monoxeno','La larva ingresa por piel y el adulto intestinal se alimenta de sangre.',intestinal,cdc('hookworm')),
 f('strongyloides-stercoralis','monoxeno','No requiere otro hospedador; tiene ciclo directo, generación de vida libre y autoinfección.',intestinal,cdc('strongyloidiasis'),{nota:'La autoinfección no convierte su ciclo en autoheteroxeno.'}),
 f('enterobius-vermicularis','monoxeno','La persona ingiere huevos; la hembra deposita huevos en los pliegues perianales.',intestinal,cdc('enterobiasis')),
 f('toxocara-canis-larva','monoxeno','El perro es hospedador definitivo; pueden intervenir hospedadores paraténicos, pero no son obligatorios.', 'CDC DPDx · Toxocariasis',cdc('toxocariasis'),{extra:true,nota:'El humano es un hospedador accidental, no completa el ciclo habitual.'}),
 f('trichomonas-vaginalis','monoxeno','Se transmite como trofozoíto entre personas; no presenta quiste.', 'CDC DPDx · Trichomoniasis',cdc('trichomoniasis'),{extra:true}),
 f('balantidium-coli','monoxeno','La infección ocurre por ingestión de quistes; los cerdos pueden actuar como reservorio.', 'CDC DPDx · Balantidiasis',cdc('balantidiasis'),{extra:true}),
 f('entamoeba-histolytica','monoxeno','La persona ingiere quistes y el trofozoíto coloniza el intestino grueso.', 'CDC DPDx · Amebiasis',cdc('amebiasis'),{extra:true}),
 f('entamoeba-coli','monoxeno','Ameba intestinal comensal; se transmite por ingestión de quistes.', 'CDC DPDx · Amebas intestinales no patógenas',cdc('intestinalamebae'),{extra:true}),
 f('entamoeba-gingivalis','monoxeno','Ameba oral transmitida por contacto con trofozoítos; no tiene quiste conocido.', 'CDC DPDx · Entamoeba gingivalis',cdc('entamoebagingivalis'),{extra:true}),
 f('entamoeba-hartmanni','monoxeno','Ameba intestinal no patógena; el quiste participa en la transmisión fecal-oral.', 'CDC DPDx · Amebas intestinales no patógenas',cdc('intestinalamebae'),{extra:true}),
 f('endolimax-nana','monoxeno','Ameba intestinal comensal; no necesita hospedador intermediario.', 'CDC DPDx · Amebas intestinales no patógenas',cdc('intestinalamebae'),{extra:true}),
 f('iodamoeba-butschlii','monoxeno','Ameba intestinal comensal; el quiste se transmite por vía fecal-oral.', 'CDC DPDx · Amebas intestinales no patógenas',cdc('intestinalamebae'),{extra:true}),
 f('cryptosporidium','monoxeno','El ooquiste ingerido inicia el ciclo en un hospedador; puede haber autoinfección.', 'CDC DPDx · Cryptosporidiosis',cdc('cryptosporidiosis'),{extra:true}),
 f('cystoisospora-belli','monoxeno','Los ooquistes se eliminan sin esporular y maduran en el ambiente.', 'CDC DPDx · Cystoisosporiasis',cdc('cystoisosporiasis'),{extra:true}),
 f('cyclospora-cayetanensis','monoxeno','El ooquiste debe esporular en el ambiente antes de ser infectante.', 'CDC DPDx · Cyclosporiasis',cdc('cyclosporiasis'),{extra:true}),
 f('hymenolepis-nana','monoxeno','Puede completar el ciclo directo en una persona y producir autoinfección.', 'CDC DPDx · Hymenolepiasis',cdc('hymenolepiasis'),{extra:true,acepta:['heteroxeno'],nota:'También puede utilizar un artrópodo intermediario: la vía indirecta es facultativa.'}),

 f('taenia-solium-adulto','heteroxeno','Humano: adulto intestinal. Cerdo: cisticerco en tejidos; el humano también puede albergar cisticercos accidentalmente.',tisular,cdc('taeniasis'),{acepta:['autoheteroxeno'],nota:'La autoinfección puede reunir adulto y cisticercos en una persona. Algunas clasificaciones describen esta situación como autoheteroxenia facultativa.'}),
 f('echinococcus-granulosus-adulto','heteroxeno','Cánido: adulto intestinal. Ovino u otro herbívoro: quiste hidatídico; humano: intermediario accidental.',tisular,cdc('echinococcosis')),
 f('toxoplasma-gondii-taquizoito','heteroxeno','Felinos: hospedadores definitivos. Aves y mamíferos, incluido el humano: intermediarios.',zoonosis,cdc('toxoplasmosis'),{acepta:['autoheteroxeno'],nota:'El ciclo habitual es heteroxeno; algunas fuentes también describen autoheteroxenia facultativa en felinos.'}),
 f('trypanosoma-cruzi-tripomastigota','heteroxeno','Alterna entre un mamífero y un insecto triatomino; el vector participa en su desarrollo.',zoonosis,cdc('trypanosomiasisAmerican')),
 f('taenia-saginata','heteroxeno','Humano: adulto intestinal. Bovino: cisticerco en el músculo.', 'CDC DPDx · Taeniasis',cdc('taeniasis'),{extra:true}),
 f('dioctophyme-renale','heteroxeno','Un oligoqueto acuático es intermediario; peces o anfibios pueden ser paraténicos.', 'CDC DPDx · Dioctophymiasis',cdc('dioctophymiasis'),{extra:true}),
 f('filaria','heteroxeno','Las filarias de interés humano necesitan un artrópodo vector y un hospedador vertebrado.', 'CDC DPDx · Filariasis linfática',cdc('lymphaticfilariasis'),{extra:true}),
 f('diphyllobothrium-latum','heteroxeno','El ciclo incluye un crustáceo y un pez antes del hospedador definitivo.', 'CDC DPDx · Diphyllobothriasis',cdc('diphyllobothriasis'),{extra:true}),
 f('dipylidium-caninum','heteroxeno','Una pulga actúa como intermediario; el definitivo se infecta al ingerirla.', 'CDC DPDx · Dipylidiasis',cdc('dipylidium'),{extra:true}),
 f('schistosoma','heteroxeno','Un caracol acuático es intermediario; el adulto vive en vasos del hospedador definitivo.', 'CDC DPDx · Schistosomiasis',cdc('schistosomiasis'),{extra:true}),
 f('fasciola-hepatica','heteroxeno','Un caracol es intermediario; el hospedador definitivo ingiere metacercarias.', 'CDC DPDx · Fascioliasis',cdc('fascioliasis'),{extra:true}),
 f('sarcocystis','heteroxeno','Alterna entre un hospedador definitivo y uno intermediario; el papel del humano depende de la especie.', 'CDC DPDx · Sarcocystosis',cdc('sarcocystosis'),{extra:true}),
 f('plasmodium-falciparum','heteroxeno','Alterna entre humano y mosquito Anopheles; la fase sexual ocurre en el mosquito.', 'CDC DPDx · Malaria',cdc('malaria'),{extra:true}),
 f('plasmodium','heteroxeno','Alterna entre humano y mosquito Anopheles.', 'CDC DPDx · Malaria',cdc('malaria'),{extra:true,practicar:false}),
 f('babesia','heteroxeno','Alterna entre una garrapata vectora y un hospedador vertebrado.', 'CDC DPDx · Babesiosis',cdc('babesiosis'),{extra:true}),
 f('leishmania','heteroxeno','Alterna entre mamíferos y flebótomos vectores.', 'CDC DPDx · Leishmaniasis',cdc('leishmaniasis'),{extra:true}),

 f('trichinella-spiralis','autoheteroxeno','Adultos intestinales y larvas musculares en un mismo hospedador; otro animal ingiere la carne para continuar el ciclo.',tisular,cdc('trichinellosis')),

 f('naegleria','libre','Ameba de vida libre; la infección humana es accidental.', 'CDC DPDx · Amebas de vida libre',cdc('freeLivingAmebic'),{extra:true,practicar:false}),
 f('acanthamoeba','libre','Ameba de vida libre; el humano no es necesario para su ciclo ambiental.', 'CDC DPDx · Amebas de vida libre',cdc('freeLivingAmebic'),{extra:true,practicar:false}),
 f('balamuthia','libre','Ameba de vida libre con infección humana accidental.', 'CDC DPDx · Amebas de vida libre',cdc('freeLivingAmebic'),{extra:true,practicar:false}),
 f('sappinia','libre','Ameba de vida libre; la infección humana es excepcional.', 'CDC DPDx · Amebas de vida libre',cdc('freeLivingAmebic'),{extra:true,practicar:false})
];

export const cicloDeFicha=id=>parasitosCiclos.find(p=>p.id===id);
export const parasitosPorCiclo=tipo=>parasitosCiclos.filter(p=>p.tipo===tipo);
