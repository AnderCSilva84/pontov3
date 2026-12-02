# #25 — Desbloqueio do arquivo gerado Android

02-12-2026. Branch `ds2/issue-19-baseline`, worktree `.worktrees/ds2-issue19`, base `c35c249`.

## Diagnóstico

`android/settings.gradle` inclui o módulo `capacitor-cordova-android-plugins`; `android/app/capacitor.build.gradle` aplica seu `cordova.variables.gradle`. O módulo é gerado e ignorado pelo Git. Uma worktree nova não herda esses arquivos locais.

O código instalado do Capacitor CLI 8.5.3 (`dist/android/update.js`, função `handleCordovaPluginsGradle`) escreve esse arquivo durante `update`; `sync` executa copy/update. Não é necessário copiar o arquivo de outra edição, atualizar pacotes nem editar manualmente o Gradle gerado.

## Execução local

Na worktree, com Node 22 e dependências já instaladas no repositório pai:

```powershell
$env:VITE_AP1303_DESTINO='emuladores'
$env:VITE_EMULATOR_HOST='127.0.0.1'
$env:VITE_TEST_FIREBASE_EMULADORES=''
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode mobile
& ../../node_modules/node/bin/node.exe ../../node_modules/@capacitor/cli/bin/capacitor sync android
./android/gradlew.bat -p android --offline :app:compileDebugJavaWithJavac
```

Build web mobile aprovado (14,12 s); sync aprovado (1,495 s), com os plugins existentes App 8.1.2 e Geolocation 8.2.4. Arquivo Cordova recriado com cdvMinSdkVersion, cdvPluginPostBuildExtras e cordovaConfig. Stamp gerado: destino emuladores, projeto demo-ap1303, host 127.0.0.1. Nenhum emulador/app foi iniciado e nenhuma consulta Firebase foi executada. Esse host é apenas configuração local de build, não homologação de conectividade em aparelho.

Logs locais: `output/issue25-android-unblock-{build,sync,compile}.log`.

## Resultado e novo bloqueio

A ausência de `cordova.variables.gradle` foi resolvida. A tentativa de compilação debug offline falhou em 4 s durante configuração, antes de compilar Java: `android/app/build.gradle:59` tenta ler `android/release.local.json`, ausente nesta worktree. A configuração de variantes release/playQa é avaliada mesmo quando a tarefa solicitada é debug.

Não foi criado/copiadо release.local.json, nem alterado build.gradle para contornar essa exigência. Essa próxima decisão exige escopo específico: desacoplar a configuração debug da leitura obrigatória de metadados de release, preservando as proteções de distribuição. Outros bloqueios posteriores ainda não são conhecidos; não há declaração de compilação ou homologação Android aprovada.

## Estado preservado

Sem instalação de dependências/app, release, APK/AAB, assinatura, push, merge, deploy ou alteração funcional/Firebase/cobrança. Nenhum artefato Free9/QA10 foi copiado ou modificado; checkout principal permanece em ae9ca8b com suas alterações anteriores.

O sync ajustou localmente `android/capacitor.settings.gradle` para resolver as dependências existentes no diretório pai (`../../../node_modules` em relação a android). Esse caminho gerado permanece local, sem commit, e deve ser regenerado por sync conforme a localização das dependências. Assets e módulo Cordova permanecem ignorados. Não versionar arquivos gerados como solução para o bloqueio.

Próxima etapa depende de autorização do titular. Issue #25 permanece aberta.
