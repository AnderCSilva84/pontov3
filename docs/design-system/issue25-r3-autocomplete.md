# #25 — Fixture de ProdutoAutocomplete

02-12-2026. A lógica produtiva de ProdutoAutocomplete.jsx está idêntica a 92c4280. Fixture isolada, sem SDK Firebase, autenticação ou serviços remotos; somente componente real e auxiliares puros. Nenhuma dependência adicionada.

URL: http://127.0.0.1:5290/docs/design-system/autocomplete-preview.html

Se necessário reiniciar, na worktree DS2: `../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/autocomplete-preview.config.mjs`.

1. Usar zoom 100%, aba visível, registrar navegador, hardware, largura e configuração de DevTools/throttling. Selecionar 100 produtos e zerar amostras após montagem.
2. Digitar manualmente “Produto 000”, apagar, buscar “Alternativo 42”; setas, Enter e Escape; filtrar categoria. Repetir três vezes, sem automação de login.
3. Mostrar amostras e baixar JSON. Repetir com 1.000 e 5.000 produtos. Separar montagem/troca de volume de digitação; pausar entre interações para não sobrepor callbacks de frames.
4. No DevTools Performance, gravar o mesmo roteiro e inspecionar tarefas longas, input e paint. Comparar execuções equivalentes. Não extrapolar fixture para produção ou propor refatoração apenas pelo SSR.

Profiler registra phase, actualDuration, baseDuration e commitTime; não mede todo o tempo do navegador. Captura de input até segundo requestAnimationFrame inclui espera de frames e é aproximação, não INP nem confirmação da pintura. O próprio profiler/modo desenvolvimento introduz custo; o build de produção não fornece a mesma instrumentação React. Resumo é atualizado somente por botão para reduzir interferência do painel; exportação contém dados técnicos, sem texto digitado ou credenciais.

Observado: build isolado aprovado, lint aprovado, HTML e JSX transformado HTTP 200. Não foi realizada digitação real pelo agente nem medida latência/rerenders em navegador real nesta rodada. Nenhum número sintético apresentado como resultado de uso real. Resultados reais e eventual decisão de otimização ficam pendentes ao roteiro acima.
