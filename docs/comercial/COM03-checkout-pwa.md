# COM03 — Checkout PWA e primeira comunicação

05/12/2026 · Fortaleza. Continuação local da branch `comercial/pwa-assinaturas`, base publicada informada `1122164`, COM01 `1284353`, COM02 `058b36b`.

## Aceite oficial do titular

Em 05/12/2026, o titular homologou oficialmente a COM03: **todos os nove critérios de homologação visual foram aprovados, sem necessidade de ajustes**. Aceite referente à implementação local `7ae2c63` e à prévia apresentada. Os nove critérios não foram enumerados novamente nesta comunicação; registra-se a aprovação integral conforme declaração expressa do titular.

Esta rodada é exclusivamente documental. Não foram repetidos testes visuais, builds ou implementações já aprovadas. A homologação visual não representa homologação externa Mercado Pago nem autorização de comunicação, criação de assinatura, cobrança, abertura de gates, push ou deploy. Gates externos permanecem fechados; aguarda-se autorização específica para comunicação com o Mercado Pago.

O resultado da investigação restrita das variáveis herdadas consta no [relatório do incidente](COM03-incidente-ambiente.md), sem valores secretos. As correções de execução segura e seu teste foram preparados na rodada anterior e permanecem como alterações locais fora deste commit documental.

## Entregue

Tela de Planos DS2 existente recebe botões web nos mesmos cards, confirmação do preço mensal por grupo e redirecionamento validado ao checkout hospedado. Cards, benefícios e tokens foram reaproveitados; nenhuma revisão global do Design System. Preços servidor: Prata R$14,90, Ouro R$29,90, Diamante R$49,90.

O contrato servidor em `functions/assinaturas-mp-checkout.cjs` reaproveita reserva transacional Play/web e criação da COM02. UID autenticado determina vínculo/grupo; titularidade, perfil, exclusão e gates são revalidados. Navegador só envia plano, periodicidade e chave idempotente. Não aceita preço, grupo, credenciais, cliente HTTP, URL de retorno ou autorização simulada enviados pelo usuário.

A mesma tentativa persiste em sessionStorage por sessão/grupo, sem segredos; ref síncrona e botões desabilitados bloqueiam cliques repetidos. O backend continua responsável pela concorrência entre abas/aparelhos/canais. Falha com resultado desconhecido mantém a chave; somente confirmação servidor de encerramento permite iniciar outra tentativa. A consulta não expõe recibos, token ou dados de cartão.

Mensagens: disponível, processamento, pendência, ativo, recusa, carência, cancelamento, troca programada, falha, titularidade e outro canal. Retorno `checkout=retorno`, inclusive com `status=approved` forjado, não altera benefícios. Consultas periódicas limitadas e atualização manual aguardam o servidor. Os benefícios exibidos seguem `consultarAssinatura`, nunca query string ou resposta de criação.

Serviço web bloqueia plataformas nativas antes de importar Firebase/acionar callable. Android mantém Play; não oferece botão/link Mercado Pago. Não houve geração APK/AAB ou alteração da branch Android standby.

Os nomes `consultarCheckoutWeb`/`iniciarCheckoutWeb` estão preparados no cliente e no contrato servidor, mas **não foram exportados no index produtivo nem implantados**. Na aplicação normal, ausência desses endpoints mantém contratação indisponível. O passo futuro de publicação deverá revisar autenticação da entrada callable e configuração exclusiva de ambiente. Esta entrega exercita as funções reais por servidor de prévia local, com respostas MP simuladas.

## Prévia e reprodução

URL local: **http://127.0.0.1:5313/docs/comercial/com03-preview.html**.

Somente loopback; dados fictícios em `demo-com01`, Firestore `127.0.0.1:8893`. Vite usa configuração própria, sem carregar arquivos de ambiente privados. O plugin de prévia substitui serviços Firebase do navegador por rotas de fixture e chama o backend comercial real no servidor com transporte MP simulado. Nenhum token é necessário. Não abrir essa prévia à internet; suas rotas de fixture não são endpoints públicos de contratação.

Selecione o cenário no controle acima dos cards. Uma contratação abre checkout local claramente identificado como simulado. “Voltar ao PWA sem confirmar pagamento” mantém Free/pendente. O botão separado de simulação financeira consulta recursos fictícios pelo worker real antes de conceder benefícios na fixture. Essa ação não chama Mercado Pago.

Para iniciar novamente, em dois terminais locais:

```powershell
Set-Location 'C:\Users\ander\projetos\app-ponto-3\.worktrees\comercial-pwa-assinaturas'
node scripts/comercial-local-seguro.mjs emuladores
# Segundo terminal:
node scripts/comercial-local-seguro.mjs previa
```

Se o emulador demo já estiver ativo, iniciar só o segundo comando. Encerrar processos com Ctrl+C. Nenhuma exportação/produção é necessária.

## Credenciais e consulta de identidade — ação pessoal do titular

Conferidos por existência/ignore, sem leitura de conteúdo: `functions/.secret.local` e `functions/.env.mp.local` ainda não existiam nesta rodada; ambos são ignorados pelo Git. Nenhum segredo foi criado, solicitado pelo chat ou usado em chamada MP.

No seu terminal privado, execute o procedimento COM02:

```powershell
Set-Location 'C:\Users\ander\projetos\app-ponto-3\.worktrees\comercial-pwa-assinaturas'
powershell.exe -NoProfile -File scripts/configurar-segredos-mp-local.ps1
git check-ignore --no-index functions/.secret.local functions/.env.mp.local
```

O prompt usa entrada mascarada; o valor não integra a linha de comando/histórico nem deve ser impresso. Use apenas Access Token do vendedor fictício `3845624826`, aplicação `4454308396319280`, comprador `3845972436`; confirme a aplicação no painel. Nunca usar credencial comercial verdadeira. Não executar o preenchimento pelo agente nem colar valores no chat. Assinatura secreta, quando disponível, é adicionada privadamente com `-AdicionarWebhook`. Gates nascem fechados.

Consulta preparada, **não executada**:

```powershell
node.exe --env-file=functions/.secret.local --env-file=functions/.env.mp.local scripts/mercado-pago-local.cjs identidade
```

Antes dela, solicitar autorização específica para uma consulta somente leitura GET `/users/me`, com vendedor fictício. Somente após autorização, o titular habilita os controles locais/de comunicação necessários; criação, alteração e notificações permanecem fechados. A consulta confirma ID, MLB e `test_user`, sem imprimir a resposta completa. Identidade divergente bloqueia operação. `APP_USR` sozinho não prova ambiente/aplicação. Esta missão não abriu gates externos nem executou consulta.

## HTTPS de homologação

Reaproveitado receptor/worker COM02. Opção econômica: emulador demo + receptor dedicado `127.0.0.1:5319` + Cloudflare Quick Tunnel temporário, após autorização específica. Serviço gratuito para teste; depende da máquina/internet e instalação de cloudflared, sem SLA ou hostname fixo. [Documentação oficial](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/), [gratuidade para testes](https://developers.cloudflare.com/workers/wrangler/commands/tunnel/).

URL futura: `https://HOST_GERADO.trycloudflare.com/mercado-pago/teste/webhook`. Não existe endpoint HTTPS disponibilizado nesta missão. Expor apenas receptor, nunca Firestore, UI de emulador ou prévia de checkout. HMAC obrigatório, pois qualquer pessoa com a URL alcança o receptor. O titular configura tópicos/chave conforme COM02 após autorização, confirmando diferenças de notificações assinadas/teste. Encerrar: cancelar assinaturas fictícias conhecidas quando autorizado, fechar gates, parar túnel/receptor e retirar URL temporária do painel. Não criar projeto, contratar serviço ou implantar Function para esta preparação.

Checkout hospedado segue [Assinaturas com pagamento pendente](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/integration-configuration/subscription-no-associated-plan/pending-payments): status pending e link hospedado; autorização contratual não é confirmação financeira. Carência, troca no próximo ciclo, cancelamento pago, uma assinatura/grupo e históricos seguem COM02.

## Evidências

Testes direcionados em `tests/com03-checkout.test.mjs`, `tests/com03-checkout-emulador.test.cjs`, `tests/com03-checkout.browser.mjs` e regressão `tests/pwa-planos.test.mjs`. Logs ignorados em `output/com03-*`; capturas/medições em `output/com03/`. Unitários/SSR e regressões Play: 32 aprovados. Integração COM03 Firestore: 5 aprovados. Navegador Chrome isolado: três planos, dez estados, larguras 320/390/768/1440, sem overflow horizontal, botões de pelo menos 44px, um POST por clique duplo, retorno mantendo Free e Android sem contratação web; zero exceções e zero requisições externas. Capturas mobile/desktop e confirmação mensal conferidas visualmente. Build web e lint aprovados. Sem repetição de homologação física ou módulos não modificados.

Incidente local corrigido: CLI Firebase registrou variáveis herdadas em diagnóstico. Registros de ambiente removidos dos logs gerados, sem versionamento; reinício preparado com ambiente reduzido. Não há token MP configurado, mas esse incidente impede declarar ausência absoluta de exposição de variáveis do host nesta conversa. Nenhum valor foi incluído no código/documentação/commit.

## Próximo passo e autorizações

Homologação visual concluída pelo titular. Aguardar a resolução das chaves expostas e autorização específica antes de configurar credencial ou comunicar com Mercado Pago. Criação de assinatura, túnel HTTPS, Webhooks externos, deploy, gates comerciais e cobrança continuam sem autorização. Nenhuma homologação sandbox externa foi concluída. Sem push/merge, dados de produção, alteração do PWA publicado, APK/AAB ou AAB15.
