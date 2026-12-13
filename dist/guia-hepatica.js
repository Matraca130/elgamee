export const hepaticGuide=(()=>{
 const entry={level:'Fácil',topic:'Primeira pista · o viajante',
  q:'O viajante está debilitado. Dois arquivos mostram sintomas parecidos. O que pode revelar a identidade dele?',
  answers:['Comparar os marcadores específicos do fígado.','Escolher pelo sintoma que os relatos têm em comum.','Contar quantas sentinelas cercam o viajante.'],
  note:'Os sintomas das hepatites virais podem se parecer. Os marcadores específicos ajudam a diferenciar suas causas.'};
 const reveal={level:'Intermediária',topic:'Identidade do viajante',
  q:'O arquivo do fígado mostra HBsAg e IgM anti-HBc reagentes. Qual vírus deixou esses sinais?',
  answers:['Vírus da hepatite B (HBV).','Vírus da hepatite A (HAV).','Vírus da influenza A.'],
  note:'HBsAg é um antígeno do HBV. No caso de início recente, a presença de IgM anti-HBc apoia o diagnóstico de hepatite B aguda.'};
 const profiles={
  acute:{level:'Intermediária',topic:'Sorologia · quadro recente',
   q:'O quadro começou há poucas semanas. HBsAg, anti-HBc total e IgM anti-HBc estão reagentes. Anti-HBs está ausente. Qual é o perfil típico?',
   answers:['Infecção aguda pelo HBV.','Imunidade pela vacinação.','Infecção resolvida pelo HBV.'],
   note:'O HBsAg aparece na infecção atual. A fração IgM do anti-HBc ajuda a reconhecer uma infecção aguda no contexto do caso.'},
  chronic:{level:'Intermediária',topic:'Sorologia · persistência',
   q:'O HBsAg continua reagente após sete meses. Anti-HBc total está reagente, IgM anti-HBc e anti-HBs estão ausentes. Qual é o perfil?',
   answers:['Infecção crônica pelo HBV.','Imunidade pela vacinação.','Infecção aguda de início recente.'],
   note:'A persistência do HBsAg por mais de seis meses sustenta o diagnóstico de infecção crônica.'},
  resolved:{level:'Intermediária',topic:'Sorologia · infecção passada',
   q:'HBsAg está ausente. Anti-HBc total e anti-HBs estão reagentes. Qual é a leitura típica?',
   answers:['Infecção passada pelo HBV, já resolvida.','Imunidade exclusivamente pela vacinação.','Infecção crônica com HBsAg persistente.'],
   note:'Anti-HBc total registra o contato prévio com o HBV. Anti-HBs acompanha a resposta imune após a recuperação.'},
  vaccinated:{level:'Fácil',topic:'Sorologia · proteção vacinal',
   q:'Após o esquema vacinal completo, apenas anti-HBs está reagente. HBsAg e anti-HBc total estão ausentes. Qual é o perfil típico?',
   answers:['Resposta à vacina contra hepatite B.','Infecção aguda pelo HBV.','Infecção crônica pelo HBV.'],
   note:'A vacina apresenta HBsAg e induz anti-HBs. Anti-HBc aparece em resposta ao contato com o vírus.'}
 };
 const genes={
  surface:{level:'Fácil',topic:'Gene S · superfície viral',
   q:'Qual região do genoma do HBV codifica as proteínas de superfície que formam o HBsAg?',
   answers:['Região pré-S/S.','Região pré-C/C.','Gene X.'],
   note:'Pré-S/S codifica as proteínas do envoltório viral. HBsAg é o antígeno de superfície. Anti-HBs é o anticorpo correspondente.'},
  core:{level:'Intermediária',topic:'Região C · capsídeo',
   q:'Que proteína codificada pela região C forma o capsídeo do vírus da hepatite B?',
   answers:['HBcAg.','HBeAg.','HBsAg.'],
   note:'HBcAg forma o capsídeo. Na sorologia de rotina, anti-HBc é o anticorpo que reconhece esse antígeno.'},
  precore:{level:'Intermediária',topic:'Região pré-C · antígeno e',
   q:'Qual antígeno do HBV é secretado e deriva da região pré-C?',
   answers:['HBeAg.','HBcAg.','Proteína X (HBx).'],
   note:'HBeAg é uma proteína secretada. Sua presença costuma acompanhar replicação ativa do HBV. A atividade viral também pode ocorrer com HBeAg negativo.'},
  x:{level:'Difícil',topic:'Gene X · proteína reguladora',
   q:'Que função se associa à proteína HBx, codificada pelo gene X?',
   answers:['Ajudar a regular a expressão dos genes virais.','Formar diretamente o capsídeo.','Atuar como anticorpo de memória.'],
   note:'HBx é uma proteína reguladora. A ruptura da armadura na arena é um efeito de fantasia.'},
  polymerase:{level:'Difícil',topic:'Gene P · polimerase viral',
   q:'Qual proteína do HBV participa da produção de DNA viral a partir de um intermediário de RNA?',
   answers:['A polimerase viral, codificada pela região P.','O antígeno de superfície HBsAg.','A proteína do capsídeo HBcAg.'],
   note:'A polimerase do HBV tem atividade de transcriptase reversa. Ela usa um intermediário de RNA para produzir DNA viral.'}
 };
 const morphology={level:'Intermediária',topic:'Genoma · morfologia do HBV',
  q:'Como é o genoma que a partícula do vírus da hepatite B carrega?',
  answers:['DNA circular parcialmente de dupla fita.','RNA de fita simples em oito segmentos.','DNA linear completamente de fita dupla.'],
  note:'O HBV é envelopado. Sua partícula contém DNA circular relaxado, com uma das fitas incompleta.'};
 const vaccination={level:'Fácil',topic:'Vacinação · memória imune',
  q:'Que antígeno a vacina contra hepatite B apresenta à defesa do organismo?',
  answers:['HBsAg, o antígeno de superfície.','HBcAg, a proteína do capsídeo.','HBeAg, o antígeno e secretado.'],
  note:'A vacina induz anticorpos anti-HBs e memória imune. Após o esquema completo, a maioria das pessoas imunocompetentes mantém a proteção sem reforço anual de rotina.'};
 const hepatitisA={level:'Intermediária',topic:'Hepatite A · diagnóstico diferencial',
  q:'Em um caso com sintomas recentes compatíveis com hepatite A, qual marcador sorológico apoia a identificação de infecção aguda pelo HAV?',
  answers:['IgM anti-HAV.','IgG anti-HAV isolado.','IgM anti-HBc.'],
  note:'IgM anti-HAV ajuda a identificar hepatite A aguda em um caso compatível. IgG anti-HAV corresponde à resposta imune por infecção anterior ou vacinação. IgM anti-HBc pertence à sorologia do HBV.'};
 const epidemiology={level:'Intermediária',topic:'Hepatites A e B · transmissão',
  q:'Qual comparação entre as vias de transmissão da hepatite A e da hepatite B está correta?',
  answers:['HAV costuma se transmitir pela via fecal-oral. HBV pode ser transmitido por sangue, contato sexual ou da mãe ao bebê no parto.','HAV é transmitido principalmente por sangue. HBV é transmitido sobretudo por água e alimentos contaminados.','HAV e HBV têm como principal via de transmissão as gotículas respiratórias.'],
  note:'As duas infecções podem atingir o fígado. As vias de transmissão e as medidas de prevenção dependem de qual vírus está envolvido.'};
 const sources={
  serology:'https://www.cdc.gov/hepatitis-b/hcp/diagnosis-testing/',
  chronic:'https://www.cdc.gov/hepatitis/php/surveillance-guidance/hepatitis-b.html',
  secretedAntigen:'https://www.cdc.gov/surv-manual/php/table-of-contents/chapter-22-laboratory-support.html',
  genomicRegions:'https://doi.org/10.3390/v16040609',
  xProtein:'https://doi.org/10.3390/v16091361',
  vaccination:'https://www.who.int/es/news-room/fact-sheets/detail/hepatitis-b',
  hepatitisA:'https://www.cdc.gov/hepatitis-a/hcp/diagnosis-testing/',
  epidemiology:'https://www.who.int/news-room/fact-sheets/detail/hepatitis-a'
 };
 return {entry,reveal,profiles,genes,morphology,vaccination,hepatitisA,epidemiology,sources};
})();
