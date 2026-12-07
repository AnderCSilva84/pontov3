# COM04 — Etapas B/C: identidade e preparação Webhooks

## Evidência sanitizada

Após autorização expressa do titular, foi executada exclusivamente uma consulta autenticada GET `https://api.mercadopago.com/users/me`, por `node scripts/comercial-local-seguro.mjs identidade`. Saída zero: autenticação válida; vendedor **3845624826**; site **MLB**; condição **test_user** confirmada. Sem retries, operações financeiras ou alteração de gates. Não foram registrados token, cabeçalhos, e-mail ou resposta integral. Esta evidência corresponde à execução já realizada na Etapa B, não a nova consulta na Etapa C.

O token não foi comprovado como vinculado à aplicação **4454308396319280**. `/users/me` valida o vendedor, não a aplicação. A configuração local de Application ID não é atestado externo.

## Comprovação da aplicação

Na documentação oficial consultada nesta etapa não foi identificado endpoint de introspecção apropriado e documentado para atestar a aplicação de um Access Token existente. Não se afirma inexistência absoluta de API; não se inventa endpoint, não se interpreta parte do token como prova e não se repete `/users/me`.

Procedimento manual pelo titular:

1. Entrar pessoalmente no Mercado Pago Developers, na conta fictícia vendedora já validada. Confirmar a conta antes de acessar credenciais.
2. Abrir **Suas integrações**, selecionar a aplicação e conferir **Application ID 4454308396319280** em Dados/Detalhes da integração. Não usar a aplicação comercial verdadeira.
3. Dentro dessa mesma aplicação, selecionar **Teste** no seletor de ambiente e abrir **Credenciais** (no menu lateral ou bloco de Início), conforme a documentação atual de Assinaturas. Conferir também o bloco da conta de teste e sua correspondência ao vendedor validado. Confirmar que o Access Token configurado localmente foi obtido dessa aplicação/ambiente. Se a interface dessa conta fictícia exibir navegação diferente, interromper a conclusão e esclarecer pelo suporte; não substituir automaticamente por credencial de Produção. A comparação deve ocorrer somente em painel/editor privado, sem terminal, captura ou envio de valores ao agente. Não enviar sequer prefixo/sufixo do token.
4. Caso a origem não possa ser comprovada, manter bloqueio e solicitar orientação oficial; não rotacionar/copiar outra credencial automaticamente.
5. Registrar apenas o relato não secreto: “Conferi a aplicação 4454308396319280 na conta fictícia vendedora e a origem do token configurado”. Se houver divergência, bloquear integração.

As [credenciais oficiais de Assinaturas](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/additional-content/your-integrations/credentials) são apresentadas no contexto da aplicação selecionada. A [documentação de credenciais](https://www.mercadopago.com.br/developers/pt/docs/loja-integrada/additional-content/your-integrations/credentials) também esclarece que algumas integrações de teste usam APP_USR. Esse prefixo, isoladamente, não comprova conta ou ambiente.

## HTTPS isolado proposto

Reaproveitar integralmente receptor `assinaturas-mp-http.cjs` e worker COM02. Receptor dedicado em **127.0.0.1:5319**, caminho único **/mercado-pago/teste/webhook**, método POST JSON. Firestore demo local **127.0.0.1:8893**, projeto **demo-com01**; nenhuma credencial/coleção produtiva.

Alternativa econômica: **cloudflared Quick Tunnel**, sem conta/domínio, custo de serviço estimado **R$0 para esse teste**, usando máquina/internet existentes. [Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/), [gratuidade documentada](https://developers.cloudflare.com/workers/wrangler/commands/tunnel/). Depende de instalar o binário oficial, se ainda ausente; nenhuma instalação ou abertura de túnel foi feita nesta etapa.

Hostname temporário muda a cada reinício; sem SLA. Qualquer pessoa pode alcançar a URL; HMAC, limite de corpo e validação de recurso permanecem obrigatórios. TLS termina na Cloudflare, com encaminhamento local loopback. Não usar login interativo por e-mail como barreira do Webhook, pois o remetente é servidor-servidor.

O túnel deve encaminhar **exclusivamente a porta 5319**, cuja aplicação só atende o endpoint necessário. Não encaminhar 8893, hub/UI dos emuladores, prévia 5313, Functions gerais ou servidor de arquivos. O receptor rejeita outros caminhos/métodos e não oferece interface administrativa, rota de checkout ou leitura de documentos. Os emuladores permanecem em loopback. O worker não é publicado e não é executado pelo receptor.

## Comandos preparados — NÃO executar antes das autorizações

Nenhum comando desta seção foi executado nesta etapa. Nenhum arquivo privado teve seu conteúdo lido pelo agente.

```powershell
Set-Location 'C:\Users\ander\projetos\app-ponto-3\.worktrees\comercial-pwa-assinaturas'

# Terminal 1, apenas se o emulador ainda não estiver ativo:
node scripts/comercial-local-seguro.mjs emuladores

# Terminal 2: receptor já existente, via iniciador com allowlist:
node scripts/comercial-local-seguro.mjs webhook

# Terminal 3, SOMENTE após autorização de exposição HTTPS:
cloudflared tunnel --url http://127.0.0.1:5319
```

O modo `webhook` do iniciador apenas prepara o processo do receptor COM02; carrega arquivos privados diretamente no filho Node, sem shell, Firebase CLI ou serialização do ambiente. Não altera os arquivos/gates. Como `MP_LOCAL_HABILITADO` permanece false nesta etapa, iniciar o receptor agora seria bloqueado. Após autorização futura de início local, habilitar somente a fundação local; enquanto notificações estiverem desabilitadas/sem chave o endpoint não aceita notificações. Habilitação de recepção depende de autorização separada. Comunicação com API, criação, alteração e produção continuam false. Não rodar `processar` sem nova autorização de consultas externas do worker.

A URL futura a configurar pessoalmente seria **https://HOST_GERADO.trycloudflare.com/mercado-pago/teste/webhook**. HOST_GERADO é marcador, não endereço já disponibilizado. O domínio nasce somente quando o túnel for autorizado e aberto.

## Eventos e diferenças de documentação

| Opção do painel | Tópico técnico | Seleção planejada |
| --- | --- | --- |
| Planos e assinaturas | subscription_preapproval | Sim, contrato |
| Planos e assinaturas | subscription_authorized_payment | Sim, fatura/tentativa recorrente |
| Planos e assinaturas | subscription_preapproval_plan | Não, fluxo atual sem plano associado |
| Pagamentos (legacy) | payment | Sim, resultado financeiro e atualizações |
| Reclamações | topic_claims_integration_wh | Sim para cobertura financeira; handler conservador consulta/associa antes de marcar risco |
| Contestações | topic_chargebacks_wh | Condicional: confirmar suporte do painel à recorrência antes de selecionar; tabela oficial não lista Assinaturas para esse tópico |

Fonte: [Webhooks de Assinaturas](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/additional-content/your-integrations/notifications/webhooks). Não confundir `payments` usado em descrições com o tópico recebido `payment`. A mesma página contém ressalva de indisponibilidade da configuração pelo painel para Assinaturas e orientação alternativa durante criação. Como o painel relatado oferece Planos e assinaturas, essa divergência deve ser esclarecida pelo titular/suporte antes da configuração; não inventar parâmetro notification_url ou chamar criação para resolver.

Não presumir comportamento idêntico em simulação e conta fictícia com credenciais APP_USR. Não selecionar ambiente só por live_mode/prefixo. Webhook sem HMAC válido é rejeitado, inclusive se a simulação do painel o omitir; investigar sem criar bypass. IPN não substitui o Webhook assinado.

## Assinatura secreta e encerramento

Após autorização da configuração manual de Webhooks, o titular obtém a assinatura secreta na aplicação fictícia selecionada e armazena somente em terminal privado, entrada mascarada:

```powershell
powershell.exe -NoProfile -File scripts/configurar-segredos-mp-local.ps1 -AdicionarWebhook
git check-ignore --no-index functions/.secret.local functions/.env.mp.local
```

Não enviar chave ao chat, argumento de CLI ou log. Os arquivos continuam ignorados e fora do Git. Reiniciar receptor para carregar a chave. Habilitar apenas recepção de teste após autorização específica; o gate não autoriza consultas do worker ou operações financeiras.

Encerrar exposição: Ctrl+C no processo cloudflared encerra a URL temporária; Ctrl+C no receptor; retirar/desabilitar manualmente a URL no painel quando autorizado; fechar eventual gate de recepção/local habilitado para o ensaio. Parar emulador apenas se não estiver sendo usado por outro ensaio. Não apagar histórico nem cancelar/criar contratos nesta etapa. Não há assinatura externa criada por esta sequência de preparação.

## Autorizações/pendências

- Conferência manual da aplicação pelo titular ainda pendente.
- Instalação do cloudflared, abertura do túnel e configuração manual externa de URL/eventos exigem autorização específica.
- Início da fundação local/receptor e habilitação de recepção exigem autorização; nenhum gate foi alterado aqui.
- Consultas autenticadas do worker e eventual simulação externa de notificação exigem escopo próprio. Autorização anterior de GET /users/me foi consumida e não é reutilizada.
- Permanecem proibidos criação de assinaturas, pagamentos/cobranças, deploy, escrita produtiva, push/merge e configuração externa automatizada.

Não repetidos testes/auditorias/implementações comerciais aprovadas. Esta etapa registra evidência existente e prepara o procedimento; não comprova recebimento de Webhook externo ou homologação financeira sandbox.
