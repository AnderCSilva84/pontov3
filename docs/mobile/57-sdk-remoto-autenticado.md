# SDK remoto autenticado — 18/11/2026

Rodada #9/#12/#7 após implantação56. Titular autorizou avançar com definição do grupo QA e chamada autenticada. Foi usada a fixture fictícia Free já confirmada na rodada27, somente para consulta/reserva: grupo, titularidade, cadastros, cotas e direitos não foram alterados.

## Execução aprovada

- [x] Usuário entrou na própria conta fictícia em página local127.0.0.1:5175, digitando a senha diretamente para o Firebase. SDK Firebase Web real, projeto ponto-app-1c55a, endpoints us-central1 remotos; sem emuladores, custom token administrativo ou senha enviada ao chat/logs.
- [x] Pré-checagem remota de Auth ativo, titular/admin/vínculo correto, grupo comercial ativo, sem exclusão, assinatura anterior, compra ou reserva existente.
- [x] Habilitação temporária dos cinco gates restrita somente à fixture conhecida. O documento de configuração originalmente não existia; foi criado temporariamente e removido na restauração, preservando exatamente a ausência original e o comportamento padrão desligado.
- [x] Consultar assinatura pelo SDK remoto retornou modo=ativo, titular=true e disponibilidade QA/início=true. Modo ativo é regime comercial, não assinatura paga: o grupo permaneceu Free.
- [x] Primeiro pedido autorizarInicioCompraPlayTeste, produto ta_no_ponto_prata: autorizada=true, teste=true, prazo15min. Criou somente reserva privada por grupo.
- [x] Repetição imediata negada com functions/resource-exhausted, sem segunda reserva nem abertura de pagamento.
- [x] Após o teste, cinco gates desligados/nenhum grupo permitido; configuração original ausente restaurada e reconferida por leitura independente.
- [x] Inventário do grupo igual à fotografia55; nenhum direito, compra ou entrega criado. Reserva privada permanece como evidência, sujeita ao prazo; não foi apagada para ocultar o ensaio.

[Resultado sanitizado](57-verificacao-sdk-remoto.json). UID/e-mail/grupo exatos e configuração privada permanecem em output ignorado. A página usou autenticação em memória; cliente chama signOut/deleteApp após enviar resultado, sem persistência configurada. Servidor local encerrado após a conferência. Não foi inspecionado o conteúdo de senha, token ou armazenamento privado do navegador.

## Ocorrências do instrumento, sem atribuir falha ao app

1. Primeiro preflight exigia existência do documento de configuração; a ausência legítima significa gates desligados. Instrumento corrigido para preservar esse estado. Esse ensaio abortou antes de habilitar gates/chamar a Function.
2. Uma execução posterior expirou sem resposta da página após reinício do servidor local. Gates restaurados automaticamente; nenhuma reserva/direito/compra criado nesse ensaio. Navegador mostrou ERR_CONNECTION_REFUSED no canal de controle local, não falha da callable.
3. Recuperação de conexão do instrumento corrigida e novo login solicitado ao titular. Conexão ativa foi comprovada antes da execução final aprovada. As tentativas anteriores não contam como aprovação.

Nenhuma alteração de código de produto ou novo deploy nesta rodada. Os instrumentos temporários não integram APK/PWA. Não repetir suítes locais408/68 como se fossem novos testes: esta evidência é a execução autenticada das chamadas reais acima.

## Limites e próxima etapa

- SDK remoto foi exercitado pelo navegador com diagnóstico local e usuário real da fixture; não é prova de SDK na candidata Android assinada nem de Play Billing/Developer API.
- Nenhuma chamada comprar, janela Play, recibo pago, entrega/ACK/RTDN ou assinatura pessoal foi iniciada. Reserva autorizada não equivale a contratação ou concessão de plano.
- [ ] Conferir maior versionCode na Play, preparar configurações/aprovações QA54 e assinatura de candidata compatível. Não reutilizar7 nem presumir8 disponível.
- [ ] Revisar habilitação do grupo para a sessão de compra e produtos/base, conta licenciada e meio fictício antes de confirmar qualquer pagamento.
- [ ] Homologar compra/API/direitos/cotas/ACK/RTDN, cancelamento/expiração/restauração e demais estados/canais.

Não repetir deploy56 ou SDK inicial sem mudança relevante. Próxima frente é preparar a candidata QA positiva com verificações de versão/assinatura, mantendo as pendências bancárias #12 explícitas. Mercado Pago e demais critérios do lançamento continuam no escopo; #14 cancelada. Sem publicação do aplicativo, AAB, migração ou cobrança de assinatura nesta rodada.
