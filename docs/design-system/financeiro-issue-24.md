# Issue #24 — Financeiro Corporate Premium

Em 02/12/2026, o titular aprovou visualmente Ponto e autorizou exclusivamente Financeiro. Base `115b94b`, branch `ds2/issue-19-baseline`, worktree `.worktrees/ds2-issue19`. Relatórios e #25 não iniciados. Aguardar aprovação visual antes de avançar.

## Implementação

- Reutilizados tokens #20, componentes #21 e PageHeader, Card, Badge, Icon, FinancialSummary, Steps, EmptyState, LoadingState e Feedback existentes.
- Resumo da folha priorizado antes dos blocos auxiliares: indicadores de proventos, descontos e líquido usam diretamente `totais` e a função de moeda existente. Nenhuma nova soma, arredondamento ou interpretação financeira. Valores indisponíveis aparecem como traço durante carregamento, falha, seleção vazia ou erro de cálculo; folha fechada utiliza o cálculo preservado pelo contrato original.
- Estados financeiros explícitos: preparação em âmbar, paga em verde, fechada neutra e erro em vermelho. Rótulos e transições existentes preservados.
- Histórico com valores destacados, ícones, situação e ações; comprovantes organizados nas mesmas pastas por mês, com cartões e ações refinados.
- Seleção de pessoa/competência, navegação interna, formulários de avulsos, proventos/descontos e revisão recebem hierarquia compacta. Navegação interna expõe aria-pressed e mantém os handlers de confirmação de alterações não salvas.
- Duas colunas desktop em histórico, comprovantes e blocos de proventos/descontos; formulários em duas colunas quando há espaço. Uma coluna mobile. Indicadores em três colunas desktop e cartões compactos empilhados no mobile.
- CSS somente sob `.financeiro-corporate`, sem novo important, dependência ou alteração global. Cadastramento, períodos, campos, valores e contratos preservados.

## Preservação

Teste AST contra `115b94b` compara funções internas completas, handlers, disabled, useEffects, useMemos, chamadas de consultas/operações e expressões dos cálculos/filtros existentes. Serviços, cálculos de folha/pagamentos especiais/adiantamentos, agrupamento de comprovantes, PDFs e regras não foram alterados. A reordenação do resumo é apenas visual.

Sem novas consultas Firestore ou chamadas de Functions. Sem mudanças de pagamento/descontos, permissões, cobrança ou cotas. Free9 e QA10 preservados; checkout principal permanece em `ae9ca8b` com alterações locais anteriores. Sem push, merge, deploy, publicação ou AAB.

## Prévias locais

- Depois: http://127.0.0.1:5260/docs/design-system/financeiro-preview.html
- Antes: http://127.0.0.1:5261/docs/design-system/financeiro-preview.html
- Folha fechada: http://127.0.0.1:5260/docs/design-system/financeiro-preview.html?estado=fechada
- Folha paga: http://127.0.0.1:5260/docs/design-system/financeiro-preview.html?estado=paga

Tela real Financeiro e componentes de cadastro/empregador/adiantamentos/pagamentos especiais, usando funções de cálculo originais. Antes carrega a fonte `115b94b` em memória com a mesma fixture, sem mudar o checkout. Duas pessoas fictícias; folhas em preparação/fechada/paga; transporte antecipado, adiantamento parcelado e comprovantes de exemplo. Competências de outubro a dezembro/2026; sem dados de produção ou documentos pessoais reais.

O banner permite perfil administrador/funcionário/consulta e estados preparação, fechada, paga, nova, vazio, carregando e erro. Filtros, etapas e formulários usam estado React real. Os valores da fixture são calculados pelas funções existentes e não são medições ou pagamentos reais. Casos de ausência de funcionário mantêm o comportamento preexistente da tela; não foram corrigidos fluxos fora do escopo.

Gravações, pagamentos, exclusões, cadastro e PDFs são interceptados/bloqueados apenas pela configuração da prévia. Abrir recibo mostra erro do fluxo bloqueado; não gera documento real. Documento externo da fixture possui link vazio e não é aberto/compartilhado. Avatares externos omitidos. Outros módulos apenas mostram o destino. Links externos existentes, como eSocial, não fazem parte desta homologação.

Reiniciar em dois terminais na worktree:

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/financeiro-preview.config.mjs
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/financeiro-preview.config.mjs --mode before-preview
```

## Validação

```powershell
& ../../node_modules/node/bin/node.exe --test tests/financeiro-corporate.test.mjs tests/folha-calculos.test.js tests/adiantamentos.test.js tests/comprovantes.test.js
& ../../node_modules/node/bin/node.exe ../../node_modules/eslint/bin/eslint.js .
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode compras-test --outDir output/issue24-financeiro-build
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --config docs/design-system/financeiro-preview.config.mjs
```

- **18 testes aprovados, zero falhas/ignorados**: indicadores passam exatamente os valores recebidos ao formatador e não mutam o cálculo; valores indisponíveis não são formatados; acesso por perfil; AST; folha/INSS/descontos/VT/pagamentos especiais; parcelas e comprovantes.
- ESLint, build integrado web e build isolado aprovados. Aviso preexistente de pushNativo estático/dinâmico mantido; fixture compartilhada possui aviso equivalente, sem falha de compilação.
- HTML, entrada JSX e módulo Financeiro HTTP 200 nas duas portas; ReactDOM otimizado explicitamente para preservar a correção anterior de createRoot.
- `git diff --check` aprovado; áreas de serviços/utilitários/Functions/Rules e componentes de cálculo/PDF preservadas contra a base.
- Logs ignorados em `output/issue24-financeiro-{tests,lint,build,preview-build}.log` e `-http.json`.

## Aceite e limites

Implementação e validação técnica direcionada concluídas. Sem screenshot/inspeção visual automatizada bem-sucedida nesta rodada; limitação anterior de navegador mantida. HTTP/SSR/build não homologam aparência, foco, contraste, zoom ou ausência de overflow em runtime. Usados tokens semânticos e foco explícito, sem inventar medições novas.

Titular: comparar antes/depois em 390px e 1440px, zoom normal; conferir competência/pessoa, indicadores, estados preparação/fechada/paga, histórico, edição/revisão e preservação dos valores. Inspecionar Avulsos, parcelamento, pastas de comprovantes e formulários; Tab/foco/disabled, scroll, 320/768/1100px e zoom 200%. Operações de gravação da prévia devem continuar bloqueadas.

Pendentes aceite visual, validação funcional autenticada pelo titular e comprovantes/PDF reais. Não executar pagamentos reais para validar apenas aparência. Pendências anteriores de #19–#23 e homologação QA10 permanecem registradas. #24 aberta/Em andamento. Não iniciar Relatórios nem #25 sem autorização.
