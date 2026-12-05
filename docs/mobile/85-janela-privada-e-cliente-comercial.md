# Retomada Play — janela privada e adequação comercial local

03-12-2026. Aceite do hotfix #30 informado pelo titular. Retomadas #9/#12/#15, reaproveitando banco validado, produtos/bases/preços, Developer API, RTDN, QA56/57 e AAB11. Sem repetir auditoria, login ou configuração externa. Nenhum deploy, ativação remota ou novo AAB autorizado nesta rodada.

## Ações indispensáveis do titular

1. Na Play Console, ativar/conferir somente as bases mensais existentes: Prata R$14,90, Ouro R$29,90, Diamante R$49,90. Não criar outros produtos ou refazer banco/API/RTDN.
2. Usar o aplicativo oficial código11 instalado/atualizado pela faixa interna, com a conta Google licenciada já confirmada e login Firebase da fixture fictícia conhecida. A conta Google que paga e a conta do aplicativo são contextos distintos. Não usar `.dev` nem grupo real.
3. Avisar quando estiver pronto para abrir a sessão privada. Após a abertura controlada dos gates, em Planos escolher primeiro “Testar prata” e confirmar SOMENTE se a Play mostrar meio de pagamento de teste (“sempre aprova”). Se mostrar cobrança real, cancelar. Depois usar “Consultar compras de teste”/“Atualizar consulta do plano”. Não tentar contratar os três planos em sequência na mesma conta: duplicação/troca de assinatura continua bloqueada.

Não pedir outra validação bancária, novo cadastro de produtos, nova candidata ou login pelo agente. Teste de licença evita cobrança real; faixa interna por si só não a evita. Referência: https://developer.android.com/google/play/billing/test.

## Janela preparada, ainda fechada

`scripts/preparar-janela-play.cjs` reaproveita os IDs da fixture privada conhecida no inventário QA55. A execução autorizada foi somente leitura: grupo ativo, titular/vínculo/perfil/Auth ativos, sem exclusão, assinatura/compra anterior ou reserva vigente; gates atuais desligados e configuração pública não habilitada. Não houve inventário geral de uso/dados.

Plano privado ignorado pelo Git em `output/monetizacao/janela-privada.json`: snapshot dos controles e proposta dos cinco gates QA/allowlist de um único grupo, por 30 minutos, com habilitação de assinaturas apenas nessa fixture (atualmente em transição). Não concede plano, não altera membros/cotas/dados reais. IDs e dados da conta não entram neste relatório.

A abertura exige autorização específica de escrita remota, prontidão do titular e revalidação somente dos controles da sessão. Reaproveitar a abertura/restauração QA57 com snapshot novo; não executar o antigo fechamento que presume inexistência de compra após uma compra bem-sucedida. Fechar os gates ao final sem apagar recibos/direitos/eventos. Se o ciclo ACK/RTDN ainda estiver pendente, manter acompanhamento em janela autorizada; fechar gates impede os handlers de concluir enquanto estiverem fechados. A duração proposta não é um TTL imposto pelo backend antigo: abertura e fechamento precisam de acompanhamento explícito. Nenhuma janela foi aberta nesta rodada.

## Adequação local para primeira contratação real

- Política compartilhada do servidor separa QA e comercial. Gates comerciais são independentes: `comercialAtivo`, `inicioCompraComercialAtivo`, `entregaComercialAtiva`, `direitosComerciaisHomologados`, `reconhecimentoComercialAtivo` e `comercialGruposPermitidos`. Todos ausentes equivalem a fechado; nenhum valor remoto foi criado. Sobreposição do grupo na allowlist QA bloqueia o circuito comercial.
- Novas callables locais `autorizarInicioCompraPlayComercial` e `processarCompraPlayComercial`. Modo fixado no servidor, não pelo request. Endpoints QA mantêm recusa de compra real; comercial recusa compra de teste. Produto/base/pacote, titular, obfuscated account, token, estado e validade continuam validados pela Developer API, nunca pelo payload/RTDN.
- Reaproveitadas reserva, limitação de chamadas, vínculo imutável de token, dupla validação de contexto, entrega atômica/idempotente, leases e ACK somente após entrega durável. Fila RTDN/reconciliação distingue o circuito pelo recibo privado. Restauração do mesmo token não duplica nem renova direitos com resposta antiga; cancelamento/expiração preservam cadastros.
- Planos/ponte/fluxo existente reutilizados para contratar/restaurar em modo comercial, condicionado à consulta do servidor e ao gate nativo. Preços exibidos pela loja. Sem SDK, dependência, integração de pagamento ou produto novo.
- `ap1303PlayComercial` é opt-in exclusivo de release assinado; não aceita QA/debug/artefato local. Validador exige `assinaturasComerciaisAprovadas`, `homologacaoPlayCompraAprovada`, `backendComprasReaisValidado`, `planosBaseAtivosConferidos` e código superior ao maior informado na Play, nunca reaproveitando11. Configurações locais existentes NÃO foram habilitadas. Padrão release/debug continua Billing=false; QA mantém opt-in próprio. AAB11 existente não incorpora esse código novo.

Referência de segurança/ACK: https://developer.android.com/google/play/billing/security e https://developer.android.com/google/play/billing/integrate.

## Evidências e limites

- 45 testes de cobrança/cliente/ponte aprovados (incluindo sete novos comerciais). Outros dez testes de guardas release/QA/comercial aprovados. São testes locais com mocks; não comprovam compra licenciada real, Developer API remota, entrega remota, ACK ou RTDN de compra.
- Lint global aprovado; lint do delta posterior de guardas/mensagens aprovado. Sintaxe Functions conferida. Build web `mobile-release` aprovado em7,51s, saída isolada `output/monetizacao/mobile-web`, sem sync/Gradle/pacote. Suíte completa não repetida. Nenhum emulador novo instalado/iniciado.
- Um teste de cliente inicialmente usou nome de campo incorreto na fixture (`planoBaseId`); corrigida para o contrato existente `planoBase`, sem mudança de contrato produtivo. Cenário de cancelamento ajustado para executar ACK inicial antes do cancelamento, como a sequência coberta. Resultados finais acima.
- AAB11 original preservado: SHA256 `84B459E4F149B9042055C749323593779328784A9D2F2F374D28AB3A983875E5`. Sem APK, novo AAB ou alteração do artefato enviado.
- Hotfixes #30 já são ancestrais da futura candidata: `737fe6d` e `05dcf6c`. Alteração gerada preexistente em `android/capacitor.settings.gradle` preservada fora do commit. Root QA10 e Free9 não editados.

## Antes da candidata comercial futura

Homologar compra licenciada no AAB11 e observar API→entrega/cotas→ACK→RTDN reais. Validar delta comercial em integração Firestore e SDK, revisar implantação seletiva e só então obter autorização específica de deploy/backend/gates e geração da candidata nova. Não anunciar comercial homologado com base nos mocks.

Troca de produto/canal, nova compra após assinatura anterior e cadeia `linkedPurchaseToken` continuam recusadas conservadoramente; não há migração automática nem promessa de upgrade/downgrade. Isso preserva as proteções existentes e permanece pendência explícita da #15, a tratar conforme os cenários da homologação. Não ampliar esse escopo silenciosamente para acelerar lançamento.

Logs: `output/monetizacao-testes-final.log`, `monetizacao-android-guardas.log`, `monetizacao-lint-final.log`, `monetizacao-lint-delta.log`, `monetizacao-build-mobile.log`. Scripts/relatório sem credenciais ou tokens de compra. Issues permanecem abertas.
