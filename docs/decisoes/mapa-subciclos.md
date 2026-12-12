# Subciclos

Em uma etapa numerada, escolha **Subciclo** no mapa ou **Crear subciclo** no editor. Use nomes livres, um por linha ou separados por →. Ao criar com dois ou mais passos juntos, o último já aponta para o primeiro. Para montar um passo por vez, use **Cerrar subciclo** quando terminar. Também dá para aproveitar subtópicos existentes.

O botão violeta mostra o número de etapas internas. **Volver a la etapa** ou **Esc** retorna um nível. Ao criar um subciclo dentro da etapa 7, o ciclo principal continua com a saída de 7 para 8. **Nueva rama** continua disponível para caminhos alternativos no mesmo nível. A etapa de origem guarda seu próprio `ciclo`, com IDs dos filhos diretos. Abrir e voltar não alteram o mapa. Cada nível conserva seu rascunho.

**Repasar** libera a entrada após revelar a etapa e mantém o progresso anterior. Em **Recorrer y predecir**, a luz para na saída. **Entrar al subciclo** abre o percurso interno e **Siguiente** continua no original. Use **Volver** a qualquer momento ou **Volver al ciclo** ao completar a volta. A ligação com o subciclo fica fora das respostas sobre a próxima etapa. Confira com `node --test tests/mapa-{ciclo-borrador,subciclo-dados,predecir}.test.mjs`.
