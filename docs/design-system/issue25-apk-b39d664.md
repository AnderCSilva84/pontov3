# #25 — APK DEV após aceite visual de b39d664

Registro consolidado em 03-12-2026. Branch `ds2/issue-19-baseline`, worktree `.worktrees/ds2-issue19`. Aceite visual explícito do titular registrado na #25, comentário 7364096044. Nenhuma mudança de produto nesta reconstrução.

## Construção reaproveitada

Executados pelo wrapper existente, com destino explícito emuladores e host 127.0.0.1:

```powershell
& ../../node_modules/node/bin/node.exe scripts/mobile.mjs build --usb
& ../../node_modules/node/bin/node.exe scripts/mobile.mjs sync android --usb
$env:ANDROID_HOME=Join-Path $env:LOCALAPPDATA 'Android/Sdk'
./android/gradlew.bat -p android --offline :app:assembleDebug
```

Build mobile: aprovado em 42,22 s. Sync: aprovado em 7,944 s. AssembleDebug: **BUILD SUCCESSFUL in 34s**, 114 tarefas (25 executadas/89 atualizadas). Node e Vite existentes reutilizados por junctions locais ignoradas; sem instalação ou atualização de dependências. Nenhum teste/diagnóstico aprovado foi repetido, nenhum emulador iniciado ou dado limpo.

## APK verificado

| Campo | Resultado |
| --- | --- |
| applicationId | br.dev.acstech.ap1303.dev |
| Versão | 0.1.0-dev (versionCode 1) |
| Tamanho | 13.555.210 bytes |
| SHA256 | F5CF4DC1C1815247F616C744803C8886385F19F178718A0E6217B495F028F349 |
| Ambiente | demo-ap1303 / emuladores / 127.0.0.1 |
| Certificado | Android Debug; SHA256 6a4b3f5f402f9e72415f5aa50511d408651152c3e1a01880b3ad790ed461ea06 |

Caminho: `C:\Users\ander\projetos\app-ponto-3\.worktrees\ds2-issue19\android\app\build\outputs\apk\debug\app-debug.apk`.

Fonte HEAD confirmada em b39d664, sem alterações funcionais locais. Todos os **86 arquivos do build mobile** foram comparados por SHA256 com os assets dentro do APK, sem divergência. Splash nativa DS2 confirmada em res/drawable/ds2_splash.xml e res/drawable-nodpi-v4/ds2_brand.png. aapt2 conferiu identidade/versão do APK; apksigner verificou a assinatura, cujo certificado é igual ao do APK DEV anterior.

ApplicationId e versão mantidos, sem downgrade de versionCode. Compatível com atualização da instalação DEV anterior pelo mesmo certificado, sem desinstalação/limpeza. Pacote distinto de Free9/QA10 (`br.dev.acstech.ap1303`), cujos artefatos permanecem preservados.

Portas existentes preservadas: Auth 9098, Firestore 8877, Functions 5007; scripts/serviços de emuladores não alterados. Sync regenerou somente a configuração debug esperada, base-config HTTP bloqueada e exceção ao host 127.0.0.1 sem subdomínios. Nenhuma política TLS ou release/playQa modificada.

## Atualização manual — comando fornecido, não executado

No PowerShell, com um dispositivo DEV autorizado conectado:

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r "C:\Users\ander\projetos\app-ponto-3\.worktrees\ds2-issue19\android\app\build\outputs\apk\debug\app-debug.apk"
```

`-r` substitui o APK mantendo dados da instalação existente. Se houver vários dispositivos, selecionar o aparelho com `-s SERIAL` antes de install. Não usar uninstall, clear ou limpeza dos emuladores. O acesso aos dados fictícios continua dependendo do ambiente local previamente preparado; FCM real permanece fora deste pacote demo. Não foi conectado/inspecionado aparelho, executado adb, login ou permissão nesta rodada.

Retomar o roteiro físico de `issue25-apk-debug.md`, acrescentando a conferência do login, splash e carregamentos aceitos em `issue25-auth-loading.md`. Registrar resultados reais do aparelho; esta evidência comprova construção/empacotamento, não homologação física.

## Evidências e estado final

Logs locais: `output/issue25-apk-b39d664-{mobile,sync,assemble,badging,signature}.log`; metadados `output/issue25-apk-b39d664-artifact.json`. Arquivo APK anterior nesse caminho foi substituído pelo novo, conforme autorizado. Avisos de depreciação Gradle preexistentes permanecem sem atualização.

Nenhum bloqueio de construção. Sem instalação automática, AAB, release comercial, push, merge, deploy, publicação, Play Console ou alterações Firebase/Functions/Rules/cobrança/cotas. Diff gerado preexistente de capacitor.settings.gradle permanece local; diferença apenas de finais de linha de capacitor.build.gradle descartada. Free9/QA10 preservados. Issue #25 aberta, aguardando retorno da homologação física.
