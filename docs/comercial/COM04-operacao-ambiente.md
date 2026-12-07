# COM04 — Operação consolidada

Escopo temporário de autonomia operacional concedido pelo titular exclusivamente para COM04. Não iniciar COM05 automaticamente.

## Entrega operacional

Script único: `scripts/com04-ambiente.mjs start|status|stop`. Reaproveita listeners em loopback nas portas 8893 e 5319 quando disponíveis, confirma o receptor no estado 503/desabilitado e inicia os processos ausentes. Nesta execução, ambos precisaram ser iniciados e ficaram sob gestão do supervisor. Nenhuma bateria de testes aprovada foi repetida.

Cloudflare Quick Tunnel autorizado, criado exclusivamente para `http://127.0.0.1:5319`:

**https://training-aids-welding-fell.trycloudflare.com/mercado-pago/teste/webhook**

URL temporária; deixa de funcionar após encerramento do túnel e muda se recriado. Não encaminha emulador, hub, UI administrativa ou prévia PWA. Receptor/worker COM02 preservados. MP_LOCAL_HABILITADO já estava true por ação do titular; demais quatro gates permanecem false. Recepção ainda retorna 503, sem persistência ou processamento financeiro. A conferência da aplicação foi relatada pelo titular; a identidade fictícia foi previamente validada por GET único autorizado, sem repetição.

## Gerenciamento técnico

O Codex executa diretamente a operação; não é necessário que o titular digite comandos PowerShell. Referência de manutenção para o agente:

```powershell
node scripts/com04-ambiente.mjs start
node scripts/com04-ambiente.mjs status
node scripts/com04-ambiente.mjs stop
```

Supervisor em background sem janela, ambiente com allowlist, controle em porta loopback efêmera protegido por chave aleatória privada. Estado/chave ficam apenas em `output/com04/ambiente.local.json`, ignorado pelo Git; nunca imprimir o arquivo completo. O comando status apresenta somente estado, URL e classificação dos serviços. Encerramento termina somente as árvores de processos criadas pelo supervisor, preservando serviços reaproveitados. Encerrar não modifica gates/configuração no painel. Não usar taskkill genérico ou encerrar todos os processos Node/Java.

Logs em `output/com04/operacao.log` contêm apenas eventos fixos de ciclo de vida e códigos de saída. Saída bruta de Firebase CLI/cloudflared não é persistida ou exibida; só a URL pública trycloudflare validada é extraída. Nenhum segredo em linha de comando ou log. Os processos iniciados herdam apenas a allowlist; o receptor carrega arquivos privados diretamente no filho Node. Não há shell com ambiente inteiro nem logs de cabeçalhos.

## Intervenção única agrupada do titular

1. Na aplicação fictícia conferida **4454308396319280**, abrir configuração manual de Webhooks e inserir a URL acima. Confirmar conta fictícia vendedora **3845624826** e ambiente correto; não usar a aplicação comercial verdadeira.
2. Para o fluxo sem planos associados, selecionar `subscription_preapproval`, `subscription_authorized_payment` e `payment`. Reclamações: `topic_claims_integration_wh`. Não selecionar `subscription_preapproval_plan`. Para `topic_chargebacks_wh`, confirmar suporte à recorrência antes de selecionar. Se o painel só agrupar tópicos sob “Planos e assinaturas”, registrar o agrupamento observado sem assumir seleção individual.
3. Se o painel não suportar Assinaturas dessa forma, interromper e informar apenas a mensagem não secreta. A divergência da documentação oficial já está registrada em COM04-identidade-e-webhooks.md. Não criar assinatura para contornar a configuração.
4. Guardar a assinatura secreta pessoalmente por entrada mascarada; nunca enviar valor, trecho, captura ou arquivo ao chat. O Codex pode preparar o comando de entrada privada, mas não automatiza seu preenchimento. Informar apenas que a chave foi armazenada. A obtenção/armazenamento da chave não autoriza habilitar recepção ou consultas financeiras.
5. Solicitar/autorização específica de **recepção de teste**, separada de comunicação com API e processamento da fila. A partir dela o Codex poderá ajustar somente o gate de recepção e reiniciar o receptor de forma controlada; antes disso, ele continua desabilitado. Não apertar “Simular” esperando aceite enquanto retornar 503. Não desativar HMAC se o simulador não assinar.

A exposição HTTPS foi autorizada e está ativa; isso não autoriza operações administrativas automatizadas no painel nem pagamentos. Login, seleção/preenchimento do painel e segredos continuam pessoais. Consulta do worker à API, processamento financeiro e primeira assinatura fictícia requerem autorizações específicas posteriores.

## Encerramento e limites

O Codex encerra o ambiente pelo script quando solicitado ou ao fim do ensaio; o titular retira/desabilita a URL no painel pessoalmente. Sem assinatura externa criada, não há contrato novo a cancelar nesta etapa. Nenhum gate financeiro foi aberto, nenhum deploy/push/merge, alteração produtiva, APK/AAB ou AAB15 ocorreu.

Pendências para concluir homologação financeira: configurar o painel e chave privadamente; autorizar recepção; comprovar entrega assinada; autorizar separadamente consultas autenticadas do worker e primeira contratação fictícia. Não declarar homologação financeira concluída apenas pela URL do túnel. Ao finalizar COM04, retornar ao protocolo habitual por etapas e aguardar nova missão.
