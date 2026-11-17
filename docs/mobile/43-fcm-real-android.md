# FCM real no Android — 17/11/2026

## Resultado desta rodada

- [x] Configuração FCM dedicada reconhecida no APK debug; permissão Android concedida pelo diálogo e cadastro autenticado da instalação.
- [x] Entrega real em primeiro plano: aviso interno de refeição legível, com Abrir tela/Fechar; Abrir tela levou a Alimentação.
- [x] Entrega real em segundo plano: notificação nativa com título, texto, identidade visual e indicação Refeições. Partindo de Minha conta, tocar o aviso abriu Alimentação com a sessão fictícia preservada.
- [x] Mensagem enviada ao mesmo token com outro UID/grupo foi recebida e rejeitada: diagnóstico descartada_contexto, sem novo diálogo ou navegação.
- [x] 15 testes direcionados aprovados, zero falhas/ignorados; lint de App.jsx, build Vite/sync e compilação final Android aprovados.
- [ ] Disparo de negócio completo no backend compatível e regressão da candidata final. Estes resultados não certificam Scheduler, app encerrado, todas as categorias, troca real de conta/grupo ou produção.

## Correção e aprendizado

Em `src/App.jsx`, o componente NotificacoesAndroid era excluído sempre que `ambiente.emuladores` fosse true. O ambiente híbrido usa FCM real com Auth/Firestore/Functions locais: recebimento nativo funcionava, mas não existia componente React para apresentar o aviso em primeiro plano ou processar o toque.

A condição agora exclui o destino `emuladores` (demo), permitindo o destino `teste` dedicado mesmo com dados emulados. Não foram removidas as validações nativas de configuração, projeto, permissão, UID/grupo e expiração. O teste físico reproduziu a falha antes da alteração e confirmou apresentação/navegação depois dela. A mudança não habilita o envio do backend em emuladores.

`functions/push.cjs` continua retornando zero ao detectar emuladores. Para testar transporte/interface sem enfraquecer essa guarda, o emissor local de QA usa o construtor real `montarMensagem`, credencial impersonada restrita ao projeto dedicado e somente o registro atual da conta fictícia deste Samsung. Assim, aceitação FCM, recebimento nativo e efeito visual foram conferidos separadamente. Não apresentar esse emissor como teste do Scheduler ou gatilho de produção.

## Ambiente reproduzível e preservação

Projeto existente `ap1303-android-push-teste`, Android `br.dev.acstech.ap1303.dev`, Samsung R9XXA0AHCEJ. Conta/grupo fictícios `push43-admin`/`push43-grupo-a`. FCM/Installations reais; dados exclusivamente locais. Sem novas identidades, permissões IAM ou chaves privadas. Credencial temporária restaurada fora do repositório; nenhum token/segredo impresso.

Os emuladores demo anteriores continuam nas portas9098/8877/5007, com seus dados preservados. `firebase.push-emulator.json` permite uma segunda instância local isolada: Auth9097, Firestore8876, Functions5006, hub4402. Para iniciar, usar o projeto dedicado explicitamente e a credencial temporária autorizada; nunca alias default. Configuração fica na raiz porque o CLI não resolveu corretamente o source Functions absoluto quando a configuração estava em output.

Build: `VITE_AP1303_DESTINO=teste`, `VITE_TEST_FIREBASE_EMULADORES=true`, `VITE_EMULATOR_HOST=127.0.0.1`, depois build:mobile:dev e cap:sync:android. O google-services dedicado existente foi mantido. Não usar --usb neste cenário: essa opção seleciona demo deliberadamente.

Reverses atuais do aparelho: tcp9098→9097, tcp8877→8876, tcp5007→5006. Portanto, o APK debug atual usa a instância FCM dedicada, não o demo anterior. Para voltar ao APK demo é necessário reconstruir com --usb e restaurar os três reverses para as portas iguais. Não cruzar os dados dos projetos. O arquivo .env.mobile.local não foi alterado.

Primeira inicialização isolada falhou no carregamento de Functions por resolução de caminho; fixtures foram exportadas e importadas antes do reinício com configuração na raiz. Login fictício foi refeito após a atualização/reconfiguração do ambiente; não afirmar sessão preservada entre builds/instâncias. A suspensão revogou o token anterior; houve resposta registration-token-not-registered, seguida de nova ativação válida. Um registro antigo ficou no emulador; o emissor selecionou somente o registro mais recente do mesmo dono. Não foi feita limpeza remota/global para esconder essa limitação.

## Evidências e próximos passos

APK final SHA256: `9D51DF7EE0E6F51100E49CC99ACA1A0FA68C0C27299B9863E8C4EB3A1EB829A5`.

Arquivos locais em output/: fcm43-testes.log, fcm43-build-final.log, fcm43-sync-final.log, fcm43-gradle-final.log, fcm43-etapas.log, fcm43-envios.jsonl, fcm43-primeiro-plano.png e fcm43-segundo-plano.png. A captura de bandeja contém avisos de outros apps e permanece local, sem upload ao GitHub. Captura final issue16-android-tela-atual.png mostrou Alimentação/Admin Ficticio Push43 após o toque. Uma captura anterior mostrou apenas descanso do Android e foi substituída; não conta como aprovação.

As primeiras tentativas chegaram quando o aparelho já estava em descanso e mostraram notificações de segundo plano. Repetição com primeiro plano confirmado demonstrou a falha React e a correção. Mensagens distintas geram avisos distintos; os dois avisos QA vistos na bandeja eram envios diferentes, não evidência de duplicação do mesmo evento. TTL de QA: cinco minutos.

Diagnóstico temporário AP1303Push retornou a WARN e forward CDP9223 foi removido. Permissão de notificações permanece concedida e conta fictícia ativa no debug. Não foram modificadas configurações globais de energia, Wi-Fi ou bloqueio. Pacote Play preservado; sem deploy, push Git, publicação, AAB ou cobrança. #16 permanece Em andamento; próxima frente funcional V4/V5, mantendo envio de negócio/candidata nos critérios de entrega.
