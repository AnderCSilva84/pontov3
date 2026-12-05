# Auditoria geral do Projects — 16/11/2026

Revisados24cartões do [Projects3](https://github.com/users/AnderCSilva84/projects/3/views/1) e17issues do repositório, incluindo encerradas e a #4 fora do quadro. Fontes: corpos/checklists e comentários pertinentes, histórico Git até5f18042, roteiros de rollout26 e de interface/homologação28–31. Auditoria documental; não repetiu testes, deploys ou consultas ao Firebase remoto.

## Correções aplicadas

| Frente | Resultado |
| --- | --- |
| #1 QR Android | Resumo identifica evolução para leitor Android e pendência física na Play. Investigação marcada não equivale ao aceite do leitor; PWA/iPhone continua na #5. Mantida Em validação. |
| #4/#17 | #4 vazia encerrada como duplicata; #17 conserva o pedido e critérios no Backlog. Sem implementação ou parecer legal inferidos. |
| #6 42h | Em andamento → Em validação. Implementação pronta; backend compatível já no rollout26. Publicação PWA/candidata permanece aberta. |
| #7 lançamento | A fazer → Em andamento. Marcados envio interno7 e validações anteriores das #2/#3; criada caixa separada para candidata final posterior aos refinos. Produção pública e cobrança continuam pendentes. |
| #9 assinaturas | Estado atual aponta42Functions/regras publicados; etapas antigas de permissões e ponto Free marcadas implementadas. Cotas em todas as vias/homologação/migração/cobrança seguem sem aceite integral. Regime Free remoto só na fixture documentada; não generalizar para todos os grupos. |
| #11 AAB | Atualização/sessão/abertura básica marcadas; operações e preservação integral separadas. Código7 já enviado; não aguardar novamente botão Atualizar. Mantida Em validação. |
| #12 Play Console | IDs confirmados, produtos rascunho e infraestrutura RTDN marcada. Testadores, recebimento/verificações, ativação controlada e compra/API/ACK reais continuam pendentes. |
| #13/#16 visual | Implementações e retorno inicial marcados na #13, execução atual centralizada na #16. #13 Em validação e #16 Em andamento; acessibilidade integral e edição publicada pendentes. |
| #15 ACK/RTDN | Tópico/publicador/configuração/transporte/deploy e produtor atômico de teste marcados; compra/ACK real e fluxo completo separados. Mantida Em validação. |
| #16 Android | Login e troca de escalas confirmados. Novo retorno do titular: ficha salvou e persistiu após reabrir, caixa marcada. Erro/rascunho/encaminhamento e demais cenários continuam abertos. |

Nove issues receberam resumo atual no topo; registros intermediários preservados como histórico. #9/#16 também receberam o novo retorno físico. Não fechar tarefas de homologação porque somente a implementação está pronta.

Quatro rascunhos atualizados: aprovação de acesso à Produção esclarecida como diferente de app público; aceite histórico de importação/baixa registrado; envio da branch e revisão/merge passam a abranger todos os commits acumulados, não só quatro antigos. Nenhum push/PR/merge executado. #14 continua A fazer, pois concessão do criador não foi implementada; #5/#17 e ideia de importação em lote continuam Backlog. #2/#3/#8 e demais entregas já concluídas foram preservadas.

## Conferência após gravação

Quadro relido:9Concluídos,5Em validação,4Em andamento,2A fazer e4Backlog (24cartões). #4 relida como CLOSED. Textos dos rascunhos conferidos. Evidências locais da leitura antes/depois em output/projects-auditoria-16*.json e output/issues-auditoria-16*.json, ignoradas pelo Git.

## Sequência operacional atual

1. Continuar homologação #16 no Android/Firebase local: erro de gravação, rascunho, encaminhamento à jornada, PDF e telas restantes. Salvamento/persistência já confirmado.
2. Completar ponto físico #9 com local autorizado e edição adequada, produtos/testadores e cobrança Play; implementar/homologar Mercado Pago e concessão #14 conforme escopo aprovado.
3. Preparar candidata completa e publicação #7. PWA da #6 e refinos #13/#16 ainda não publicados. Push/revisão da branch têm cartões próprios.

Sem publicação, ativação comercial ou alterações de código nesta auditoria. O resumo se baseia nas evidências registradas e não certifica estado remoto novo fora do GitHub.
