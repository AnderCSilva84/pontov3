# Botões e cards — 16/11/2026

Pedido: refinar os botões e tornar os cards de informações mais tecnológicos. Próxima rodada definida pelo titular: fluxo completo com Firebase e Android. Sem publicação.

## Implementação

Acabamento compartilhado em src/styles/acabamento.css, importado no ponto de entrada main.jsx após os estilos de refino. Base de botões também contempla ações sem a classe btn, com baixa especificidade para respeitar os controles especializados. Variantes compartilhadas recebem acabamento explícito: azul para ação principal, claro para secundária, verde para confirmação e vermelho claro para exclusão.

Gradientes discretos, bordas definidas e sombras em camadas nos cards comuns; cards internos têm sombra reduzida. Totais recebem detalhe superior azul, mantendo cores próprias dos planos e a identidade do login. Navegação e etapas usam cantos arredondados e estado selecionado mais definido.

Área mínima de ação de 44px na base/variantes; foco visível por teclado; desabilitados distintos; hover limitado a dispositivos com ponteiro preciso. Movimento reduzido respeitado e sombras retiradas na impressão. Sem fontes ou recursos externos, filtros pesados, brilho pulsante ou camadas sobre o conteúdo. Seletores especializados podem manter dimensões próprias, como calendários e navegação.

## Por que no CSS compartilhado

Evita refazer a mesma aparência em cada tela e mantém PWA/WebView com o mesmo padrão. Não houve alteração de handlers, dados, permissões, Functions, Rules ou regras de cobrança. A camada define aparência; as telas continuam responsáveis pelas ações.

## Validação e limites

Lint e diff-check aprovados. Vite concluiu build com avisos de empacotamento. Prévia local fictícia output/qa-acabamento.html em iframe de 390px: verificados botões principal/secundário/confirmação/exclusão/desabilitado, botão sem classe, alternância visual das abas, cards de totais e adiantamentos. Conteúdo legível e ações dentro da largura nesta amostra. Não representa navegação completa de todas as telas ou homologação Android. Ajustes finais preservam borda colorida dos planos e login por revisão dos seletores; não reinspecionados visualmente nesta rodada.

Próxima rodada: homologar páginas completas com Firebase e Android, incluindo carregamento, troca de funcionário, rascunho, sucesso/falha real, permissões por plano e telas pequenas/grandes. Manter #16 Em andamento, sem marcar integração ou publicação concluídas. Não foi gerado AAB nem realizado deploy.
