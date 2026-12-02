# Issue #24 — Lembretes Corporate Premium

Execução exclusiva de Lembretes, autorizada pelo titular após o aceite visual de Compras. Base `f567d6b`, branch `ds2/issue-19-baseline`, worktree `.worktrees/ds2-issue19`. Ponto e #25 não iniciados. Aguardar aceite visual antes de continuar.

## Alterações

- Reaproveitados PageHeader, SegmentedTabs (via Segmented), Button, Card, Badge, EmptyState, LoadingState, Feedback e Icon, além dos tokens #20 e componentes #21.
- Faixa compacta de contexto com ação Novo lembrete destacada; reposicionado o botão administrativo antes situado no fim da página. Mesmo handler e condição de perfil.
- Indicadores de cadastros no filtro, ativos e pausados, derivados exclusivamente da lista já carregada. São contagens de cadastros, não de doses, notificações enviadas ou cuidados concluídos.
- Ação do dia com horário destacado, identidade do cuidado, próximo horário e confirmação preservados. Sem nova interpretação da agenda.
- Filtros de pessoas/pets, cartões de atores, estados, detalhes nativos, cadastro e escala com hierarquia e espaçamento mais compactos. Gestão e conclusões em duas colunas a partir de 1024px; coluna única mobile. Formulário em duas colunas desktop, preservando ordem DOM e rótulos; controles e ações com altura mínima de 44px.
- Aviso aberto por notificação recebe tratamento visual no escopo da página. Sua consulta, destinatário e conclusão permanecem intactos.
- CSS restrito ao ancestral `.lembretes-corporate`; sem `!important`, dependências ou overrides fora do módulo. Navegação, identidade, tokens e centralização preservados.
- `LembretesGerais.jsx` já reutiliza Tarefas, cujo padrão foi aprovado; não foi alterado nem recebeu nova auditoria.

## Preservação

Teste AST contra a base compara formulários e funções internas completas, handlers existentes e chamadas de consultas/operações, agenda, atores, push e PDF. Serviços, Functions, Rules, cálculos, utilitários, BottomNav, ConclusoesCuidados e LembreteNotificacao não foram modificados. Sem novas leituras Firestore ou chamadas de Functions; polling existente preservado. Sem alterações de cobrança, cotas, permissões ou regras de negócio.

Free9 e checkout QA10 preservados. Checkout principal permanece em `ae9ca8b`, com as alterações locais anteriores. Sem push, merge, deploy, publicação ou AAB.

## Prévias antes/depois

- Depois: http://127.0.0.1:5240/docs/design-system/lembretes-preview.html
- Antes: http://127.0.0.1:5241/docs/design-system/lembretes-preview.html
- Aviso recebido: http://127.0.0.1:5240/docs/design-system/lembretes-preview.html?lembreteId=l1&ocorrenciaId=exemplo&destinatario=u1

Tela real `Lembretes` com os componentes reais de notificação, atores e conclusões; serviços locais interceptados apenas pela configuração da prévia. Antes carrega a fonte `f567d6b` em memória, sem modificar o checkout, com a mesma fixture. Edição completa somente na prévia para expor cuidados; configurações de produto permanecem intactas.

Fixture: duas pessoas/pets fictícios, quatro cadastros (três ativos, um pausado), uma ocorrência concluída. Datas relativas ao dia local UTC−3; a ação de 00:00 garante exemplo pendente. Não são dados de produção nem recomendações de saúde. Seletores de administrador/cuidadora/funcionário sem cuidados e links para vazio/carregando/erro. Abrir filtros, responsáveis, formulário Novo lembrete e gerenciamento; esses controles usam o estado React real.

Gravações, conclusões, exclusões, envio push, geração/compartilhamento PDF são bloqueados pela fixture com mensagem explícita. Avatares externos são substituídos. Navegação para outros módulos apenas mostra o destino; a prévia não é uma sessão autenticada nem uma homologação remota de permissões.

Reiniciar em dois terminais na worktree:

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/lembretes-preview.config.mjs
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/lembretes-preview.config.mjs --mode before-preview
```

## Validação

Executados com o Node 22 já instalado, sem novas dependências:

```powershell
& ../../node_modules/node/bin/node.exe --test tests/lembretes-corporate.test.mjs tests/lembretes-sequencia.test.js tests/lembretes-escala.test.js tests/notificacao-lembrete.test.cjs
& ../../node_modules/node/bin/node.exe ../../node_modules/eslint/bin/eslint.js .
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode compras-test --outDir output/issue24-lembretes-build
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --config docs/design-system/lembretes-preview.config.mjs
```

- **9 testes aprovados, zero falhas/ignorados**: indicadores, vazio, gate existente, ações administrativas, AST, agenda diária/pausas/repetição, escala PDF e abertura de ocorrência por notificação.
- ESLint aprovado após corrigir exportação da prévia para Fast Refresh.
- Build integrado web e build isolado da prévia aprovados. Aviso preexistente sobre pushNativo estático/dinâmico mantido; módulo virtual da fixture também gera aviso de importação estática/dinâmica. Não são novas falhas de produto.
- HTML e entrada JSX das duas prévias responderam HTTP 200; ReactDOM otimizado explicitamente para evitar o erro anterior de createRoot.
- `git diff --check` aprovado; diffs das áreas preservadas sem alterações.
- Logs locais ignorados: `output/issue24-lembretes-{tests,lint,build,preview-build}.log` e `-http.json`.

O sandbox inicialmente impediu resolução de diretórios por Vite/esbuild; os testes/builds foram executados com autorização do ambiente. Isso não foi tratado como falha funcional. Não houve nova auditoria geral ou suíte extensa.

## Aceite e pendências

Implementação e validação técnica direcionada concluídas. Sem inspeção visual automatizada/screenshot novo nesta rodada; a limitação anterior de navegador permanece. HTTP, SSR e build não comprovam aparência, ausência de overflow, contraste calculado ou comportamento de foco em runtime. Reutilizados tokens semânticos previamente verificados e foco explícito; não foram inventadas novas medições.

Roteiro para o titular: comparar antes/depois em zoom normal, desktop 1440px e mobile 390px; conferir filtros Todos/Pessoas/Pets, seleção do ator, contadores, ação do dia e próximo horário; abrir gestão, concluídos, formulário e responsáveis; verificar Tab, foco, disabled e estados vazio/carregando/erro. Conferir também 320/768/1024px e zoom 200%, rolagem, teclado virtual e navegação. O teste de envio na prévia deve exibir bloqueio, nunca enviar push.

Permanecem pendentes aceite visual, login/fluxos reais pelo titular, notificações em dispositivo e confirmação por horário, PDFs reais, offline e testes físicos. Pendências anteriores de #19–#23 e homologação comercial QA10 preservadas. #24 aberta/Em andamento até revisão dos módulos restantes. Não iniciar Ponto sem autorização.
