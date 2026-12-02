# Issue #24 — Etapa final: Planos e entradas

02/12/2026: Relatórios aprovado visualmente pelo titular; autorizados exclusivamente Planos e entradas. Base `fe254d3`, branch `ds2/issue-19-baseline`, worktree `.worktrees/ds2-issue19`. #25 não iniciada; #24 permanece aberta até aceite visual e validações adequadas.

## Alterações

- Planos: introdução com contexto, cartões Free/Prata/Ouro/Diamante refinados, preços/capacidades/cotas legíveis, plano atual destacado e cores de marca/semânticas existentes.
- Comparação exibe também benefícios não incluídos: retirada somente a filtragem visual de recursos falsos. O componente já possuía marca/texto “Não incluído”; booleanos, catálogo e direitos não mudaram.
- Mantido aviso de contratação em breve. Não foi criada ação de compra pública nem habilitado checkout. Ações QA existentes continuam condicionadas aos mesmos flags e serviços, com tratamento visual no escopo Planos.
- Entradas reais sem sessão em Ponto e Gestão, login legado, cadastro do grupo e recuperação recebem cartões/campos/botões/estados/foco consistentes e responsivos. Erro do login legado passa a ter role=alert.
- Preservados SenhaInput, rótulos, nomes, tipos, autocomplete, limites, required, disabled, handlers, textos de retorno e rotas. Sem extrair/refatorar lógica.
- CSS sob `.planos-corporate` e `.entrada-corporate`, sem novo important. Reutilizados tokens e LoadingState; componentes e marca existentes preservados.

## Preservação

AST contra a base compara funções internas completas, handlers, efeitos/useMemos, validadores/campos, condições disabled, formato de preço, recursos e chamadas comerciais/autenticação. Serviços, utilitários, catálogo `assinaturas-planos.json`, produto/ofertas Play, HomologacaoPlay, SenhaInput, App/rotas, Functions e Rules não mudaram. Sem novas consultas Firestore/chamadas de Functions ou alterações de preços, cotas, cobrança e elegibilidade.

Free9/QA10 preservados; checkout principal `ae9ca8b`, com alterações locais anteriores. Sem push, merge, deploy, publicação ou AAB.

## Prévias locais

Depois: http://127.0.0.1:5280/docs/design-system/entrada-preview.html

Antes: http://127.0.0.1:5281/docs/design-system/entrada-preview.html

Parâmetros `tela=planos|ponto|admin|login|cadastro|recuperar`, disponíveis também no seletor. Exemplo de entrada real: http://127.0.0.1:5280/docs/design-system/entrada-preview.html?tela=ponto

Fontes reais; antes recupera os sete arquivos da base em memória. Fixtures anteriores reaproveitadas; usuário/grupo fictícios, preços PWA do catálogo original e ofertas Android simuladas. `plano=free|prata|ouro|diamante` muda apenas o plano fictício atual. `android=1` simula loja, `estado=sem-oferta` omite produtos e `estado=qa` expõe o fluxo QA fictício com operações bloqueadas.

Autenticação, cadastro, recuperação real e pagamentos interceptados. Nenhuma conta/grupo/email/compra é criada. Formulários executam validações e estados locais, mas serviços rejeitam com erro local; em `estado=carregando`, mantêm operação pendente. `estado=retomar` simula cadastro a concluir. `tela=recuperar&estado=sucesso` mostra mensagem simulada após enviar email fictício, sem envio real. Campos começam vazios; usar apenas dados fictícios. Login não foi simulado como autenticação bem-sucedida.

Telas auxiliares administrativas/QR/revisão não são executadas nesta prévia. Navegação de entrada troca a tela local; destinos fora do escopo apenas aparecem no banner. A edição completa é exclusiva da demonstração e não altera configurações públicas/QA.

Reiniciar em dois terminais na worktree:

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/entrada-preview.config.mjs
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/entrada-preview.config.mjs --mode before-preview
```

## Verificação

```powershell
& ../../node_modules/node/bin/node.exe --test tests/entrada-corporate.test.mjs tests/assinaturas.test.cjs tests/play-billing.test.js tests/cadastro-titular.test.js
& ../../node_modules/node/bin/node.exe ../../node_modules/eslint/bin/eslint.js .
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode compras-test --outDir output/issue24-entrada-build
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --config docs/design-system/entrada-preview.config.mjs
```

- Resultado final: **21 cenários distintos aprovados** — 18 existentes e 3 da apresentação. Primeira execução aprovou os 18 existentes e 2 novos; a comparação AST tratava `name` do novo ícone como campo. Ajustado o teste para ignorar Icon, repetidos somente os 3 cenários novos, todos aprovados. Campos reais continuam comparados. Sem ignorados.
- Lint global aprovado; lint direcionado da prévia aprovado após acrescentar o link para recuperação simulada.
- Build integrado web e build isolado aprovados. Dependências auxiliares ausentes nas fixtures causaram falhas iniciais apenas na compilação da demonstração; corrigido o isolamento, sem mudanças nas integrações de produto. Aviso preexistente pushNativo estático/dinâmico e aviso equivalente de fixture mantidos.
- HTML/JSX HTTP200 nos dois servidores; ReactDOM otimizado. `git diff --check` aprovado e áreas preservadas sem diff contra a base.
- Logs ignorados em `output/issue24-entrada-{tests,corporate-tests,lint,preview-lint,build,preview-build}.log` e `-http.json`.

## Pendências

Sem screenshot/inspeção visual automatizada nova; limitação anterior mantida. HTTP/SSR/build não homologam aparência, contraste/overflow/foco/zoom em runtime ou fluxos reais. Não foram inventadas medições.

Titular: comparar em 390/1440px e zoom normal; conferir quatro planos, preços/cotas/benefícios ausentes/plano atual, loja fictícia sem oferta, aviso público e QA fictício. Revisar entrada de Ponto/Gestão, cadastro, retomada e recuperação; Tab/foco, mostrar/ocultar senha, required, senhas divergentes, erro/carregando, 320/768/1100px/zoom200%, scroll/teclado virtual. Somente dados fictícios.

Permanecem pendentes aceite visual, autenticação/recuperação reais pelo titular e homologação comercial independente QA10. Nenhuma cobrança foi habilitada. Pendências anteriores #19–#23/#24 preservadas. Não encerrar a etapa nem iniciar #25 automaticamente.
