# Issue #24 — Relatórios Corporate Premium

Em 02/12/2026, o titular aprovou visualmente Financeiro e autorizou exclusivamente Relatórios. Base `a2b949f`, branch `ds2/issue-19-baseline`, worktree `.worktrees/ds2-issue19`. Planos, telas de entrada e #25 não iniciados.

## Escopo existente e alterações

Não existe página separada chamada Relatórios no produto. O escopo desta entrega é o bloco de relatório de ponto em Gestão (`Admin.jsx`) e o Histórico contábil (`HistoricoContabil.jsx`). Os relatórios de preços/compras continuam no módulo Compras, sem nova alteração nesta rodada.

- Ponto: painel visual de meta mensal, trabalhado até o momento e banco de horas, usando exatamente as expressões/formatadores originais; ícones e cores semânticas para saldo positivo/negativo. Filtros de pessoa/mês, última ação e detalhamento refinados; botão Exportar PDF destacado como ação principal, sem alterar seu handler ou gate.
- Identificado visualmente o alcance original dos filtros: indicadores são mensais; datas de início/fim filtram somente o detalhamento. Sem mudar dados/períodos, cálculos ou alcance do PDF.
- Detalhamento diário com cartões legíveis, totais, saldos e ações originais; duas colunas desktop e uma mobile. Inputs de data ganham nomes acessíveis.
- Histórico contábil: faixa de contexto/filtro/exportação e dashboard com contagens independentes de pagamentos, folhas e documentos já carregados. Não há soma financeira conjunta que duplicaria folha e pagamento. Valores continuam apresentados nos registros originais.
- Listas/paginação existentes mantidas, cartões e contadores refinados; duas colunas desktop e uma mobile. Consulta de competência/todo histórico e exportação inalteradas.
- Reutilizados tokens, Card, Icon, LoadingState, Feedback e componentes existentes. CSS sob `.relatorios-ponto` ou `.relatorios-contabil`; nenhum override novo fora dos blocos. Sem important ou dependência nova.
- Não havia gráfico ou tabela HTML de dados nesses dois blocos: foram modernizados os indicadores/listas/cartões existentes. Não foram inventados gráficos, controles de tipos ou novas consultas. A escolha entre os dois relatórios na prévia é exclusiva da demonstração.

## Preservação

Teste AST compara contra `a2b949f`: funções internas completas (inclusive exportação contábil), handlers, disabled, efeitos, consultas, expressões de totais/banco/filtros e condições selecionadas de acesso. Sem mudanças de cálculos, parâmetros, filtros, paginação ou operações. App/rotas e ListaHistorico permanecem intactos. Histórico contábil mantém o gate administrativo da rota existente; Gestão mantém seus perfis/gates de consulta/exportação/edição.

Nenhuma alteração em serviços, utilitários, Functions, Rules, cobrança, cotas ou permissões. Nenhuma nova consulta Firestore/chamada de Functions; contagens derivadas das listas carregadas. PDFs/exportações e respectivos cálculos/fontes preservados. Free9 e QA10 preservados, checkout principal `ae9ca8b` com alterações locais anteriores. Sem push, merge, deploy, publicação ou AAB.

## Prévias fictícias antes/depois

- Ponto atual: http://127.0.0.1:5270/docs/design-system/relatorios-preview.html?tipo=ponto
- Ponto antes: http://127.0.0.1:5271/docs/design-system/relatorios-preview.html?tipo=ponto
- Contábil atual: http://127.0.0.1:5270/docs/design-system/relatorios-preview.html?tipo=contabil
- Contábil antes: http://127.0.0.1:5271/docs/design-system/relatorios-preview.html?tipo=contabil

Admin e HistoricoContabil reais. Antes recupera as duas fontes da base em memória com as mesmas fixtures. Reaproveitadas fixtures de Gestão/Financeiro; dois funcionários e três dias fictícios com saldos zero/positivo/negativo, folhas/pagamentos/documento de exemplo. O trabalhado respeita o limite até o momento original, enquanto o saldo usa os registros mensais originais; isso não foi reinterpretado.

O atalho local já existente abre Ponto/configurações dentro de Gestão; role até **Relatório de ponto**. Para ver cartões diários, informe início/fim nas datas do detalhamento — os filtros não foram preenchidos automaticamente nem tiveram o comportamento alterado. No contábil, compare competência e todo histórico. Perfis e vazio/carregando/erro disponíveis no banner. Histórico só é montado como administrador na prévia, reproduzindo o gate do App.

Gravações, edição, exclusão, localização e exportações reais bloqueadas. PDF de ponto apenas mostra aviso; PDF contábil é interceptado e exibe falha controlada, sem gerar arquivo. Ajustes/revisão/mapa e avatares externos substituídos somente na prévia. Outros módulos mostram destino. Não é sessão autenticada nem homologação de permissões remotas.

Reiniciar em dois terminais na worktree:

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/relatorios-preview.config.mjs
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/relatorios-preview.config.mjs --mode before-preview
```

## Verificação

```powershell
& ../../node_modules/node/bin/node.exe --test tests/relatorios-corporate.test.mjs tests/ponto-saldo.test.js tests/jornada.test.js tests/comprovantes.test.js
& ../../node_modules/node/bin/node.exe ../../node_modules/eslint/bin/eslint.js .
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode compras-test --outDir output/issue24-relatorios-build
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --config docs/design-system/relatorios-preview.config.mjs
```

- **17 testes aprovados, zero falhas/ignorados**: contagens independentes/imutabilidade; estado inicial da exportação; gate Gestão; AST; saldos/cargas/vigências/jornadas e comprovantes.
- ESLint e build integrado web aprovados; build isolado da prévia aprovado. Aviso preexistente pushNativo estático/dinâmico mantido; módulo virtual da fixture tem aviso equivalente.
- HTML/entrada JSX HTTP 200 nas duas portas; ReactDOM otimizado explicitamente.
- `git diff --check` e comparação das áreas preservadas aprovados.
- Logs ignorados: `output/issue24-relatorios-{tests,lint,build,preview-build}.log` e `-http.json`.

## Pendências e aceite

Sem screenshot/inspeção visual automatizada nova nesta rodada; limitação anterior de navegador mantida. HTTP/SSR/build não validam aparência, foco, contraste, overflow ou exportação real. Usados tokens existentes/foco explícito; sem medições inventadas.

Titular: comparar 390/1440px e zoom normal, depois 320/768/1100px/zoom200%. Conferir ponto em Gestão, pessoa/mês, indicadores, início/fim do detalhamento, saldos, última ação e ações/visibilidade por perfil. No contábil, competência/todas, contagens/listas e carregar mais quando disponível. Conferir Tab/foco/disabled/scroll; PDFs fictícios devem continuar bloqueados.

Continuam pendentes aceite visual e validação autenticada de dados, banco de horas, PDFs/exportação/download pelo titular. Limitação preexistente do bloco de ponto: falhas da busca de dias são registradas no console e não possuem estado de erro específico do relatório; não foi alterada lógica de falha fora do escopo visual. Pendências anteriores e QA10 mantidas.

#24 permanece aberta/Em andamento. Aguardar aceite visual; não iniciar Planos, telas de entrada ou #25 sem autorização.
