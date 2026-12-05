# #25 — Desacoplamento Gradle Debug de metadados de release

02-12-2026. Branch `ds2/issue-19-baseline`, base `555708f`. Escopo restrito à configuração Gradle/assinatura e tentativa Java debug.

## Causa e diff aplicado

`androidComponents.onVariants(selector().all())` configura também release/playQa quando a tarefa solicitada é debug. O parse imediato de `release.local.json` dentro de `variant.outputs.each` tornava o arquivo obrigatório durante essa configuração.

Única mudança de código em `android/app/build.gradle`: `output.versionCode.set(...)` agora recebe `providers.provider { ... }`, contendo o mesmo parse e a mesma conversão para Integer. A leitura fica adiada ao consumo do versionCode da variante final. Sem arquivo alternativo, código fictício, alteração de identidade, condições de assinatura ou valores de fallback.

`release-signing.gradle` permaneceu idêntico. Permaneceram os gates `ap1303Assinatura`, `ap1303PlayQa`, `validarDistribuicaoFinal`, `validarCandidataPlayQa`, validações de certificado/chave e isolamento de assets. Nenhuma tarefa release/playQa foi executada; a preservação desses gates foi verificada pelo diff, não por geração de artefato final.

## capacitor.settings.gradle

O diff local pré-existente troca os três caminhos `../node_modules/@capacitor/...` por `../../../node_modules/@capacitor/...`. Os três destinos foram confirmados existentes no repositório pai. É saída reproduzível do `cap sync android` executado anteriormente, necessária nesta worktree sem pacotes Capacitor próprios. Mantida somente local, sem commit: depende da localização das dependências e não deve substituir o caminho do checkout principal. Não foi executado novo sync nesta autorização.

## Tentativas de compilação

1. `android/gradlew.bat -p android --offline :app:compileDebugJavaWithJavac`: deixou de falhar por release.local.json; parou por SDK não configurado na worktree.
2. Mesmo comando, com `ANDROID_HOME` apontado somente no processo para o SDK existente em `%LOCALAPPDATA%/Android/Sdk`: avançou pela configuração Gradle, validação dos assets debug e compilação de dependências. Falhou em `:app:processDebugResources`, antes de concluir o Java do aplicativo, por ausência de `xml/ap1303_network_security`, referenciado pelo Manifest. Resultado: BUILD FAILED em 1 min 23 s.

Logs locais: `output/issue25-gradle-debug-compile.log` e `output/issue25-gradle-debug-compile-sdk.log`. `git diff --check` aprovado. Não foram executados lint/build React, suíte de testes, tarefas assemble/bundle/install/release ou instalação/atualização de dependências.

## Limite e próxima decisão

Não foram criados release.local.json, signing.local.json, credenciais ou recursos de rede; nenhum segredo/artefato Free9/QA10 foi copiado. Não foi alterado código funcional, Firebase ou regra de negócio. Sem APK/AAB, push, merge ou deploy.

O bloqueio de configuração debug por metadados de release foi removido, mas **a compilação Java do aplicativo ainda não foi aprovada**. Próximo escopo a autorizar: verificar a geração padrão do recurso de segurança de rede debug e sua correspondência com o ambiente local, preservando as restrições de release. Não contornar a ausência com política de rede permissiva. Outros bloqueios posteriores continuam desconhecidos.

O build produziu cache local `android/.kotlin/` e arquivos ignorados de build. `capacitor.settings.gradle` continua com o diff gerado descrito acima. Issue #25 aberta, sem homologação Android; aguardar autorização do titular.
