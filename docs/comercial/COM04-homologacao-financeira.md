# COM04 — Homologação financeira fictícia

## Estado atual — suspensa por bloqueio externo (2026-12-05)

Por determinação do titular, COM04 **suspensa temporariamente e bloqueada externamente, não concluída**. Impedimento observado: POST oficial `/users/test` retornou HTTP 403 na única tentativa autorizada; nova compradora/e-mail e homologação financeira continuam pendentes. Não realizar novas tentativas ou investigações sem retomada expressa.

Encerramento executado: os cinco gates privados foram gravados como false (`MP_LOCAL_HABILITADO`, `MP_NOTIFICACOES_TESTE`, `MP_COMUNICACAO_TESTE`, `MP_CRIACAO_TESTE`, `MP_ALTERACAO_TESTE`). Supervisores receberam encerramento; receptor, Cloudflare Quick Tunnel e Firestore Emulator foram encerrados. Verificação local final: nenhuma escuta nas portas 5319 e 8893. Prompt privado residual encerrado. Não houve chamada externa durante o encerramento.

Implementações, documentação e arquivos locais de evidência preservados; nenhum push, merge, deploy ou alteração em produção. Arquivos privados permanecem ignorados pelo Git. O emulador encerrado não teve exportação adicional do banco em memória; a evidência sanitizada da inbox já registrada permanece documentada, sem garantia de restauração futura do conteúdo em memória.

**Ação pendente do titular:** remover/desabilitar no painel Mercado Pago a URL temporária `https://training-aids-welding-fell.trycloudflare.com/mercado-pago/teste/webhook`. O túnel foi encerrado localmente; o painel não foi alterado automaticamente.

A autonomia operacional excepcional terminou com este encerramento seguro. COM05 não iniciada. Retomada exige nova orientação do titular e resolução do impedimento externo; não reabrir serviços ou gates automaticamente.

## Autorização e escopo

Titular autorizou exclusivamente contas fictícias validadas: vendedor 3845624826, aplicação 4454308396319280, comprador 3845972436; plano Prata BRL 14,90 mensal. Sem cartão real, cobrança real, Firebase produtivo, deploy, push/merge ou COM05. Pagamento hospedado exige intervenção pessoal do titular; login e preenchimento de cartão não serão automatizados.

## Simulação oficial de Webhook confirmada

Titular relatou envio pelo painel: payment.updated, data.id 123456, type payment, live_mode false, vendedor 3845624826, HTTP 201 Created. Consulta restrita ao Firestore Emulator demo-com01 encontrou **um documento mp_inbox correspondente** a recurso 123456/tópico payment/ambiente teste. O receptor só persiste após HMAC válido.

O corpo original completo não é armazenado pela inbox; action/live_mode/vendedor detalhados acima são evidência relatada pelo titular, não campos lidos do documento persistido. O documento foi classificado como `simulacao_painel`, fila `mp_simulacao_painel`, `naoFinanceiro=true`. Nenhuma consulta ao pagamento 123456 será feita; não é prova financeira e não concede benefício.

## Preparação operacional

Criada somente fixture própria no emulador: com04_grupo_ficticio/com04_titular_ficticio. Reaproveitados catálogo, reserva transacional, adaptador, criação/reconciliação/cancelamento e worker existentes. Script operacional `com04-financeiro.cjs` é chamado pelo iniciador seguro com `financeiro preparar|criar|consultar|processar|cancelar|reconciliar-criacao`.

Cada operação abre somente os gates necessários e os fecha em finally. Estado/chave de idempotência e URL do contrato permanecem em output/com04/financeiro.local.json ignorado. Não imprimir arquivo completo. Uma resposta desconhecida não permite criar outra assinatura; usar apenas reconciliação. Repetição de reserva com a mesma chave é verificada localmente, sem POST adicional. Não repetir suites locais já aprovadas.

Retorno do checkout usa página do próprio Mercado Pago; não utiliza PWA/Firebase produtivo nem amplia as rotas expostas no túnel. Somente recurso conhecido da assinatura/fatura/pagamento da fixture poderá entrar no worker; evento 123456 e validações técnicas estão excluídos.

O e-mail do comprador fictício estava ausente na configuração privada. Abriu-se janela mascarada para o titular fornecer somente esse identificador da conta 3845972436; nenhum pedido de senha/token. A criação aguarda esse preenchimento. Nenhuma assinatura externa foi criada durante a preparação.

## Matriz de evidências — atualizar somente com resultados observados

### Bloqueio do identificador do comprador — 2026-12-05

#### Tentativa autorizada de substituição pela API

Após autorização expressa do titular, executado **um único POST** para `https://api.mercadopago.com/users/test`, com `site_id=MLB` e descrição COM04. Execução pelo iniciador com lista restrita de variáveis. Resultado externo observado: **HTTP 403 Forbidden**. Nenhuma repetição automática, nova assinatura, pagamento ou chamada financeira. Não foi obtida nova identidade/e-mail; configuração local da compradora original e credenciais da vendedora foram preservadas. Os gates de comunicação financeira, criação e alteração permaneceram false.

O código de status comprova recusa de acesso, mas não determina sozinho se a causa é permissão, política da conta/aplicação ou restrição desse recurso. Não declarar token inválido: a identidade da vendedora foi validada anteriormente. Não alternar para endpoint legado nem outra credencial automaticamente. Próxima intervenção necessária: suporte Mercado Pago Developers confirmar a habilitação do POST `/users/test` para a aplicação de teste 4454308396319280 e vendedora fictícia 3845624826, ou orientar recuperação do e-mail da compradora existente 3845972436. Enviar somente esses identificadores e HTTP 403, jamais token/cabeçalhos.

Script `scripts/com04-nova-compradora.mjs` registra a tentativa antes da chamada, bloqueia repetição automática e somente aceita configuração da nova compradora após resposta oficial bem-sucedida, ID distinto, site MLB, estado active, e-mail testuser.com e credenciais retornadas pelo endpoint de criação de teste. Artefato operacional `output/com04/nova-compradora.local.json` ignorado pelo Git contém apenas estado rejeitado/HTTP nesta tentativa. Verificado que esse caminho e os dois arquivos privados são ignorados e não versionados. Não há nova compradora autorizável sem criação/validação bem-sucedida.

Titular confirmou que o painel apresenta somente o usuário TESTUSER6962773017106169956, ID 3845972436. Esse nome não comprova um endereço de e-mail; não concatenar domínio nem deduzir endereço pelo ID. A entrada privada permanece pendente e não se deve solicitar repetidamente o mesmo dado ausente no painel.

Pesquisa na documentação oficial:

- [Criar assinatura](https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/create-preapproval/post): `payer_email` é obrigatório. Não há substituição documentada por nickname ou apenas `payer_id` nesse contrato de criação.
- [Contas de teste de Assinaturas](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/additional-content/your-integrations/test/accounts): lista ID, usuário, senha e código de verificação; não documenta recuperação do e-mail de uma conta existente a partir do nickname.
- [Criar usuário de teste](https://www.mercadopago.com.br/developers/en/reference/test_user/_users_test/post): POST `/users/test` documenta `email` na resposta de criação. Isso cria outra identidade; não recupera o e-mail da compradora já validada. Não foi executado, pois o escopo financeiro está restrito às contas previamente validadas.
- [Teste de compra de Assinaturas](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/integration-test/payment-approval): prevê login com usuário/senha de teste e uso de cartão de teste. Esse login pertence ao titular e não será automatizado.

Não foi encontrado procedimento oficial Mercado Pago para obter, com o token do vendedor, o e-mail privado da compradora existente. Não extrapolar endpoints de Mercado Livre nem enviar o token a outro domínio. Próxima intervenção indispensável: titular acessar pessoalmente a conta fictícia compradora pelo usuário de teste e verificar os dados da própria conta; caso o e-mail também não esteja disponível ali, solicitar ao suporte Developers sua recuperação para o ID conhecido. Alternativa documentada: uma nova conta via API com captura privada do e-mail devolvido, condicionada à autorização para substituir a compradora e à validação da nova identidade antes de qualquer assinatura.

Nesta investigação houve somente consulta pública à documentação e registro local: nenhuma chamada autenticada, criação de conta/assinatura ou cobrança. Bloqueio preservado antes da criação financeira; nenhum endereço inventado.

| Cenário | Estado nesta preparação |
| --- | --- |
| Recepção oficial de simulação | Confirmada na inbox, não financeira |
| Reserva/idempotência/cotas/ciclos locais | Evidências COM01–COM03 reaproveitadas, sem repetição |
| Criação externa Prata | Pendente do identificador privado do comprador |
| Pagamento fictício | Pendente de checkout e ação do titular |
| Reconciliação/benefícios externos | Pendente de pagamento aprovado consultado |
| Cancelamento externo | Pendente de contrato conhecido |
| Renovação/carência/expiração/recontratação externas | Dependem dos recursos reais do sandbox e do tempo de ciclo; não acelerar nem inventar prova |

Ao finalizar o ensaio: confirmar cancelamento das assinaturas fictícias conhecidas quando aplicável, fechar todos os gates e encerrar receptor/túnel/emulador gerenciados. O titular remove a URL temporária no painel pessoalmente. Não interromper serviços enquanto houver pagamento em curso ou resultado de criação/cancelamento não reconciliado sem registrar o bloqueio.
