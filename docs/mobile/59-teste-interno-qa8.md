# Play QA 8 disponível no teste interno — 18/11/2026

## Resultado observado

Enviado o AAB do roteiro58 à faixa de teste interno do AP1303, após reconfirmar maior código publicado7 e hash local do arquivo. Play processou o pacote8 e confirmou lançamento **8 (1.0.0) - QA assinaturas**, **Disponível para testadores internos**, data exibida18/11 às15:46. Nenhuma promoção para Produção.

Artefato: `output/Ta-no-Ponto-8-1.0.0-Play-QA.aab`. SHA-256: `ad646d3a602eabab6ac1d8b564ac6d8008019284a1bb700af9a6b13041f52d1a`. Mesmo arquivo assinado/inspecionado no roteiro58; não reconstruído nem reinstalado por USB. Release interno do Console: `/tracks/4701579709408729258/releases/7` (o ID7 da release não é o versionCode8 do pacote).

## Revisão da Play

- Zero erros bloqueantes e dois avisos: ausência de arquivo de desofuscação e de símbolos de depuração nativos.
- Zero dispositivos que deixaram de ser compatíveis em todos os formatos apresentados; telefone12.543 e tablet6.851 preservados.
- Pacote8 incluído, pacote7 anterior não incluído na nova versão.
- Notas pt-BR: versão interna de homologação, refinamentos de interface/cadastro/PDF e preparação do fluxo controlado de assinaturas para testes autorizados.
- Após Salvar e publicar e confirmação, a faixa mostrou explicitamente Disponível para testadores internos.

## Código e proteção de versão

Nenhuma mudança funcional no app/backend nesta rodada. `android/release.local.json` ignorado agora mantém código8 com `versionCodeDisponivel=false`, porque o código já foi consumido no upload. A guardada existente impede reutilização acidental; o próximo pacote exige nova conferência e código disponível. Não alterar o registro histórico58, que descreve o estado antes do envio.

Nenhuma suíte repetida: artefato58 preservado e hash reconferido. Não atribuir homologação física ou de compra à aprovação da estrutura pela loja. Teste interno é distribuição aos testadores; não comprova concessão de direitos, ACK, RTDN ou estados de assinatura.

## Bloqueios e próximos testes

Perfil de pagamentos reconferido em leitura: Play ainda solicita verificar a conta bancária para fazer/receber pagamentos. Dados bancários não registrados aqui; conclusão pelo titular/Google continua pendente. Nenhuma edição bancária, ativação de plano-base ou alteração de gate/grupo remoto nesta rodada; estado bloqueado do roteiro58 preservado, sem nova leitura de Firestore.

Titular orientado a atualizar pela mesma conta da Play, sem desinstalar/limpar dados, e confirmar abertura/sessão. Propagação pode levar tempo; o Console informa em geral até1hora, podendo demorar mais. A confirmação física da versão8 ainda não foi recebida nesta rodada. Não confundir nome1.0.0 com prova do código instalado.

Antes da compra: confirmar prontidão externa dos produtos e conta licenciada, atualização8 e fixture correta. Preparar habilitação controlada somente para a fixture e execução acompanhada; conferir meio fictício na janela da loja e cancelar se aparecer pagamento real. Depois validar compra→API→direito/cota→ACK/RTDN e demais estados. Nenhuma compra fictícia ou real iniciada nesta rodada.

#7/#9/#12 permanecem Em andamento; #11 acompanha em validação. Publicação de produção, Mercado Pago, GPS/ponto físico e regressão integrada permanecem pendentes. #14 cancelada.

## Retorno do titular — 18/11/2026

Após o pedido de atualizar pela Play sem desinstalar/limpar dados, titular confirmou: “Abriu e manteve a conta”. Abertura e preservação da sessão após a atualização aprovadas por relato do usuário. Sem leitura independente do versionCode instalado; não comprova compra, persistência integral, GPS ou regressão completa. Supera a pendência de retorno básico acima. Prontidão externa bancária/produtos e compra fictícia completa continuam pendentes; nenhuma ativação ou cobrança nesta confirmação.
