# Homologação comercial AAB 14 — 04-12-2026

ADB confirmou código 14, versão 1.1.0, instalado pela Google Play. Titular concedeu aceite visual físico 5/5; interface congelada.

Segunda fixture: contratação pelo botão comercial concluída pelo titular. Leitura restrita confirmou uma compra de teste privada, entrega existente, Prata ativo e verificado. Observação reconciliada da Play: `reconhecida: true`, `reconhecimentoPendente: false`. Titular confirmou persistência ao sair/voltar e restauração do acesso. Nenhum pagamento real realizado nesta rodada conforme relato do titular.

Tentativa inicial autorizada às 13:45:53 (Fortaleza), posteriores retornaram 429 pela reserva de 15 minutos; não houve compra registrada até a nova tentativa após o prazo. Motivo nativo da primeira não abertura não foi capturado. Não atribuir causa física definitiva sem esse retorno.

Correção local do estado de abertura: cliente ignorava retorno imediato não bem-sucedido de `launchBillingFlow`, podendo esperar indefinidamente por callback. Teste reproduziu estado ocupado incorreto antes do ajuste e passou após tratar o retorno. Reserva do backend e controles de duplicidade preservados.

Solicitação adicional do titular: atualizar “Seu plano” automaticamente após confirmação do benefício pelo servidor. Callback explícito conecta fluxo, serviço, componente e consulta da página. Não antecipa direitos, não usa texto como sinal e não faz polling; tokens já processados não repetem a notificação.

Validação local: 17 testes direcionados aprovados; lint dos arquivos alterados aprovado; build Vite aprovado em 9,70 s. Mudanças locais posteriores ao AAB 14; não estão instaladas no aparelho. Nenhum novo AAB, deploy, push, merge ou abertura comercial pública.

Recontratação da primeira fixture continua pendente de execução física. Segunda assinatura usa a mesma conta Google e deve encerrar sua validade antes de outra contratação, sem apagar histórico. Extensão da janela e cancelamento exclusivamente da assinatura fictícia solicitados ao titular; não presumir autorização ou conclusão. Fechamento automático original preparado para 14:11:59 (Fortaleza).

## Continuidade — janela estendida e diagnóstico autorizado

Titular autorizou e confirmou cancelamento do Prata fictício; validade registrada terminou às 14:12:34. Autorizada extensão da janela até 14:41:59. Janela da segunda fixture encerrada e restaurada antes de habilitar exclusivamente a primeira. Baseline anterior preservada localmente: uma compra, nenhum snapshot histórico. Senha somente da primeira fixture redefinida sob autorização, UID preservado, guardada via DPAPI fora do repositório e entregue apenas pela área de transferência.

Tentativas de recontratação retornaram HTTP 400, antes de reserva/checkout. Janela, vínculo e entrega anterior válidos. A causa na resposta da Play ainda não foi comprovada: credencial local não permite consulta direta nem delegação à identidade Play; isso não comprova falha dessa identidade no servidor.

Implantação específica autorizada pelo titular: somente `autorizarInicioCompraPlayComercial`, lote `94-lote-diagnostico-recontratacao.json`. Diagnóstico de falha registra apenas etapa, código conhecido, booleanos e tipos, sem tokens/identidades/resposta bruta. Não altera elegibilidade ou direitos. 19 testes direcionados e lint aprovados. Pós-deploy confirmou Function ACTIVE, demais 64 Functions intactas, gates idênticos ao snapshot e acesso anônimo rejeitado com 401. Não houve geração de novo AAB ou abertura de cobranças públicas.

VersionCode 15 confirmado disponível pelo titular; assets comerciais de `d1783d0` preparados, build mobile 9,66 s e validador comercial aprovados. AAB 15 ainda não gerado: aguarda conclusão funcional da recontratação.
