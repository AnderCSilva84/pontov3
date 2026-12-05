# Projects durante espera da Play — 17/11/2026

**Atualização posterior do titular:** #14 cancelada, encerrada como não planejada. Criador usará assinatura normal. Referências à concessão abaixo foram superadas pelo [roteiro50](50-cancelamento-acesso-criador.md); não implementar esse benefício nem tratá-lo como dependência da candidata.

Quadro consultado ao vivo: #7/#9/#12/#16 Em andamento; #1/#6/#11/#13/#15 Em validação; #14 A fazer. Melhorias futuras permanecem Backlog. Auditoria de planejamento, sem novos testes, implementação, publicação ou alteração de permissões.

## Bloqueio externo delimitado

Titular informou que aguarda ação da Play para verificar a conta bancária. Forma de recebimento já adicionada; não solicitar novamente esse cadastro. Verificação não recebeu aceite. #12 continua Em andamento, com espera externa registrada; não significa que todo o projeto esteja bloqueado. Este registro não afirma que a verificação bancária seja requisito técnico para cada teste fictício: ativação e compra pela loja ainda exigem revisão própria.

## Ordem que pode avançar agora

| Ordem | Frente | Trabalho independente da confirmação bancária | Limite |
| --- | --- | --- | --- |
| 1 | #9, fluxo QA Play | Implementar autorização para iniciar compra de teste, sessão, duplicidade, eventos/retomada e encaminhamento ao servidor; testar gates e isolamento localmente | Não ativar planos/gates nem confirmar compra; não chamar AAB atual pronto para compras |
| — | #14 cancelada | Criador contratará pelo fluxo normal | Retirada da fila e das dependências de lançamento; sem implementação |
| 3 | #9/#16, V6 | Preparar e executar ponto físico Free/pago, GPS/raio, autoria, sequência, cotas e falhas no grupo fictício autorizado | Exige Android disponível e local autorizado; não depende de cobrar assinatura real |
| 4 | #16, V3 | Revisar disparo de negócio FCM e validar integração no ambiente de teste | Cliente FCM já passou; não refazer apenas emissor QA nem disparar a usuários reais |
| 5 | #9, Mercado Pago | Implementar contratos de checkout/webhook, verificação/idempotência e testes com respostas simuladas; preparar homologação externa | Segredos e integração real de teste em etapa própria; não cobrar nem usar a espera da Play como bloqueio desse código |
| 6 | #7, V10 | Revisar delta Functions/Rules posterior ao lote26, manifesto de entrega e acesso/documentos da candidata | Binário final/regressão integrada depois de reunir mudanças; sem deploy ou promoção agora |

Essa ordem prioriza a lacuna já demonstrada no roteiro48, depois um recurso solicitado para o mesmo lançamento. Não inicia DS2.0, modernização futura, novas importações ou merge da #27 por consequência desta auditoria.

## Validações que devem ser preservadas

V1, V4 e V5 aprovados localmente; V2 teve percursos Android/Chrome aprovados; V3 teve cliente FCM aprovado. Restam integração/cliente final conforme matriz39. #6/#11/#13/#15 não devem ser encerradas somente porque o código ou teste parcial passou. Rascunhos, datas, cargos e isolamento de escalas não precisam de nova rodada isolada sem mudança relevante.

#7 não é apenas publicar: ainda reúne V6, V7, V8 e V10, integração de negócio V3 e regressão final PDF/PWA. V9 cancelada. Primeiro fazer código independente da loja, depois revisão/homologação integrada, evitando gerar um AAB para cada tarefa.

## Resultado desta rodada

- [x] Ler quadro e issues #7/#9/#12/#14/#15/#16.
- [x] Cruzar com matriz e revisão do código do roteiro48.
- [x] Registrar espera externa da #12 e corrigir resumo vigente da #7.
- [x] Registrar sequência na #9 e preservar critérios ainda não concluídos.
- [ ] Executar a primeira implementação, fluxo QA #9, em rodada própria.
