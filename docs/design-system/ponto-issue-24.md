# Issue #24 — Ponto Corporate Premium

Em 02/12/2026, o titular aprovou visualmente Lembretes e autorizou exclusivamente Ponto. Base `1b848b0`, branch `ds2/issue-19-baseline`, worktree `.worktrees/ds2-issue19`. Financeiro e #25 não iniciados. Aguardar aceite visual antes de avançar.

## Implementação

- Reutilizados tokens semânticos #20, Card, Badge, Icon e ConnectionStatus, além dos componentes reais de Ponto. Sem dependências novas.
- Relógio, data e estado da jornada em cartão principal; botão de registro maior, com ícone, conservando classe funcional, condição disabled e handler. Captura offline continua secundária com suas condições originais.
- `PontoTimeline` apresenta Entrada, Intervalo, Retorno e Saída. Hora já presente no dia é registrada em verde; próxima etapa vem exclusivamente de `getProximaAcao` e recebe `aria-current="step"`. Durante consulta/erro não anuncia próxima ação. Etapas sem horário são “Sem registro”; não inventa obrigatoriedade de intervalo em sábado ou jornada sem intervalo.
- `PontoSincronia` reaproveita a fila e a conexão existentes. Conta os estados EM_ABERTO usando a constante original; não executa sincronização. Zero pendências locais não é declarado como prova de sincronização remota. Capturas pendentes continuam explicitamente sem confirmação da jornada.
- `PontoOperacoes` recebe apenas atributo visual `data-estado`: confirmado verde; pendente/incerta/enviando/recebida âmbar; rejeitada/conflito vermelho. Mensagens, paginação, revisão e ações intactas.
- Cartões de carga/progresso, banco de horas, histórico/escala, tentativas e acompanhamento administrativo recebem espaçamento compacto, bordas e cores semânticas. Desktop: hero à esquerda e resumo à direita; mobile: uma coluna, timeline compacta.
- CSS exclusivo sob `.ponto-corporate`, sem `!important` novo ou alterações de tokens/globais. Reutilizado o azul de ação existente, sem disputar seus overrides globais.

## Preservação

Comparação AST contra `1b848b0` confirma igualdade dos handlers, useEffects, funções internas, chamadas de dados/registro e cálculos selecionados em Ponto, PontoOperacoes e PontoAcompanhamento. As classes de contexto, o conteúdo visual e os novos componentes são as únicas alterações de apresentação.

Serviços, hooks usePontoOperacoes/useResumoPonto, validação de sequência, escalas, cálculos, fila IndexedDB, sincronizador, idempotência, localização, QR, comprovantes, PDFs, Rules e Functions não foram alterados. Sem novas consultas Firestore, chamadas de Functions ou mudanças em cobrança/cotas/permissões. Sem alteração de logins, formulários ou regras de negócio.

Free9 e QA10 preservados. Checkout principal permanece `ae9ca8b`, com alterações locais anteriores. Sem push, merge, deploy, publicação ou AAB.

## Prévias locais

- Depois: http://127.0.0.1:5250/docs/design-system/ponto-preview.html
- Antes: http://127.0.0.1:5251/docs/design-system/ponto-preview.html
- Pendência/offline: http://127.0.0.1:5250/docs/design-system/ponto-preview.html?estado=offline

Tela real de Ponto, relógio real e serviços de consulta/estado da jornada reaproveitados com adaptadores locais. `getProximaAcao` e `useResumoPonto` são os originais. Antes recupera os três arquivos modificados da base `1b848b0` em memória, sem mudar o checkout. Mesma fixture nos dois servidores.

Datas relativas ao dia operacional atual; horários/escala de exemplo. Estados Início, Expediente, Intervalo, Retorno, Encerrado, Offline/pendente, Carregando e Erro no banner. A lógica real pode saltar intervalo em sábado, conforme já faz no produto. Os totais da tela são calculados pelo código existente a partir da fixture e relógio, não são medições reais.

Fila é substituída somente na prévia: cenário de entrada confirmada fictícia e captura pendente; reconciliação e limpeza são noops. Offline é simulado por navigator.onLine no documento, sem testar rede/armazenamento reais. Perfil funcionário/admin/consulta/sem login no banner. Acompanhamento e escala são reais; terminal do titular e alimentação são placeholders explícitos. Avatar externo omitido.

Login, gravações, geolocalização, envio de registros e Functions bloqueados pela fixture. QR e comprovantes/PDF reais não são executados nem homologados nesta prévia; outros módulos somente exibem o destino. A edição completa é definida apenas na configuração de demonstração e não altera a edição pública/QA.

Reiniciar em dois terminais na worktree:

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/ponto-preview.config.mjs
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/ponto-preview.config.mjs --mode before-preview
```

## Verificação

```powershell
& ../../node_modules/node/bin/node.exe --test tests/ponto-corporate.test.mjs tests/ponto.test.js tests/ponto-fila.test.js tests/ponto-saldo.test.js tests/ponto-shell.test.cjs
& ../../node_modules/node/bin/node.exe ../../node_modules/eslint/bin/eslint.js .
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode compras-test --outDir output/issue24-ponto-build
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --config docs/design-system/ponto-preview.config.mjs
```

- Resultado final: **25 cenários aprovados**. Na primeira execução, 21 testes existentes passaram e o arquivo de apresentação falhou por fechamento JSX ausente. Corrigido o fechamento, foram repetidos apenas os 4 cenários de apresentação, todos aprovados. Nenhum teste ignorado. Logs preservam a falha inicial e o resultado corrigido, sem alegar uma execução única sem falhas.
- Cobertura direcionada: sequência/horários/cálculos, IndexedDB, isolamento de contexto, imutabilidade da operação, idempotência/reconciliação/pausas, falhas de escrita, saldo e shell offline; timeline/estados, gates/perfis e AST de preservação.
- ESLint e build web integrado aprovados; build isolado da prévia aprovado. Aviso preexistente de pushNativo estático/dinâmico mantido.
- `git diff --check` e verificação das áreas preservadas aprovados.
- HTML, entrada JSX e módulo Ponto antes/depois responderam HTTP 200; ReactDOM otimizado explicitamente, preservando a correção anterior do erro createRoot.
- Logs ignorados: `output/issue24-ponto-tests.log`, `-corporate-tests.log`, `-lint.log`, `-build.log`, `-preview-build.log` e `-http.json`.

## Pendências e roteiro de aceite

Sem screenshot novo ou inspeção visual automatizada bem-sucedida nesta rodada; preservada limitação de navegador anterior. Build/SSR/HTTP não equivalem a homologação visual. Foco usa token existente e estados incluem texto/ícones; não foram feitas novas medições runtime de contraste, zoom, overflow ou foco.

Titular: comparar antes/depois em 390px e 1440px, zoom normal. Conferir relógio/data/botão, etapas e próxima ação em cada cenário; testar Tab, foco, disabled, 320/768/1024px e zoom 200%. Abrir escala/histórico, tentativas, Minhas capturas e decisões e perfil administrativo; verificar rolagem e teclado virtual. Em Offline/pendente, a captura não pode aparecer como confirmação de jornada.

Continuam pendentes testes autenticados/físicos de sequência, QR, geolocalização, offline real, sincronização, idempotência em rede, comprovantes/PDF e regras/perfis remotos pelo titular. Código dessas áreas preservado e testes unitários não substituem homologação física. Pendências anteriores de #19–#23 e QA10 mantidas.

Implementação técnica concluída; aceite visual de Ponto pendente. #24 permanece aberta/Em andamento. Não iniciar Financeiro nem #25 sem autorização.
