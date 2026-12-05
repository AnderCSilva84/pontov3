# Homologação comercial AAB 14 — 04-12-2026

ADB confirmou código 14, versão 1.1.0, instalado pela Google Play. Titular concedeu aceite visual físico 5/5; interface congelada.

Segunda fixture: contratação pelo botão comercial concluída pelo titular. Leitura restrita confirmou uma compra de teste privada, entrega existente, Prata ativo e verificado. Observação reconciliada da Play: `reconhecida: true`, `reconhecimentoPendente: false`. Titular confirmou persistência ao sair/voltar e restauração do acesso. Nenhum pagamento real realizado nesta rodada conforme relato do titular.

Tentativa inicial autorizada às 13:45:53 (Fortaleza), posteriores retornaram 429 pela reserva de 15 minutos; não houve compra registrada até a nova tentativa após o prazo. Motivo nativo da primeira não abertura não foi capturado. Não atribuir causa física definitiva sem esse retorno.

Correção local do estado de abertura: cliente ignorava retorno imediato não bem-sucedido de `launchBillingFlow`, podendo esperar indefinidamente por callback. Teste reproduziu estado ocupado incorreto antes do ajuste e passou após tratar o retorno. Reserva do backend e controles de duplicidade preservados.

Solicitação adicional do titular: atualizar “Seu plano” automaticamente após confirmação do benefício pelo servidor. Callback explícito conecta fluxo, serviço, componente e consulta da página. Não antecipa direitos, não usa texto como sinal e não faz polling; tokens já processados não repetem a notificação.

Validação local: 17 testes direcionados aprovados; lint dos arquivos alterados aprovado; build Vite aprovado em 9,70 s. Mudanças locais posteriores ao AAB 14; não estão instaladas no aparelho. Nenhum novo AAB, deploy, push, merge ou abertura comercial pública.

Recontratação da primeira fixture continua pendente de execução física. Segunda assinatura usa a mesma conta Google e deve encerrar sua validade antes de outra contratação, sem apagar histórico. Extensão da janela e cancelamento exclusivamente da assinatura fictícia solicitados ao titular; não presumir autorização ou conclusão. Fechamento automático original preparado para 14:11:59 (Fortaleza).
