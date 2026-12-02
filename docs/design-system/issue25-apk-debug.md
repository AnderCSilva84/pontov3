# #25 — APK debug local para homologação

02-12-2026. Branch `ds2/issue-19-baseline`; código de referência `a732a88`. Nenhuma alteração funcional nesta preparação.

## Artefato e construção

| Item | Valor observado |
| --- | --- |
| Caminho relativo à worktree | android/app/build/outputs/apk/debug/app-debug.apk |
| applicationId | br.dev.acstech.ap1303.dev |
| versionName / versionCode | 0.1.0-dev / 1 |
| Tamanho | 13.125.070 bytes |
| SHA-256 APK | 42AD42041701F253CEDC86344F773A44F0D2E68E302664ED1946FCD8E53A3B02 |
| Ambiente nos assets do APK | emuladores; demo-ap1303; 127.0.0.1 |
| Assinatura verificada | Android Debug, esquema v2 válido |
| Resultado Gradle | BUILD SUCCESSFUL in 1m 25s; 114 tarefas: 57 executadas, 57 atualizadas |

Caminho absoluto: `C:\Users\ander\projetos\app-ponto-3\.worktrees\ds2-issue19\android\app\build\outputs\apk\debug\app-debug.apk`.

Rotina existente `scripts/mobile.mjs sync android --usb` executada com destino explícito emuladores, regenerando XML debug e sincronizando os assets já construídos nesta worktree. Sem novo build web ou atualização de dependências. Para executar o wrapper sem alterar seu código, criada junction local ignorada `node_modules/node` para o Node 22 já instalado no repositório pai. Nenhum pacote instalado.

Empacotamento: `android/gradlew.bat -p android --offline :app:assembleDebug`, com ANDROID_HOME do processo apontando para o SDK já instalado. Não foram solicitadas tarefas release/playQa/bundle/install. APK permanece local/ignorado, sem AAB ou publicação.

## Isolamento e segurança conferidos

- applicationId debug `.dev` conferido antes da construção no Manifest mesclado/BuildConfig/config Capacitor e depois por aapt2 no APK. O pacote público/Play QA é `br.dev.acstech.ap1303` (configuração Gradle das variantes finais e documentação da candidata QA). Identificadores distintos permitem coexistência; este APK não é atualização do pacote Free9/QA10. Poderá atualizar uma instalação debug `.dev` anterior: não instalar sobre ela sem decidir sobre seus dados. Nenhum aparelho ou lista de apps foi acessado.
- Free9 PWA e seus artefatos publicados não foram tocados. Nenhum arquivo de Free9/QA10 foi copiado. Checkout principal preservado com seu estado anterior.
- Stamp e capacitor.config.json lidos também de dentro do APK: demo-ap1303/emuladores, host 127.0.0.1, appId .dev, allowMixedContent false. Sem google-services.json nativo nesta worktree. Billing produtivo permanece desabilitado no BuildConfig debug. Os serviços existentes conectam Auth/Firestore/Functions aos emuladores; não foi inicializado o app nem feito acesso remoto.
- Manifest debug mesclado depurável, usesCleartextTraffic=false, networkSecurityConfig debug. aapt2 confirmou XML compilado: base-config false, única exceção HTTP 127.0.0.1, sem subdomínios. Sem trust anchors, certificados ou overrides TLS adicionados. Políticas main/release/playQa preservadas.
- apksigner verificou assinatura v2, certificado `CN=Android Debug`, SHA-256 `6a4b3f5f402f9e72415f5aa50511d408651152c3e1a01880b3ad790ed461ea06`. Não usada chave de upload/release.

Logs locais `output/issue25-apk-debug-{sync,build,badging,network,signature}.log` e metadados `output/issue25-apk-debug-{preflight,artifact}.json`. Hash refere-se ao APK atual; reconstrução exige novo hash. Arquivos gerados ignorados; diff de capacitor.settings.gradle continua local e reproduzível pelo sync. Alteração apenas de finais de linha em capacitor.build.gradle gerada pelo sync foi descartada, sem mudança semântica.

## Preparação futura do aparelho — ainda não autorizada/executada

Antes da instalação, confirmar o APK pelo hash e identificar visualmente o aplicativo `.dev`; decidir se existe debug anterior a preservar. Não remover Free9/QA10 nem limpar seus dados. O nome/ícone podem ser semelhantes; a distinção técnica é pelo pacote.

Este APK não contém um servidor nem dados pré-carregados. Após autorização, preparar emuladores do projeto demo-ap1303 com dados fictícios e acesso USB ao host 127.0.0.1 (portas Auth 9098, Firestore 8877, Functions 5007). Nenhum emulador, adb reverse, instalação, login ou concessão de permissão foi executado nesta preparação. Não utilizar credenciais/dados de produção. Configuração/fixture e perfil de teste devem ser confirmados antes de iniciar o roteiro.

## Roteiro para o titular após autorização de instalação/testes

| Teste | Ação manual | Resultado esperado / evidência |
| --- | --- | --- |
| Interface e zoom | Abrir os módulos com dados fictícios; retrato/paisagem; ampliar/reduzir por pinça, inclusive a aproximadamente 200%. | Conteúdo legível e alcançável, sem corte impeditivo de ações. Registrar aparelho, Android, orientação, escala e capturas. |
| Scroll, teclado e Voltar | Percorrer listas/formulários, focar campo, abrir/fechar teclado e usar Voltar em detalhe/modal e navegação. | Campo e ação visíveis, rolagem utilizável, teclado/modal fecham e histórico segue fluxo existente. Registrar passo e rota quando falhar. |
| QR e câmera | Titular concede ou nega permissão; abrir leitor, cancelar e escanear QR fictício válido do ambiente demo. | Negação tratada; câmera abre/fecha sem travamento, leitura/cancelamento retornam ao fluxo correto. Não escanear QR de produção. |
| Geolocalização | Titular testa permissão concedida/negada e localização desativada, em uma ação fictícia que já a utiliza. | Resultado/aviso coerente, sem permissão automática ou bloqueio indefinido. Não registrar coordenadas pessoais no relatório. |
| Offline e sincronização | Com sessão e dados fictícios carregados, retirar acesso aos emuladores; confirmar estado sem conexão, registrar uma operação permitida offline, fechar/reabrir e restaurar acesso. | Fila preservada e sincronização única/idempotente; conferir ausência de duplicata. Com USB reverse ativo, modo avião sozinho pode não interromper o acesso local: comprovar a indisponibilidade. |
| PDFs e comprovantes | Gerar documento novo de dados fictícios, abrir/compartilhar com ação explícita e conferir datas, valores e páginas. | dd-mm-aaaa / mm-aaaa onde aplicável, horários preservados, sem cortes, duplicação ou erro no visualizador. PDFs históricos não regravados. |
| Notificações | Titular testa permissão e os avisos locais/internos disponíveis nos fluxos demo. | Negação/concessão tratadas; aviso esperado no fluxo disponível. Não presumir entrega de push remoto: FCM real não está configurado neste APK demo e exige rodada/ambiente dedicado autorizado. |

Registrar cada item como aprovado, falhou, bloqueado ou não executado. Informar passos, módulo/perfil fictício, esperado/observado, aparelho/Android, orientação/zoom e captura sem dados pessoais. Não confundir indisponibilidade do emulador com regressão visual.

## Situação final

APK construído e inspecionado; **não instalado e não homologado fisicamente**. Acesso a ambiente local de dados e push real são limitações explícitas. Avisos Gradle obsoletos permanecem, sem atualização. Nenhuma mudança Firebase/Functions/Rules/cobrança/cotas ou regra de negócio. Sem push, merge, deploy, Play Console ou integração/publicação. Issue #25 aberta; aguardar autorização para instalação e testes.
