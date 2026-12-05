# #25 — Recurso Network Security debug e compilação Java

02-12-2026. Branch `ds2/issue-19-baseline`, base `615a89a`.

## Causa comprovada

`android/app/src/debug/AndroidManifest.xml` referencia `@xml/ap1303_network_security`. O Manifest main mantém `usesCleartextTraffic=false`; não referencia esse recurso. Os source sets não redirecionam os recursos debug para release/playQa.

`scripts/mobile.mjs`, no caminho sync/android, gera `android/app/src/debug/res/xml/ap1303_network_security.xml` após resolver o ambiente e conferir o stamp dos assets. O XML é explicitamente ignorado em `.gitignore`. A worktree nova não o herdou. O `cap sync android` direto executado no desbloqueio anterior gerou o módulo Cordova/assets, mas não executou essa etapa do wrapper do projeto. A política está documentada também em `docs/mobile/03-capacitor-base.md`: HTTP restrito ao host dos emuladores em debug, base-config bloqueada e release preservado.

## Solução local aplicada

Validado ambiente mobile/emuladores pelo `resolverAmbiente` existente e compatibilidade dos stamps de `dist/mobile-build.json` e `android/app/src/main/assets/public/mobile-build.json`: projeto demo-ap1303, host 127.0.0.1, emuladores true.

Executado somente o bloco original de geração XML de `scripts/mobile.mjs`, extraído do fonte sem modificá-lo; não foi executado novo sync, build web ou instalação. Não foi criado XML fictício nem reescrita a política. Resultado exato:

```xml
<?xml version="1.0" encoding="utf-8"?><network-security-config><base-config cleartextTrafficPermitted="false"/><domain-config cleartextTrafficPermitted="true"><domain includeSubdomains="false">127.0.0.1</domain></domain-config></network-security-config>
```

Conferidos base-config false, somente um domain-config com host 127.0.0.1, includeSubdomains false e ausência de trust-anchors/certificates/debug-overrides. Não foi desativada validação TLS/certificados nem habilitado HTTP global. Nenhum recurso main/release/playQa, Manifest, Gradle ou script foi alterado nesta etapa.

O arquivo debug permanece gerado e ignorado, sem commit. O procedimento normal do projeto continua sendo sync/android pelo wrapper `scripts/mobile.mjs` com ambiente e assets correspondentes; o Capacitor CLI direto não substitui a geração específica do projeto. Não copiar esse XML entre ambientes: o host deve corresponder ao stamp e ao resolvedor existentes.

## Resultado observado

Executada exclusivamente a tarefa solicitada, com SDK já instalado indicado por variável do processo:

```powershell
$env:ANDROID_HOME=Join-Path $env:LOCALAPPDATA 'Android/Sdk'
./android/gradlew.bat -p android --offline :app:compileDebugJavaWithJavac
```

**BUILD SUCCESSFUL in 33s — 70 actionable tasks: 10 executed, 60 up-to-date.** `:app:processDebugResources` e `:app:compileDebugJavaWithJavac` concluídos. Nenhuma tarefa assemble/bundle/install/release foi solicitada. Sem APK/AAB ou instalação de aplicativo.

Logs locais: `output/issue25-network-security-prepare.log` (origem da rotina, validação e XML) e `output/issue25-network-security-compile.log` (compilação). `git diff --check` aprovado. Registro documental é a única adição versionada desta etapa; `android/capacitor.settings.gradle` conserva seu diff local pré-existente de caminhos de dependências, sem alteração nesta etapa.

## Limitações e riscos restantes

- Compilação Java aprovada não equivale a empacotamento, instalação ou homologação Android. Testes físicos de pinça/zoom, câmera/QR, rede, offline/sincronização e demais itens da matriz continuam pendentes de autorização.
- 127.0.0.1 é o host configurado nos assets atuais; conectividade de um aparelho exige preparação própria do ambiente, não testada nesta etapa.
- Há aviso de recursos Gradle obsoletos/incompatibilidade futura com Gradle 9; nenhuma atualização ou investigação fora de escopo realizada.
- Nenhuma política de produção/assinatura foi exercitada por tarefa release/playQa. Não houve mudança funcional, Firebase, dependências ou cópia/modificação de artefatos Free9/QA10.

Issue #25 permanece aberta. Sem push, merge, deploy, integração ou publicação. Aguardar autorização do titular para testes Android.
