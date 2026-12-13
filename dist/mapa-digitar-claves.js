import {entradas} from './mapa-curso-indice.js';

// Una fila por eje y tres celdas en el orden de los casos del simulador.
// | separa sinónimos. + habilita la palabra también fuera de esa ficha.
// El resto exige contexto (por ejemplo, «IgM», «huevo» o «larva»).
const claves={
 'taenia-solium-adulto':[
  'tenia solium|t solium',
  '+carne porcina|carne de cerdo|carne de porco|teniasis|teníase;+cisticercosis|+cisticercose|oncosfera;criadero|criadouro',
  '+neurocisticercosis|+neurocisticercose|convulsiones|convulsões;proglótides|proglotes;huevos en heces|ovos nas fezes',
  '+escólex armado|+escólex armado con ganchos|adulto;+cisticerco|+cisticercos|vesícula muscular|quiste|cisto;embrión hexacanto|embrião hexacanto|huevo|ovo'
 ],
 hidatidosis:[
  'hidatidosis|hidatidose|equinococosis|equinococose|echinococcus|e granulosus',
  'perro|cão|cachorro|adulto;oveja|ovelha;+quiste hidatídico|+cisto hidático|+hidátide|quiste|quistes|cisto|cistos|oncosfera|humano',
  '+vísceras crudas|+vísceras cruas|+protoescólices|+protoescólex|+protoscolex|+protoscolices;sin acceso|sem acesso;agua contaminada|água contaminada|huevo|ovo',
  'ecografía|ultrassom|ultrassonografia;serología negativa|sorologia negativa;perro infectado|cão infectado'
 ],
 'trichinella-spiralis':[
  'trichinella|triquina|triquinosis|triquinelosis|triquinose|t spiralis',
  '+larva enquistada|+larva encistada|+larvas enquistadas|+larvas encistadas|jabalí|javali|larva|larvas|miocito|miócito;adulto intestinal|mucosa intestinal;larva migrante|linfa',
  '+edema palpebral|chacinados|embutidos|brote familiar|surto familiar;fase digestiva|síntomas iniciales;miocarditis|miocardite',
  'falso negativo|anticuerpos|anticorpos;seroconversión|soroconversão;daño muscular|dano muscular|enzimas elevadas|cpk'
 ],
 'toxoplasma-gondii-taquizoito':[
  'toxoplasma|toxo|toxoplasmosis|toxoplasmose|t gondii',
  '+ooquiste esporulado|+oocisto esporulado|+ooquistes esporulados|+oocistos esporulados|ooquiste|ooquistes|oocisto|oocistos|verduras|felino|gato|felinos|gatos;+bradizoíto|+bradizoítos|+bradizoíta|+bradizoítas|quiste con bradizoítos|cisto com bradizoítos|quiste|quistes|cisto|cistos|carne;+taquizoíto|+taquizoítos|+taquizoíta|+taquizoítas|placenta|paso al feto',
  '+alta avidez|+avidez alta|avidez|semana 9;+baja avidez|+baixa avidez|+avidez baja|+avidez baixa|semana 10;seroconversión|soroconversão|embarazo|gravidez',
  '+neurotoxoplasmosis|+neurotoxoplasmose|encefalitis|encefalite|reactivación|reativação;adenopatías|adenopatias cervicales;+toxoplasmosis congénita|+toxoplasmose congênita|recién nacido|recém nascido'
 ],
 chagas:[
  'chagas|enfermedad de chagas|doença de chagas|tripanosoma cruzi|t cruzi|chagásico',
  '+Strout|parasitemia alta|aguda;dos serologías|duas sorologias|crónica|crônica;micrométodo|recién nacido|recém nascido|congénito|congênito',
  '+amastigota|+amastigote|+amastigotas|+amastigotes|división intracelular;+tripomastigota|+tripomastigote|+tripomastigotas|+tripomastigotes|sangre|sangue;+epimastigota|+epimastigote|+epimastigotas|+epimastigotes|vector|vetor',
  'rascado|coçar|piel lesionada|pele lesionada;piel intacta|pele íntegra;conjuntiva|mucosa ocular'
 ],
 'triatoma-infestans':[
  'triatoma|vinchuca|barbeiro|triatomino|triatomíneo',
  'piel lesionada|rascado|heces|fezes;piel intacta|pele íntegra;hematofagia|sangre infectada',
  'intestino medio|intestino médio|epimastigota|epimastigote|epimastigotas|epimastigotes;tripomastigota|tripomastigote|tripomastigotas|tripomastigotes|sangre ingerida|sangue ingerido;amastigota|amastigote|amastigotas|amastigotes|miocardio',
  'ninfa|sin alas|sem asas;adulto alado|última muda;huevo|ovo|embrión|embrião'
 ],
 'ascaris-lumbricoides-adulto':[
  'ascaris|ascariasis|ascaridíase|a lumbricoides|lombriga',
  'huevo embrionado|ovo embrionado|huevo|huevos|ovo|ovos|verdura con tierra;recién eliminado|recém eliminado;huevo infértil|ovo infértil|sin fecundar',
  'alvéolos|faringe|larvas|larva;vena porta|veia porta|hígado|fígado;deglución|deglutição|adulto',
  '+Löffler|+Loeffler|+Lofler|+Loafer|+Loeffller|+Loffer|tos precoz|pulmones|pulmões;+ovillo de adultos|obstrucción intestinal|obstrução intestinal;obstrucción biliar|obstrução biliar'
 ],
 'trichuris-trichiura-adulto':[
  'trichuris|trichuriasis|tricocefalo|tricuríase|tricuriásis|t trichiura',
  '+tapones bipolares|+tapones polares|+tampões polares|+tampões bipolares|+huevo en barril|+ovo em barril|huevo|huevos|ovo|ovos;asimetría|planoconvexo;cubierta mamelonada|relieve externo',
  'ciego|ceco|colon ascendente|adulto;maduración ambiental|maturação ambiental|huevo embrionado|ovo embrionado;eclosión|eclosão|larva|larvas',
  'disentería|disenteria;carga baja|carga baixa;+prolapso rectal|+prolapso retal|tenesmo|pujo'
 ],
 'ancylostoma-duodenale':[
  'ancylostoma|ancilostoma duodenale|ancilostoma|anquilostoma|a duodenale',
  '+dos pares de dientes|+dois pares de dentes|dientes|dentes|cápsula bucal;huevo de uncinaria|huevo|ovo;placas cortantes',
  'pies descalzos|pés descalços|filariforme|larva|l3|Löffler|Loeffler|Lofler|Loafer|Loffer|migración pulmonar|migração pulmonar;prepatencia prolongada|hipobiosis|hipobiose;ingestión de l3|ingestão de l3|vía oral',
  'anemia ferropénica|anemia ferropriva|anemia|sangrado;lesión mecánica|lesão mecânica;coagulación inhibida|sangrado persistente'
 ],
 'necator-americanus':[
  'necator|n americanus',
  'penetración cutánea|penetração cutânea|filariforme|larva|l3;huevos en heces|ovos nas fezes|huevo|ovo;rabditiforme|rabditoide',
  '+placas cortantes|hematofagia|anemia ferropénica|anemia ferropriva|anemia|adulto;prurito|prurido|piel del pie;alvéolos|löffler|loeffler|Lofler|Loafer|Loffer|migración pulmonar|migração pulmonar',
  'calzado protector|calçado|calzado;lavado de verduras|lavagem de verduras;saneamiento|saneamento'
 ],
 'strongyloides-stercoralis':[
  'strongyloides|estrongiloides|estrongiloidiasis|estrongiloidíase|s stercoralis',
  '+autoinfección interna|+autoinfecção interna|autoinfección|autoinfecção;ciclo indirecto|ciclo indireto|vida libre|vida livre;ciclo directo|ciclo direto',
  'larva rabditiforme|larvas rabditiformes|rabditiforme|rabditoide|l1|heces|fezes;+hembra partenogenética|+fêmea partenogenética|partenogénesis|partenogênese|hembra adulta|fêmea adulta;larva filariforme|larvas filariformes|filariforme|l3|piel expuesta|Löffler|Loeffler|Lofler|Loafer|Loffer|migración pulmonar|migração pulmonar',
  '+hiperinfección|+hiperinfecção|corticoides;diseminación|disseminação;persistencia crónica|persistência crônica'
 ],
 'giardia-intestinalis-trofozoito':[
  'giardia|giardia lamblia|giardia duodenalis|giardiasis|giardíase|g intestinalis',
  'trofozoíto|trofozoítos|trofozoíta|trofozoítas|agua contaminada|desenquistamiento|desencistamento;+disco ventral|+disco adhesivo|+disco adesivo|disco|duodeno|yeyuno|jejuno;quiste|quistes|cisto|cistos|enquistamiento|encistamento',
  'borde en cepillo|borda em escova|ósmosis;+esteatorrea|+esteatorreia|malabsorción|má absorção|heces grasosas;variación antigénica|variação antigênica',
  'heces formadas|fezes formadas;diarrea reciente|diarreia recente|trofozoíto móvil|trofozoíto móvel;eliminación intermitente|eliminação intermitente|seriado'
 ],
 'enterobius-vermicularis':[
  'enterobius|oxiuro|oxiuros|enterobiasis|oxiuriasis|oxiuríase|e vermicularis',
  '+Graham|+cinta adhesiva|+fita adesiva|cinta|fita;+huevo planoconvexo|+ovo planoconvexo|huevo asimétrico|ovo assimétrico|huevo|ovo;huevo en barril|tapones polares|tapones bipolares|tampões polares',
  '+prurito anal nocturno|+prurido anal noturno|prurito|prurido|nocturno|noturno|perianal;ingestión|ingestão|larva;ciego|ceco|hembra adulta|fêmea adulta',
  'autoinoculación|autoinoculação|uñas|unhas;ropa de cama|roupa de cama;+retroinfección|+retroinfecção'
 ],
 'sarcoptes-scabiei':[
  'sarcoptes|escabiosis|escabiose|sarna|ácaro de la sarna',
  '+surco acarino|+sulco acarino|surco|sulco|interdigital;+sarna costrosa|+sarna crostosa|costrosa|crostosa;contacto canino|contato canino',
  'sensibilización|sensibilização|primera infestación;reinfestación|reinfestação;prurito residual|prurido residual',
  'hembra adulta|fêmea adulta|huevos|ovos;larva|seis patas;ninfa|ocho patas|oito patas'
 ],
 'pediculus-humanus':[
  'pediculus|piojo|piolho|piojos|piolhos',
  'piojo vivo|piolho vivo|nuca;liendres abiertas|lêndeas abertas;descamación|descamação',
  '+pediculosis corporal|+pediculose corporal|costuras;+pediculosis de cabeza|+pediculose da cabeça|cabello|cabelo;vello grueso|pelo grosso',
  'ninfa|eclosión|eclosão;liendre|lêndea|huevo|ovo;piojo adulto|piolho adulto|adulto'
 ],
 'pthirus-pubis':[
  'pthirus|phthirus|phthirus pubis|ladilla|piolho pubiano|piojo púbico|pediculosis pubiana|piolho chato',
  'pinzas grandes|pinças grandes|pinzas|pinças;cuerpo alargado|corpo alongado;cuerpo redondeado|corpo arredondado',
  'contacto íntimo|contato íntimo;mascota|animal de estimação;fómites|fômites|ropa de cama',
  'prurito intenso|prurido intenso;hematofagia|ninfa;liendre fija|lêndea fixa|liendre|lêndea'
 ],
 'pulex-irritans':[
  'pulex|pulga|pulgas',
  'patas posteriores|salto|compresión lateral|compressão lateral;uñas prensiles|unhas preênseis;escudo dorsal',
  '+pulga ingerida|+cisticercoide|dipylidium;+pulicosis|+pulicose|pápulas;+pulga de rata|+pulga de rato|xenopsylla',
  'larva|ambiente;adulto|hematofagia;pupa|capullo|casulo'
 ],
 ixodidae:[
  'ixodes|garrapata dura|garrapatas duras|carrapato duro|carrapatos duros',
  'escudo anterior|hembra|fêmea;seis patas|larva;escudo completo|macho',
  'tres hospedadores|três hospedeiros;dos hospedadores|dois hospedeiros;un hospedador|um hospedeiro',
  '+parálisis por garrapata|+paralisia por carrapato|debilidad ascendente;herida de fijación|ferida de fixação;+eritema migratorio|+lyme|borrelia'
 ],
 argasidae:[
  'argas|garrapata blanda|garrapatas blandas|carrapato mole|carrapatos moles',
  '+capítulo ventral|vista dorsal;patas;placa dorsal|capítulo anterior',
  'mudas sucesivas|mudas sucessivas|ninfa;puestas separadas|posturas separadas;larva|seis patas',
  '+ornithodoros|+borrelia hermsii|b hermsii;borrelia recurrentis|b recurrentis;borrelia burgdorferi|b burgdorferi'
 ],
 'dengue-1':[
  'denv|denv 1|denv1|den 1',
  '+NS1|+ns 1|día 2|viremia|rt pcr;día 5|ventanas superpuestas;día 7|igm',
  'fase crítica|defervescencia|defervescência|signos de alarma|sinais de alarme;dolor retroocular|dor retro ocular;fuga de plasma|extravasación|extravasamento|choque',
  '+ADE|+potenciación dependiente de anticuerpos|otro serotipo|outro sorotipo|+dengue tipo 2|+dengue tipo 3|+dengue tipo 4|+denv 2|+denv2|+denv 3|+denv3|+denv 4|+denv4|+den 2|+den 3|+den 4;mismo serotipo|mesmo sorotipo|protección homóloga;+Qdenga|vacuna|vacina'
 ],
 'fiebre-amarilla':[
  'febre amarela|vfa|yfv',
  'fase de intoxicación|fase de intoxicação|ictericia|recaída;viremia inicial|síndrome febril;remisión|remissão',
  '+Haemagogus|+sabethes|selva|silvestre;zona urbana|ciclo urbano;primates|primatas',
  'detección de arn|detecção de rna|pcr;etapa tardía|fase tardia|igm;neutralización|neutralização'
 ],
 zika:[
  'zikv',
  'exantema y conjuntivitis|exantema e conjuntivite|conjuntivitis|conjuntivite;artralgias|chikunguña|chikungunya;ictericia|icterícia',
  'paso por la placenta|passagem pela placenta|desarrollo fetal|microcefalia;transmisión sexual|transmissão sexual;picadura de aedes|picada de aedes',
  'anticuerpos cruzados|anticorpos cruzados|igm;arn detectado|rna detectado;arn indetectable|rna indetectável'
 ],
 'virus-andes':[
  'hantavirus|hanta|andv|andes|oligoryzomys|colilargo',
  '+aerosoles de excretas|+aerossóis de excretas|roedores|roedor|aerosoles|aerossóis;salpicadura ocular|exposición conjuntival;contacto estrecho|contato próximo|convivencia',
  'edema no cardiogénico|edema não cardiogênico|hipoxemia|permeabilidad|permeabilidade;hemoconcentración|hemoconcentração|hematocrito;hipovolemia|hipotensión|hipotensão',
  'persistencia de IgM|persistência de IgM|igm;rt pcr|pcr;dos sueros|dois soros|seroconversión|soroconversão'
 ],
 'aedes-aegypti':[
  'aedes|a aegypti',
  'picadura|picada|saliva;ingestión de sangre|ingestão de sangue;incubación extrínseca|incubação extrínseca',
  'huevo|ovo|pared seca|parede seca;larva|crecimiento acuático|crescimento aquático;pupa|antes del vuelo|antes do voo',
  'cepillar paredes|escovar paredes;agua acumulada|água parada;mosquiteros|mosquiteiros'
 ],
 'influenza-a':[
  'gripe a|h1n1|h3n2|flua',
  'deriva antigénica|deriva antigênica|drift;+salto antigénico|+shift antigénico|+antigenic shift|shift|subtipo nuevo;más consultas|aumento de casos',
  'hemaglutinina|hemagglutinina|ha;+canal M2|m2|desnudamiento;neuraminidasa|neuraminidase|brotación',
  'replicación nuclear|replicação nuclear|núcleo;membrana plasmática;síntesis de np|síntese de np|np'
 ],
 'influenza-b':[
  'gripe b|flub',
  'linajes históricos|linhagens históricas|victoria|yamagata;panel respiratorio|painel respiratório;subtipo de a',
  'deriva antigénica|deriva antigênica|drift|hemaglutinina;reordenamiento|rearranjo|segmentos;salto antigénico|shift',
  'miositis aguda|miosite aguda|miositis|miosite;neumonía|pneumonia;otitis media|otite média'
 ],
 'influenza-c':[
  'gripe c|fluc',
  '+siete segmentos|+sete segmentos|7 segmentos|genoma;dos linajes|duas linhagens;ha y na|ha e na',
  '+HEF|reconocimiento|reconhecimento;esterasa|esterase;fusión|fusão',
  'circulación habitual|circulação habitual|cuadro leve;temporada de gripe|sazonal;pandemia'
 ],
 'virus-sincicial-respiratorio':[
  'vsr|vrs|rsv|sincicial respiratorio|virus sincitial respiratorio|vírus sincicial respiratório',
  'bronquiolitis|bronquiolite|obstrucción bronquiolar|obstrução bronquiolar;mucosa nasal|congestión nasal;alvéolos|oxigenación|oxigenação',
  'sincitio|sincicio|sincício|proteína f|fusión|fusão;proteína g|adhesión|adesão;polimerasa|polimerase|l y p',
  'IgG materna|recién nacido|recém nascido;gestante vacunada|gestante vacinada|vacuna|vacina;protección pasiva|proteção passiva|anticuerpo listo'
 ],
 'parainfluenza-1':[
  'hpiv|parainfluenza',
  'región subglótica|região subglótica|estridor;bronquiolitis|bronquiolite|bronquiolos;rinitis|rinite',
  '+crup infantil|+crup|+crupe|+croup|+hpiv 1|+hpiv1|+hpiv 2|+hpiv2|+parainfluenza tipo 1|+parainfluenza tipo 2;+hpiv 3|+hpiv3|+parainfluenza tipo 3|vía baja;+hpiv 4|+hpiv4|+parainfluenza tipo 4|subtipos a y b',
  'proteína HN|hn|unión a la célula;transcripción citosólica|transcrição citosólica;proteína f|fusión|fusão'
 ],
 'metapneumovirus-humano':[
  'hmpv|metapneumovirus|metaneumovirus|metaneumovirus humano',
  'ocho genes|oito genes|8 genes|sin ns1|sem ns1;una hebra|uma fita;diez genes|dez genes|10 genes|ns1|ns2',
  'ARN negativo|rna negativo|mensajeros;proteína f|fusión|fusão;proteína n',
  'sibilancias|sibilância;panel molecular|painel molecular|pcr;inmunofluorescencia|imunofluorescência'
 ],
 rinovirus:[
  'hrv|rhinovirus',
  'resfrío común|resfriado comum|resfriado;asma|exacerbación asmática;otitis media|otite média',
  'traducción inicial|tradução inicial|arnm;proteína precursora|poliproteína;molde negativo',
  '+ICAM-1|+icam1|grupo mayor|grupo maior;+cdhr3|especie c;receptores de ldl|grupo menor'
 ],
 adenovirus:[
  'hadv',
  '+fiebre faringoconjuntival|+febre faringoconjuntival|pileta|piscina;+cistitis hemorrágica|+cistite hemorrágica;gastroenteritis|gastroenterite',
  'fibra|reconocimiento inicial;+pentona|integrinas;+hexonas|+hexona|icosaedro',
  'transcripción temprana|transcrição precoce;ensamblaje nuclear|montagem nuclear;eliminación prolongada|eliminação prolongada'
 ],
 'sars-cov-2':[
  'covid 19|covid19|covid|sarscov2',
  '+ACE2|+ace 2|spike|proteína s;ensamblaje|montagem|proteína m|proteína e;nucleocápside|nucleocapsídeo|proteína n',
  'edema alveolar|hipoxemia;control viral|controle viral;microcirculación|microcirculação',
  'antígeno negativo;igg frente a s|anti s;rt pcr positiva|rt pcr|pcr'
 ],
 'hepatitis-a':[
  'vha|hav|hepatite a|hepatitea|hepatitisa',
  '+IgM anti-VHA|+igm anti hav|+anti vha igm|igm;inmunidad previa|imunidade prévia|igg;susceptibilidad|suscetibilidade',
  'partícula desnuda|partícula nua|heces|fezes;poliproteína|hepatocito|hepatócito;cuasienvuelto|quase envelopado|sangre|sangue',
  'jardín de infantes|creche|asintomático;curso bifásico|recaída;ictericia|bilirrubina'
 ],
 'hepatitis-b':[
  'vhb|hbv|hepatite b|hepatiteb|hepatitisb|partícula de dane',
  '+anti-HBs|+antihbs|vacuna|vacina;+anti-HBc|+antihbc|infección resuelta|infecção resolvida;panel negativo|painel negativo|susceptibilidad',
  '+IgM anti-HBc|+anti hbc igm|+igm antihbc|aguda;ventana serológica|janela sorológica|ventana|janela;crónica|crônica|6 meses|7 meses',
  'retrotranscripción|retrotranscrição|polimerasa|polimerase;+HBsAg|+ag hbs|+hbs ag|+aghbs|superficie|superfície;+hbcag|+hbeag|+hbc ag|+hbe ag|pre c'
 ],
 'hepatitis-c':[
  'vhc|hcv|hepatite c|hepatitec|hepatitisc',
  'ARN indetectable|rna indetectável;arn detectable|rna detectável|viremia;+anti-VHC|+anti hcv|+antivhc|+antihcv|arn pendiente',
  'vasculitis|vasculite|crioglobulinemia;cirrosis|cirrose;ganglio|gânglio|expansión clonal b',
  '+NS5B|+ns 5b|polimerasa|polimerase;nucleocápside|nucleocapsídeo;E1 y E2|e1 e e2|e1|e2'
 ],
 'vih-1':[
  'vih1|hiv1|hiv 1|vih tipo 1|hiv tipo 1',
  'lactante expuesto|lactente exposto|menor de 18 meses|recién nacido;tamizaje combinado|triagem combinada|cuarta generación|quarta geração;tamizaje reactivo|triagem reagente|confirmatorio',
  '+p24|+p 24|+p17|+gag|cápside|capsídeo;+gp120|+gp 120|+gp41|+gp 41|+gp160|env|fusión|fusão|CCR5|CXCR4;gen pol|gene pol|pol|proteasa|protease|integrasa|integrase',
  'retrotranscripción|retrotranscrição|transcriptasa reversa|transcriptase reversa;provirus|pró vírus|integración|integração;maduración|maturação'
 ],
 'vih-2':[
  'vih2|hiv2|hiv 2|vih tipo 2|hiv tipo 2',
  'ensayo para un solo tipo|ensaio para um tipo;pruebas discordantes|testes discordantes;pruebas concordantes|testes concordantes',
  'descenso lento de CD4|queda lenta de cd4|cd4|evolución lenta;distribución mundial|distribuição mundial;transmisión|transmissão',
  '+p26|+p 26|cápside|gag;+vpx;vpu'
 ],
 'herpes-simple-1':[
  'herpes simples 1|herpes tipo 1|herpes simple tipo 1|herpes simples tipo 1|hsv 1|hsv1|vhs 1|vhs1|hhv 1|hhv1|vhh 1|vhh1',
  '+VP16|+vp 16|genes alfa;genes beta|enzimas;genes gamma|genes gama',
  'latencia neuronal|latência neuronal|latencia;transporte retrógrado|retrógrado;transporte anterógrado|anterógrado',
  '+úlcera dendrítica|+queratitis dendrítica|queratitis|ceratite;+herpes labial;gingivoestomatitis|gengivoestomatite'
 ],
 'herpes-simple-2':[
  'herpes simples 2|herpes tipo 2|herpes simple tipo 2|herpes simples tipo 2|hsv 2|hsv2|vhs 2|vhs2|hhv 2|hhv2|vhh 2|vhh2',
  'eliminación asintomática|eliminação assintomática;recurrencia|recorrência;+latencia sacra|+latência sacral|latencia',
  'úlcera activa|úlcera ativa|pcr;igg de tipo|igg;igm aislada|igm isolada|igm',
  'riesgo neonatal|risco neonatal|primoinfección|primoinfecção;anticuerpos maternos|anticorpos maternos;sin antecedentes|sem antecedentes'
 ],
 'varicela-zoster':[
  'varicela|vzv|vvz|hhv 3|hhv3|vhh 3|vhh3|catapora',
  'varicela generalizada|viremia;+zóster|+culebrilla|+cobreiro|dermatoma|reactivación|reativação;latencia neuronal|latência neuronal|latencia',
  'PCR de la lesión|pcr da lesão|pcr;igg específica|igg;igm',
  '+zóster oftálmico|+herpes zóster oftálmico|rama oftálmica;+neuralgia posherpética|+neuralgia pós herpética;+zóster diseminado|+zóster disseminado'
 ],
 citomegalovirus:[
  'cmv|hhv 5|hhv5|vhh 5|vhh5',
  'PCR en saliva|pcr na saliva|saliva;orina día 12|urina dia 12|orina|urina;día 40|40 días|40 dias',
  'seroconversión de IgG|soroconversão de igg|seroconversión|soroconversão;igg aislada|igg isolada|igg;igm aislada|igm isolada|igm',
  'pcr cuantitativa|pcr quantitativa;colitis|colite;+pp65|+pp 65|antigenemia'
 ],
 'herpesvirus-humano-6':[
  'hhv 6|hhv6|vhh 6|vhh6',
  'roséola infantil|roséola|exantema súbito;convulsión febril|convulsão febril;encefalitis límbica|encefalite límbica',
  '+CD134|+ox40|+hhv 6b|+vhh 6b|+hhv6b|+vhh6b;+cd46|+hhv 6a|+vhh6a|+vhh 6a|+hhv6a;cd4',
  'hallazgo aislado|achado isolado;integración heredada|integração herdada|patrón familiar;lcr|cuadro neurológico'
 ],
 'herpesvirus-humano-7':[
  'hhv 7|hhv7|vhh 7|vhh7',
  'glándula salival|glândula salivar|saliva;CD4|superficie celular;latencia|latência',
  'exantema tras la fiebre|exantema após a febre|roséola;ardor localizado;lesiones en brotes|lesões em surtos',
  'PCR en sangre|pcr no sangue;IgG aislada|igg isolada|igg;pcr en saliva|pcr na saliva'
 ],
 'epstein-barr':[
  'ebv|veb|hhv 4|hhv4|vhh 4|vhh4|epsteinbarr|mononucleosis|mononucleose',
  '+VCA IgM|+igm anti vca|+anti vca igm|+vca|igm;+vca igg|+igg anti vca|+anti vca igg|igg;sin anti vca|sem anti vca',
  'linfocito t cd8|linfócito t cd8|hemograma|cd8;+gp350|+gp 350|+cd21|linfocito b;memoria latente|latencia|latência',
  '+Monotest|+monospot|+anticuerpos heterófilos|+anticorpos heterófilos;antígeno temprano|antígeno precoce|anti ea|ea;+EBNA|+anti ebna|antígeno nuclear'
 ],
 'herpesvirus-humano-8':[
  'hhv 8|hhv8|vhh 8|vhh8|kshv',
  '+Kaposi|+sarcoma de kaposi;+castleman;+linfoma de derrames|cavidad pleural|cavidade pleural',
  'mantenimiento episómico|manutenção episômica|episoma;angiogénesis|angiogênese;vigilancia disminuida|imunodepressão',
  '+LANA 1|biopsia|biópsia|lana;inspección|inspeção;saliva'
 ]
};

// Los nombres y los estadios públicos se indexan una sola vez. No se carga
// ningún módulo de casos ni se guarda el texto introducido en el editor.
const normalizar=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const prefijos=new Map();
const fichas=new Map();
export const pistasEscritura={};
function agregar(frase,tema,eje,caso,tipo){
 const clave=normalizar(frase);
 let rama=prefijos;
 for(const parte of clave.split(' ')){
  if(!rama.has(parte))rama.set(parte,new Map());
  rama=rama.get(parte);
 }
 const registro={tema,eje,caso,clave};
 if(tipo==='nombre')rama.nombre=registro;
 else{
  (rama.porTema??=new Map()).set(tema,registro);
  if(tipo==='global'){
   // Dos mecanismos con la misma palabra no fuerzan una ficha arbitraria.
   if(rama.libre===undefined)rama.libre=registro;
   else if(rama.libre?.tema!==tema)rama.libre=null;
  }
 }
}
for(const [tema,d] of entradas){
 const [nombres,...filas]=claves[tema];
 for(const nombre of [d.titulo,tema,...nombres.split('|')])agregar(nombre,tema,0,0,'nombre');
 pistasEscritura[tema]=filas.map((fila,eje)=>{
  const celdas=fila.split(';');
  celdas.forEach((celda,caso)=>{
   for(const expresion of celda.split('|')){
    const libre=expresion.startsWith('+');
    const palabra=libre?expresion.slice(1):expresion;
    agregar(palabra,tema,eje,caso,libre?'global':'local');
    if(/^(larva|huevo|ovo|pupa|ninfa|liendre|lêndea|quiste|cisto)$/.test(palabra))
     agregar(palabra+'s',tema,eje,caso,'local');
   }
  });
  return (celdas.find(x=>x.startsWith('+'))||celdas[0]).split('|')[0].replace(/^\+/,'');
 });
 for(const id of d.imagenes){
  fichas.set(id,tema);
  const marca=normalizar(id).slice(normalizar(d.titulo).length).trim();
  const variante=prefijosDe(marca)?.porTema?.get(tema);
  const serotipo=/^dengue-[234]$/.test(id);
  const hpiv=/^parainfluenza-([1-4])$/.exec(id);
  const eje=serotipo?2:hpiv?1:variante?.eje??0;
  const caso=hpiv?Math.max(0,Number(hpiv[1])-2):variante?.caso??0;
  agregar(id,tema,eje,caso,'nombre');
 }
}
function prefijosDe(frase){
 let rama=prefijos;
 for(const parte of frase.split(' '))rama=rama?.get(parte);
 return rama;
}
// Cada caso tiene al menos una palabra practicable en su propio mapa.
// La lista se materializa sólo cuando se piden los nueve ejemplos.
export function ejemplosEscritura(tema){
 if(!Object.hasOwn(claves,tema))return [];
 return claves[tema].slice(1).map(fila=>fila.split(';').map(celda=>celda.split('|')[0].replace(/^\+/,'')));
}
// En «quiste de Giardia» la especie completa el contexto de una palabra
// anterior. Sólo miramos la frase inmediatamente contigua al nombre.
function pistaPrevia(palabras,fin,tema){
 if(/^(de|del|da|do|en|em|na|no)$/.test(palabras[fin-1]))fin--;
 for(let i=Math.max(0,fin-5);i<fin;i++){
  const nodo=prefijosDe(palabras.slice(i,fin).join(' '));
  const pista=nodo?.porTema?.get(tema);
  if(pista&&!nodo.nombre)return pista;
 }
}
// Se prioriza la expresión completa más larga («IgM anti-HBc»). Un nombre
// explícito cambia la ficha de referencia para las palabras siguientes.
export function interpretarEscritura(texto,contexto=''){
 if(typeof texto!=='string'||!texto)return {hallazgo:null,temas:[]};
 const final=texto.length>512?texto.slice(-513).replace(/^\S*/,''):texto;
 // En español «ha» suele ser un verbo y en portugués «há» también.
 // En una oración sólo activar hemaglutinina si se escribió la sigla HA.
 const palabras=normalizar(final).split(' ');
 const siglaHA=palabras.length===1||/(?:^|[^a-zA-Z])HA(?:$|[^a-zA-Z])/.test(final);
 let tema=fichas.get(contexto)||contexto;
 let actual=null,candidatos,longitud=-1;
 for(let i=0;i<palabras.length;i++){
  let rama=prefijos,mejor=null,esNombre=false,fin=i;
  for(let j=i;j<palabras.length;j++){
   rama=rama.get(palabras[j]);
   if(!rama)break;
   const pista=rama.nombre||rama.porTema?.get(tema)||rama.libre;
   if(!pista){
    // El mismo índice resuelve la elección manual. Un término más preciso
    // («huevo embrionado») descarta las opciones del genérico («huevo»).
    if(!actual&&rama.porTema&&j-i>=longitud){
     candidatos=rama.porTema;longitud=j-i;
    }
    continue;
   }
   if(!siglaHA&&pista.clave==='ha')continue;
   mejor=pista;esNombre=!!rama.nombre;fin=j;
  }
  if(!mejor)continue;
  tema=mejor.tema;
  if(!actual||actual.tema!==tema||!esNombre){
   // Una forma completa o subtipo explícito prevalece sobre la pista previa.
   const amplia=esNombre&&i>0&&mejor.eje===0&&mejor.caso===0;
   actual=(amplia&&pistaPrevia(palabras,i,tema))||mejor;
  }
  i=fin;
 }
 // Una especie explícita o una pista inequívoca siempre gana, aunque se
 // haya escrito al final de la frase. No exponer las tablas internas.
 const temas=!actual&&candidatos?.size>1?[...candidatos.keys()]:[];
 if(temas.length)return {hallazgo:null,temas,clave:candidatos.get(temas[0]).clave};
 return {hallazgo:actual?{...actual}:null,temas};
}
export function detectarEscritura(texto,contexto=''){
 return interpretarEscritura(texto,contexto).hallazgo;
}
