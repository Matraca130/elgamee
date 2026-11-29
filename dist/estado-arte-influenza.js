// Não apresentar a silhueta genérica entre seleção e decodificação.
export function estadoArteInfluenza(modelo, falhou, variante, treino=false){
 if(!modelo)return falhou?'erro':'carregando';
 return treino&&!modelo.arteSelecionadaDisponivel?.(variante)?'erro':'pronta';
}
