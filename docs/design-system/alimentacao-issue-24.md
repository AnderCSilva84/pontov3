# #24 — Alimentação Corporate Premium

01/12/2026. Base `94928b6`, branch/worktree `ds2/issue-19-baseline` / `.worktrees/ds2-issue19`. Issue24 consultada. Tarefas aprovada visualmente pelo titular; rodada restrita a **Alimentação**. Compras e #25 não iniciadas.

## Alterações no produto compartilhado app/PWA

- Planos com identidade/ícone, periodicidade em Badge, pessoas em bloco próprio e cartões de refeição com horário destacado. Destaque atual/próximo reutiliza a função existente, sem novo cálculo de recorrência ou de avisos.
- Resumo de programações, refeições e pessoas listadas, derivado somente dos planos carregados **na visão atual**. Pessoas são IDs distintos em destinatariosNomes; não equivale a contagem global de integrantes/assinantes. Refeições contam as cadastradas nos planos da visão, não refeições consumidas ou apenas as de hoje.
- CTA de nova programação com Button/ícone; LoadingState, EmptyState e Feedback reutilizados. Avisos neste celular usa Accordion nativo; ativação preserva handler/condições originais.
- Formulário organizado em etapas visuais: identificação/destinatários, período/repetição e refeições/opções. Seleções de destinatários e dias ganham cartões/chips por CSS, com inputs nativos e mesmas condições. Todas as opções/campos obrigatórios permanecem montados e visíveis, sem expansor novo escondendo validação.
- Editor posicionado antes da listagem quando aberto, evitando exigir rolagem por todos os planos para encontrar Nova/Editar. Não muda estado, key, payload ou rotina de salvar/cancelar.
- Duas colunas de refeições/editor em>=1200px; coluna única no mobile. Fotos opcionais em painel próprio, com mecanismos de busca/preview existentes. Nenhuma mudança no componente de foto ou opções/CHO.
- Estilos em alimentacao-corporate.css, restritos a .alimentacao-corporate da página. Sem nova regra global concorrente/important/dependência. Marca, shell, centralização e navegação preservados. Não se trata só da fixture: essas alterações pertencem ao produto, embora permaneçam sem publicação.

FormPlano/ProgramacaoAlimentar têm apresentação alterada; funções de operação, handlers JSX e chamadas operarLembrete comparados por AST com94928b6. Calendário, horários, seleção, limite de refeições/linhas, trava/idempotência, permissões e avisos continuam com lógica original. Serviços/Functions/Rules, utils/alimentacao, FotoRefeicaoCampo e OpcoesRefeicao não modificados. Nenhuma nova consulta Firestore/chamada de Functions acrescentada.

## Prévias antes/depois

**Atual:** http://127.0.0.1:5220/docs/design-system/alimentacao-preview.html

**Anterior (94928b6):** http://127.0.0.1:5221/docs/design-system/alimentacao-preview.html

Servidores ativos em loopback, caches/HMR separados e ReactDOM explicitamente otimizado. Antes lê páginas Alimentacao/ProgramacaoAlimentar da base em memória; CSS original, fotos/opções e demais componentes continuam iguais à base. Mesmas fixtures para comparar perfil, visão, expansão, data/horário e viewport.

A página e programação são reais, com imports de serviços interceptados exclusivamente na configuração documental. Duas programações, cinco refeições e três pessoas sintéticas example IDs; valores CHO vazios, sem recomendação nutricional. Fotos/avatares pessoais não usados. Avatar substituído por stub; demais controles de editor/opções/foto são reais. Escritas, busca de imagem e ativação de notificações lançam erro de operação bloqueada. Não há persistência/sucesso remoto simulado.

Links no banner: Conteúdo/Vazio/Carregando/Erro e perfil Administrador/Funcionário. Atalhos de navegação só informam destino, sem iniciar outros módulos. Estados de sucesso permanecem os do produto; fixture não alega salvar ou ativar notificações.

Reiniciar em dois terminais na worktree, se necessário:

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/alimentacao-preview.config.mjs
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/alimentacao-preview.config.mjs --mode before-preview
```

## Roteiro para aprovação

1. Comparar390px/1440px e zoom100% antes/depois. Conferir resumo2/5/3 no conteúdo fictício, cartões, periodicidade, pessoas, próximo horário e legibilidade das opções.
2. Expandir plano completo e alternar Minhas/Criadas por mim. O resumo descreve a visão carregada e não deve ser interpretado como consumo alimentar ou agenda de hoje.
3. Abrir Editar programação e Nova programação; conferir seleção de integrantes/todos, data inicial/final, repetição/dias da semana e horários. Editor deve aparecer antes da listagem. Não confirmar gravação real.
4. Adicionar/remover refeições/linhas fictícias, alternar CHO por linha/total sem perder valores digitados e conferir os controles de foto. Busca de imagem/gravação/ativação externa bloqueadas por projeto; erro de fixture não diagnostica backend.
5. Como funcionário, conferir ausência de criar/editar/arquivar administrativo. Conferir Vazio/Carregando/Erro pelos links. Testar Tab/Shift+Tab, foco, zoom200% e320/768/1024px antes do aceite.

## Verificações e limites

- **13 testes direcionados aprovados,0 falhas/ignorados:** resumo carregado/vazio, gates admin/funcionário/visitante, formulário real com nomes/seleção/ocupado, AST de funções/handlers/operações, calendário existente e primitives. Renderização SSR sem serviços.
- ESLint existente aprovado. Build web compras-test e build isolado da prévia aprovados. Aviso preexistente pushNativo estático/dinâmico preservado. Sem suíte extensa repetida/dependências instaladas.
- git diff --check aprovado; nenhum diff em serviços/Functions/Rules/cálculos/fotos/opções/BottomNav/tokens. HTTP200 e interop ReactDOM conferidos nos dois servidores, fonte corporate somente na atual.
- Logs locais ignorados: output/issue24-alimentacao-tests.log, -lint.log, -build.log, -preview-build.log e -http.json.
- Sem nova inspeção visual automatizada ou captura nesta rodada; a ferramenta havia bloqueado controle do Chrome na rodada anterior por não confirmar a URL. Disponibilidade HTTP/SSR/build não constitui aprovação visual nem medição de overflow/contraste/foco/WebView. Pendências de homologação anteriores permanecem.

```powershell
& ../../node_modules/node/bin/node.exe --test tests/alimentacao-corporate.test.mjs tests/alimentacao-calendario.test.js tests/ui-primitives.test.mjs
& ../../node_modules/node/bin/node.exe ../../node_modules/eslint/bin/eslint.js .
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode compras-test --outDir output/issue24-alimentacao-build
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --config docs/design-system/alimentacao-preview.config.mjs
```

Atendidos: modernização de apresentação, reuso, preservação estática de contratos/lógica, prévias reais isoladas, testes/lint/build. Pendentes: aprovação visual, capturas comparativas e regressão funcional/runtime adequada (persistência, fotos, notificações, teclado/perfis). #24 permanece aberta/Em andamento. **Aguardar aprovação antes de Compras; não iniciar #25.**

Free9/QA10 preservadas; sem push, merge, deploy, publicação, AAB, alteração de Firebase/Functions/Rules/cobrança/cotas ou novas consultas.
