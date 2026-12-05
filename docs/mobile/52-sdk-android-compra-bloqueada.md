# Android e SDK com compras bloqueadas — 18/11/2026

Rodada da #9 após roteiro51. Samsung físico, pacote debug br.dev.acstech.ap1303.dev; app Play preservado. Dados fictícios em Auth9097/Firestore8876/Functions5006 do projeto dedicado ap1303-android-push-teste. Reverses USB9098→9097,8877→8876,5007→5006. Nenhum deploy ou dado de produção.

## Validação realizada

- [x] Atualizar APK debug sem desinstalar/limpar dados. Compilação inicialmente falhou por SDK location not found; ANDROID_HOME definido somente no processo para o SDK já instalado, sem mudar configuração global. Build final aprovado.
- [x] Entrar pela UI com conta fictícia QA52 em grupo separado e abrir Planos. Painel QA presente, plano Free e produtos pagos indisponíveis na loja do pacote debug. Sem botões de iniciar compra, pois BuildConfig.BILLING_COMPRAS_HABILITADAS=false.
- [x] Tocar Consultar compras de teste: resposta visível Consulta concluída. Nenhum novo acesso confirmado. Confirmado no Firestore Emulator: zero direito e zero recibos para o grupo QA52.
- [x] Executar SDK Firebase instalado no projeto, empacotado como diagnóstico temporário e carregado somente na WebView debug. App Firebase nomeado separado, Auth/Functions explicitamente conectados aos emuladores. Chamada anônima negada (functions/unauthenticated); campo grupoId forjado negado (invalid-argument); titular fictício autorizado uma vez; repetição bloqueada (resource-exhausted); gate de início local desligado recusou chamada (failed-precondition). Nenhum token ou credencial real persistido no diagnóstico.
- [x] Conferir visualmente captura nativa do painel: texto e botão legíveis, mensagem de consulta, sem início de compra. Primeira captura estava em descanso e não conta como evidência; após despertar a tela, nova captura inspecionada em output/qa52-painel-final.png.
- [x] Corrigir mensagem inicial: com build nativo bloqueado, informar Compras desativadas nesta versão. Você pode consultar compras existentes. Antes havia orientação de pagamento fictício sem possibilidade de iniciar. Texto corrigido observado no APK final via DOM da WebView; retorno ao primeiro plano pode substituí-lo pela mensagem da consulta automática.
- [x] 19 testes direcionados cliente aprovados, lint dos arquivos alterados, build mobile/sync/Gradle aprovados. Suíte geral da rodada51 não foi repetida por essa alteração de texto; não somar resultados antigos como novos.

## Escopo preciso da prova SDK

O diagnóstico usa o SDK real e protocolo callable/auth dentro da WebView Android, com backend executado no Functions Emulator. Não é mock de resposta nem chamada direta ao módulo Node. Entretanto, é uma instância diagnóstica separada, não o botão de iniciar compra da tela; esse botão permanece oculto. Não certifica endpoint publicado, Play Billing de pacote final, janela de pagamento, compra, entrega, ACK ou RTDN real. O caminho de consulta existente foi testado pela UI do app.

## Preservação e evidências

Conta administrativa fictícia anterior restaurada no app, em Acompanhamento de ponto; nenhum formulário estava aberto antes de atualizar. Configuração local anterior de assinaturas restaurada a partir de output/qa52-config-anterior.json. Flags foram alteradas somente no emulador e somente para fixture QA52; nenhum gate remoto ativado. Sessão diagnóstica encerrada e global removido; forward CDP9223 removido. Emuladores locais permanecem ativos com snapshot anterior importado e fixture separada, sem substituir o export original output/fcm43-preservado.

APK final SHA256: 5AC4C2932F1BD4902BB26274082C9739D37D5CBF67022E958680F1A1C020F01D. Binários, capturas, fixtures e diagnóstico em output ignorado, sem upload. Histórico local em qa52-build-final.log, qa52-sync-final.log, qa52-gradle-revisado.log e qa52-testes.log. Erro inicial de timeout com aparelho em descanso não conta como teste aprovado.

## O que falta

- [ ] Revisão de implantação da nova callable/consulta e cliente compatíveis, com grupo QA e gates explícitos antes de habilitar início.
- [ ] Candidata com pacote Play correto, maior versionCode conferido, plano-base ativo controladamente e teste de janela de pagamento fictício.
- [ ] Compra/API/direitos/cotas/ACK/RTDN e demais estados/canais #9/#15. Verificação bancária #12 continua aguardando retorno externo.

#9 Em andamento, #15 Em validação. Nenhuma compra, cobrança, AAB ou publicação Play/PWA/Functions. #14 cancelada permanece fora do escopo.
