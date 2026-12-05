# Matriz vigente de fechamento — 17/11/2026

Auditoria documental do Projects e roteiros27–38, código até f3a91ac e checklists atuais das #1/#6/#7/#9/#11/#12/#13/#14/#15/#16. Não executa nova homologação nem certifica estado remoto. Substitui listas intermediárias para decidir a próxima ação; mantém evidências anteriores válidas no ambiente/versão em que foram obtidas.

## O que já passou e não precisa ser repetido agora

Android debug/Firebase local: login, escalas distintas por funcionário, datas com ano digitável, ficha salva/persistida, troca/cancelamento/descarte de rascunho, proteção de navegação/Voltar, encaminhamento para o funcionário correto, criação/atribuição de cargo, indisponibilidade real das Functions com recuperação e retomada curta com processo mantido. Roteiros31 e33–37. PDF: três modelos sem identidade fixa,25testes JS e1renderização instrumentada de fixture curta aprovados; modal/seletor observados (roteiro38). Isso não certifica leitor externo ou FCM.

Edição Play: envio interno7 e relato de atualização/sessão/abertura básica aprovados. Backend: lote42Functions/Rules publicado no roteiro26; catálogo de cargos posterior ainda local. RTDN: infraestrutura e teste do painel já comprovados. Não recriar produtos/tópicos/identidades nem repetir deploy antigo para cumprir caixas históricas.

## Checklist único restante

| ID | Falta de fato | Natureza e dono | Evidência de conclusão |
| --- | --- | --- | --- |
| V1 | Concluído localmente — identificação do empregador | #16/#9, roteiro40: cadastro por grupo, cópia transacional nos quatro caminhos de pagamento e identidade histórica nos três PDFs | 20 testes aprovados, formulário Android salvo com confirmação e leitura independente no emulador; implantação conjunta permanece V10 |
| V2 | Percursos locais PDF aprovados; regressão da candidata pendente | QA #16, roteiros40–42: salvar/cancelar, arquivos conferidos, abertura direta no Drive e retorno ao modal/lista; prévia/download/fechamento Chrome desktop | Provedor PDF dedicado e teste instrumentado aprovados. Restam PWA instalada/mobile e regressão integrada; alerta do leitor Chrome limita aceite de acessibilidade |
| V3 | FCM real: cliente dedicado aprovado; integração final pendente | QA #16, roteiro43: primeiro/segundo plano, visual, toque/retorno a Alimentação e rejeição de UID/grupo divergentes aprovados; corrigido shell React no ambiente híbrido | Emissor QA restrito usou FCM real com dados locais. Não certifica disparo de negócio/Scheduler, processo encerrado ou candidata final; guarda de envio emulado permanece ativa |
| V4 | Concluído localmente — cadastro → jornada → escala → locais | QA #16, roteiro44: mesma funcionária, gravação/encaminhamento, vigência atual/futura e rejeições, cancelamento/exclusão futura nativos preservando histórico, local fictício persistido e isolamento entre fichas | Android debug/Firebase local,10 testes aprovados. Sem mudança de produto; GPS/ponto físico permanece V6 e regressão Play/PWA na candidata permanece V10 |
| V5 | Concluído localmente — interface integrada Android/Chrome | QA #16/#13, roteiros45–46: amostra de telas em larguras pequenas/grandes, fonte raiz ampliada, teclado/foco reais, foto/iniciais/feedback, histórico e terminal Free; Chrome desktop e360px conferidos | Corrigidas keys irmãs duplicadas em App.jsx; lint/build e regressão web direta aprovados. Não certifica acessibilidade global, PWA instalada/offline ou candidata final; entrega/regressão permanece V10 |
| V6 | Ponto físico Free e pago | QA #9, #16 acompanha | Local/GPS autorizado, sequência completa, autoria/horários no backend; funcionário separado, fora do raio/sem GPS/repetição/conexão; seleção e cotaFree2. Paid no celular do funcionário. Roteiro27; local remoto ainda não comprovado no último inventário |
| V7 | QR e regressão da edição Play | QA #1/#11/#7 | Ler cupom, cancelar/retomar, importar e preservar dados/sessão na candidata. PWA/iPhone da #5 continua backlog, sem virar nova implementação nesta rodada |
| V8 | Cobrança ponta a ponta | Implementação/configuração/QA #12 → #9/#15 | Perfil/testadores/produtos controlados; compra de teste→validação→direito/cota→ACK/RTDN; pendência/renovação/cancelamento/expiração/restauração/duplicatas/troca de conta/grupo. Mercado Pago ainda exige integração; migração/cotas em todas as vias ainda sem aceite integral |
| V9 | Cancelado pelo titular em17/11 | #14 encerrada como não planejada | Criador assinará pelo fluxo normal. Sem concessão administrativa ou exceção de cotas/cobrança; removido das dependências de lançamento |
| V10 | Candidata e entrega | Integração/publicação #7, #6/#11/#13 | Revisar diff novo Functions/Rules (inclui cargos), web/Android coerentes, versão nova após conferir maior código Play, regressão integrada, loja/privacidade/acesso de revisão; publicação e disponibilidade em suas etapas próprias |

As linhas não são dez testes únicos nem dez tarefas prontas para execução: V1/V8 têm implementação; V9 foi cancelado. V3/V6/V8 exigem ambiente/contas/local. Não contar caixas abertas antigas como número de defeitos. Morte do processo/suspensão prolongada não foi homologada; não converter isso automaticamente em requisito de guardar rascunhos pessoais em disco. Testar sessão/dados salvos na regressão; eventual recuperação de rascunho após encerramento exige definição própria.

**V8 — estado atualizado pelos roteiros47–49:** titular confirmou conta Android igual à publicadora/licenciada e adicionou forma de recebimento; aguarda ação da Play para verificação bancária. Três bases mensais Brasil reconfirmadas em rascunho a14,90/29,90/49,90. #12 segue Em andamento com espera externa. Cliente ainda não inicia compra QA: flag nativa e podeComprar permanecem false. Próximo trabalho independente da loja: fluxo QA #9; #14 cancelada pelo titular; sequência completa em [roteiro49](49-prioridades-espera-play.md). Não refazer cadastro bancário nem inferir aceite de compra/ACK/RTDN. Sem ativação/publicação/cobrança.

## Ordem para encerrar o escopo atual

**V8/V10 — SDK remoto57 em18/11:** titular fictício autenticado, disponibilidade e primeira reserva QA aprovadas; repetição negada. Cinco gates limitados à fixture durante teste, depois configuração original ausente restaurada. Inventário igual,0direito/compra/entrega; reserva15min preservada. Não é compra ou candidata Android homologada. Próximo: maior código, assinatura/config QA e candidata positiva; [roteiro57](57-sdk-remoto-autenticado.md). Sem novo deploy/publicação/cobrança.

**V8/V10 — implantação56 em18/11:** lote2 implantado após autorização do titular: nova entrada criada+consulta atualizada, ACTIVE/Node24,401 anônimo.61 demais Functions, gates, Rules e inventários preservados; sem ativação/grupo/cobrança. Nova callable não está mais404. Próximo: grupo explícito, habilitação reversível e SDK remoto autenticado; candidata/compra seguem pendentes. [Roteiro56](56-deploy-seletivo-play-qa.md).

**V8/V10 — revisão remota55 em18/11:**5 gates desligados,0grupos permitidos, Rules ainda iguais à base publicada. Fixture Free tem excesso1 funcionário; demoPlay antigo em transição. Ambos sem direito/compras/entregas/jornadas abertas; nenhum escolhido/alterado para compra. Lote seletivo2 Functions atualizado no manifesto55, sem Rules/RTDN. Próximo: implantação/smoke bloqueado e depois escolha de grupo/SDK remoto/candidata. Sem nova suíte, escrita ou publicação; [roteiro55](55-grupo-gates-regras-remotos.md).

**V8/V10 — configuração54 em18/11:** variante Play QA e assets isolados implementados; padrãofalse das três variantes e recusas de opt-in/assinatura conferidos no Gradle.9 testes direcionados, geral408/68 ignorados/0falhas. Sem build QA positivo/configuração aprovada ou geração de artefato. Próximo: revisão remota do grupo/gates/regras e lote seletivo, SDK remoto e candidata; detalhes no [roteiro54](54-configuracao-candidata-qa.md). Hashes do manifesto53 anteriores a esta mudança não autorizam execução.

**V8/V10 — revisão53 em18/11:** lote QA2 endpoints; integrado4+Rules. Metadados remotos confirmam3 existentesACTIVE e nova callable404, sem verificar gates/regras efetivos. Código7 consumido, assinatura ausente no processo, assets release antigos e flag nativa=false sem variante QA separada. Próxima implementação: isolar configuração de candidata QA, sem habilitar nada; depois revisão/implantação seletiva e testes remotos/candidata. Manifesto e limites no [roteiro53](53-revisao-implantacao-candidata-play.md). Sem nova suíte ou publicação nesta revisão.

**V8 — Android/SDK local em18/11 (roteiro52):** painel QA e consulta sem compra aprovados no debug físico; SDK real diagnóstico na WebView exercitou callable/Auth locais, inclusive reserva e negações. Mensagem de build bloqueado corrigida;19 testes/lint/build/Gradle aprovados. Não certifica botão de início (oculto), pacote Play ou endpoint publicado. Próximo: revisão de implantação/candidata/grupo antes de habilitar. Zero direito/recibo QA; conta/config restauradas, sem publicação/cobrança.

**Avanço V8 em18/11 (roteiro51):** início de compra QA implementado localmente, com autorização/reserva servidor e fila de eventos/consulta/retomada.19 testes cliente e19 de emuladores aprovados; geral403/68 ignorados/0falhas, lint/build aprovados. Não ativado nem publicado. Substitui a indicação anterior de início ausente; QA físico/SDK da candidata e compra/API/ACK/RTDN reais continuam abertos. #14/V9 cancelada.

1. #16: V1 e V2, depois V3, V4/V5. Preparar FCM em paralelo à disponibilidade do ambiente, sem produção. Reutilizar os testes já aprovados; só repetir após mudança relevante ou na candidata integrada.
2. #12: pré-requisitos de loja; #9/#15: V6 e V8. Acompanhar V7 na mesma candidata, evitando uma instalação por caso. #14/V9 cancelada pelo titular; criador usará assinatura normal.
3. #7/V10: consolidar candidata única e concluir homologação/entrega. #6 e #13 têm fechamento vinculado à publicação/aceite final; não tratá-las como código novo inteiro.

Melhorias SaaS/DS2.0 #18–25, #5/#17 e importações futuras permanecem backlog, conforme prioridade do titular de fechar validações antes de ampliar o escopo. Não iniciar essas frentes nesta auditoria. Mercado Pago permanece no lançamento; concessão do criador retirada por decisão explícita em17/11.

## Projects e critérios

Quadro consultado em16/11:32cartões,9concluídos,5em validação,4em andamento,2a fazer,12backlog; estado deve ser relido antes de alterar status. #16 mantém Em andamento com painel vigente e histórico preservado; caixas históricas compostas abertas viram notas de rastreabilidade para não duplicar as pendências. #13/#11/#15 continuam Em validação. #9/#12/#7 mantêm Em andamento; #14 A fazer. Nenhuma issue encerrada somente por documentação.

Ao terminar cada execução, registrar ID Vn, ambiente/versão, ação, resultado, evidência, limitação e issue; marcar concluído apenas o cenário inteiro, ou dividir explicitamente o parcial. Não repetir números de suítes históricas como testes executados nesta auditoria. Sem deploy, instalação, cobrança, ativação, alteração de dados remotos ou código de produto nesta rodada.

## Avanço V8/V10 — 18/11/2026, roteiro58

Candidata Play QA8 assinada gerada e verificada localmente após conferir maior código7 na lista completa da Play. Cinco testes QA, validador, Gradle/lint vital, bundletool, jarsigner e609payloads com assinatura conferidos. Assets/stamp extraídos do AAB; pacote final, sem emuladores/debug. Gates remotos continuam5false/0grupos; reserva57 expirada. Ainda sem envio/instalação ou compra, portanto V8 e V10 permanecem pendentes. Próximo: revisão/envio interno e sessão controlada para compra fictícia/API/direito/ACK/RTDN. Roteiro58 e JSON sanitizado registram hash/limites.

## Avanço V8/V10 — 18/11/2026, roteiro59

QA8 publicada somente no teste interno, Disponível para testadores internos confirmado no Console. Sem erros bloqueantes/perda de compatibilidade,2avisos de diagnóstico. Código8 consumido; hash58 preservado. Atualização física8 e compra fictícia/ciclo completo ainda pendentes. Perfil ainda solicita verificação bancária. Nenhuma ativação/gate/compra ou produção. Não marcar V8/V10 concluídos por causa do envio.

## V6 — resultado físico Free parcial,18/11/2026 (roteiro60)

Duas sequências completas feitas pelo titular no Android:8registros/2dias independentes/0jornadas abertas, autoria do titular/local/GPS coerentes. Checkbox, encerramento, terceiro fora da seleção, seleção2/2 e recusa de novo cadastro aprovados; backend confirmou3cadastros originais preservados no cenário com excedente legado. Terminal fica em Ponto. Restam rejeições GPS/raio/conexão, repetição pelo mesmo operacaoId e ponto pago. Não reabrir/apagar marcações nem fingir GPS/relógio para nova jornada. V6 permanece parcial; #9/#16 Em andamento.

## Governança vigente — auditoria61 em18/11/2026

Projects inteiro revisado após rodada60:32cartões,19issues/3rascunhos atualizados,8DS2.0 movidas para Backlog. Checklists vigentes consolidados em11issues, históricos preservados sem caixas ativas. #7/#9/#12/#16 Em andamento; #12 aguarda depósitoPlay. #1/#6/#11/#13/#15 Em validação. Nenhuma nova conclusão; V6/V8/V10 permanecem parciais. Roteiro61/JSON sanitizado registram conferência posterior; não executar checklist histórico como pendência nova. Sem nova homologação/deploy/cobrança/push.

## Mudança de escopo vigente — roteiro62,20/11/2026

Titular aprovou primeiro lançamentoFree com refino existente e planos pagos posteriores. Free passa a login próprio do funcionário, módulos autorizados pelo admin, cota2; Escritório e QR continuam bloqueados. Implementação local62/testes aprovados, sem rollout/novoAndroid. V6 terminal60 preservado como história da versão anterior; novo ponto individualFree requer QA agrupado. V8 cobrança adiada, não bloqueia lançamentoFree; V10 ainda exige provisionamento/migração/rollout integrado/regressão/publicação. Novas entradas no terminal do titular descontinuadas no código, mantendo fechamento/recibos legados. Não reaproveitar AAB8 para testar mudança nova.


## Entrega63 ? 20/11/2026

Backend/regras coordenados publicados e verificados:37Functions/28recusas sem login/26preservadas; Rules remotas com hash id?ntico. Provisionamento autom?ticoFree de grupos novos testado; existentes sem migra??o em massa. Candidata9 assinada com billingfalse publicada na faixa interna e confirmada como dispon?vel para testadores internos. Instala??o/aceite f?sico pendentes. Aceite f?sico do novo login/permiss?es/ponto continua aberto; n?o reabrir testes antigos sem delta. Evid?ncias e ?nico roteiro:63-entrega-free-coordenada.md.
