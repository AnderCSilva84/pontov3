# DS2 — refinamentos compartilhados em standby

04/12/2026. Branch `android/ds2-refinamentos`, worktree `.worktrees/android-ds2-refinamentos`.

Fonte comercial preservada: `f801e44`, contendo `d1783d0`, base documentada do AAB15 1.1.0/código15. Commit compartilhado importado com `cherry-pick -x`: `9b1268a9962cc8bf6880110a5e5b38df6a299c40`. O commit local desta branch também contém este registro; consultar `git log -1` para seu SHA.

Reutilizados os mesmos componentes React e CSS: botões proporcionais, tiles de Gestão, cards de Compras/Cuidados, autoria separada dos destinatários, textos de Alimentação e navegação adaptativa. Nenhuma implementação duplicada. A edição comercial continua excluindo Cuidados; os demais destinos seguem as permissões. A partir de 768px são mantidos os destinos completos e a partir de 1024px a navegação lateral.

Não foi importado `26b8ac6`, que contém a integração específica PWA da missão02. Billing, benefícios confirmados pelo servidor, notificações nativas, serviços, fila, utilitários, Functions, arquivos Android e configurações comerciais não apresentam delta contra `f801e44`. Dependências não foram alteradas/instaladas; apenas reutilizadas as já presentes no ambiente. Configuração pública Firebase foi usada em `.env.mobile-release.local` ignorado pelo Git; dependências Functions usam junction local ignorada, sem alteração dos pacotes originais.

## Validação executada

- 46 testes direcionados aprovados, zero falhas/ignorados: shell nas duas edições, Play Billing/entrega/compra, notificações Android, guardas web/nativas, zoom e hotfixes financeiros/PDF. Log `testes-mobile04.log`.
- 7 layouts em Chrome headless isolado com `DS2_EDICAO=android-sem-cuidados`: 320, 360, 390, 430, 768, 1024 e 1440px; sem overflow, sem quebra de palavras no menu e com alvos >=44px. Mais sem Cuidados, respeitando perfis; ativo/foco/Escape/seleção/fechamento aprovados. Log `layouts-mobile04.log`, métricas/capturas em `output/pwa04/`. Isso não é execução no WebView de um aparelho Android.
- Build exclusivamente frontend: `npm run build -- --mode mobile-release --outDir output/frontend-mobile-release`, aprovado em 14,72s. `edicao-build.json`: `android-sem-cuidados`, `modulosSaude:0`, `verificado:true`. Log `build-mobile04.log`.
- Nenhum sync Capacitor, Gradle, alteração de versão, assinatura/Application ID, APK/AAB, push, merge ou publicação.

## Standby

Aguardar autorização expressa para empacotamento. Na futura candidata autorizada: conferir no Capacitor físico o menu Mais, Voltar, teclado, safe areas/barras, fonte ampliada, GPS/QR/PDF, notificações nativas e smoke de Billing. A ressalva de recontratação da entrega AAB15 continua pendente, sem ativação comercial nesta missão.

A worktree comercial `ds2-issue19` permanece em `1773981`, com sua alteração preexistente em `android/capacitor.settings.gradle` preservada. Nenhuma interferência na candidata ou análise da Play.
