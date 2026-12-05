# AP1303 — missão PWA 04

Base PWA: `26b8ac6`, branch `pwa/ds2-integracao`. Refinamentos compartilhados de apresentação, sem novo Design System. Fonte comercial para a futura branch Android: `f801e44`, contendo `d1783d0`, conforme entrega AAB15.

## Alterações

- Botões de ações comuns usam largura proporcional ao conteúdo, altura mínima 44px, ícones 20px e espaçamento consistente. Tiles e controles cuja função exige ocupar o contêiner mantêm largura explícita. Ajustes limitados às classes existentes de ações, sem alterar contratos financeiros.
- Gestão: tiles de documento, histórico e relógio; criação de usuário compacta quando recolhida; Expandir e Sair compactos; listas de usuários aproveitam duas colunas no desktop.
- Navegação abaixo de 768px: Ponto, Compras, Tarefas, Lembretes e Mais, filtrados pelas mesmas permissões. Mais reúne os demais destinos autorizados. Módulo ativo também identificado no botão Mais. Menu fecha ao selecionar, ao clicar fora, com Escape ou ao passar para uma largura maior. Foco inicial no primeiro módulo e retorno ao botão ao fechar. Botões comuns, região nomeada e relações aria, sem fingir semântica de menu sem roving tabindex. Safe area e navegação lateral >=1024px preservadas; entre 768–1023px continuam os destinos completos.
- Compras: ícone fixo 32px, título prioritário, categoria/quantidade/situação separadas, etiquetas de altura uniforme e autoria secundária sem moldura.
- Cuidados: título separado da pessoa, destinatários em linha própria, horário/situação destacados, autoria discreta e ações compactas. Exclusão diferenciada com confirmação original.
- Lembretes gerais: destinatário separado da autoria; apresentação e botões refinados sem mudar anexos, adiamento, conclusão ou lixeira.
- Alimentação: Minha alimentação / Planeje suas refeições e avisos / Nova programação / Minhas refeições. Contextos de hoje e de programações criadas continuam disponíveis.

## Preservação

Nenhum delta desta missão em `src/services`, `src/utils`, `public`, Functions, regras, `netlify.toml`, `vite.config.js` ou arquivos Android. Hotfixes financeiros, IndexedDB/fila, Service Worker, zoom, preços, consulta de benefícios, Billing e notificações preservados.

`BottomNav.jsx`, `AvisoLinha.jsx`, `ComprasModulo.jsx`, `ProgramacaoAlimentar.jsx`, `ui/index.jsx`, `Admin.jsx`, `Alimentacao.jsx`, `Lembretes.jsx`, `nav.css` e `refinamentos-ds2.css` são compartilháveis. Nenhuma alteração funcional exclusivamente PWA nesta missão. A integração web anterior `26b8ac6` (Billing web, scripts/emuladores) não deve ser portada à base Android.

## Verificações e evidências locais

- `npm run lint`.
- `npm run test:pwa`: 145 aprovados, zero falhas, zero ignorados. O único contrato textual atualizado é o rótulo solicitado Nova programação; permissões/handlers continuam cobertos.
- `npm run build` e `npm run pwa:build:local`, sem sync Capacitor.
- `node tests/ds2-refinamentos.browser.mjs`: 35 layouts reais em Chrome headless isolado, com fixtures existentes e operações externas bloqueadas. Gestão, Compras, Cuidados, Alimentação e Lembretes gerais/navegação nas larguras 320, 360, 390, 430, 768, 1024 e 1440. Verifica overflow do documento, palavras inteiras nos menus, alvos de toque, dimensões de botões/ícones, alinhamento de etiquetas e fluxo de Mais. Testa ativo, abertura/foco, Escape, seleção/fechamento e restrições dos perfis funcionário/consulta.
- Capturas locais de 320/390/1440 e detalhes dos cards inspecionados; `output/pwa04/layouts.json`, `output/pwa04/*.png`, logs `layouts-pwa04-final.log`, `testes-pwa04-final.log`, `lint-pwa04-final.log`, `build-pwa04-final.log` e `build-pwa04-local.log`.
- `node scripts/verificar-pwa-local.mjs`: hashes do shell/worker e rotas, em localhost; resultado `output/pwa02/http-local.json`.

Chrome headless e fixtures são evidência de frontend, não homologação em aparelho, GPS/câmera, compra Play ou entrega real de notificações. As fixtures não alteram dados remotos nem executam login.

## Homologação consolidada

Abrir http://127.0.0.1:5312/ no mesmo computador, com as contas fictícias e instruções da [missão 02](missao02-homologacao.md). O servidor serve `output/pwa-homologacao`, conectado somente aos emuladores `demo-ap1303`; não serve o `dist` produtivo. Portas já ocupadas pelo preview/emuladores anteriores devem ser reutilizadas após conferir hashes/health, sem encerrar processos alheios.

1. Conferir Gestão: três tiles, revisão offline, Novo usuário, Expandir e Sair; abrir/recolher os painéis.
2. No mobile, abrir Mais, navegar por Alimentação/Cuidados/Gestão e conferir destaque do módulo ativo. Com funcionário, conferir ausência de Gestão e respeito aos módulos desautorizados.
3. Conferir listas de Compras, etiquetas e autoria com títulos longos.
4. Conferir lembretes gerais e Cuidados: pessoa, destinatários, autoria, horários, situação e ações. Cancelar as confirmações destrutivas durante a conferência visual.
5. Conferir títulos e ações de Alimentação, teclado/foco, leitura ampliada e desktop. Revalidar apenas os fluxos financeiros/offline que forem percorridos, usando exclusivamente dados fictícios.

## Preparação Android em standby

Branch exclusiva `android/ds2-refinamentos`, worktree `.worktrees/android-ds2-refinamentos`, criada da fonte `f801e44`. Integrar somente o commit compartilhado desta missão (`git cherry-pick -x`), sem incorporar `26b8ac6`. O histórico da branch registra o SHA de origem exato.

Validações dirigidas: shell nas duas edições, Billing/entrega/contratação, guards e zoom; repetir o ensaio de navegação com `DS2_EDICAO=android-sem-cuidados`; compilar apenas o frontend com `vite build --mode mobile-release --outDir output/frontend-mobile-release`. Usar somente a configuração pública Firebase já aprovada, em arquivo local ignorado. O manifesto `edicao-build.json` deve indicar `android-sem-cuidados`, zero módulos de saúde e verificação verdadeira.

Não executar prepare/sync/Gradle, não incrementar versões e não tocar assinatura/Application ID/configuração comercial. Comparar `android`, `src/services`, `src/utils`, `functions` e arquivos de configuração com `f801e44`: sem delta. A worktree comercial `ds2-issue19` permanece em `1773981` com sua alteração gerada preexistente preservada.

Pendências: homologação física do novo menu em Capacitor (Voltar, teclado, barras e safe areas), notificações nativas, PDF/GPS/QR e smoke de Billing na futura candidata autorizada. Permanecem também as ressalvas comerciais já documentadas na entrega AAB15; esta missão não as resolve nem ativa cobranças. Branch aguardando autorização expressa para empacotamento e publicação. Nenhum APK/AAB, push, merge ou deploy nesta missão.
