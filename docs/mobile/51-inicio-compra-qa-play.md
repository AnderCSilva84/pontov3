# Início controlado da compra QA Play — 18/11/2026

Implementação local da #9, iniciada na rodada anterior e concluída nesta retomada. Não equivale a compra homologada, contratação pública ou candidata distribuída.

## Código e motivo

- Nova callable autorizarInicioCompraPlayTeste: recebe somente produto permitido, resolve grupo pelo vínculo autenticado e revalida titular/admin ativo, exclusão, grupo comercial e cinco gates privados, incluindo o novo inicioCompraTesteAtivo. Exige ausência de direito anterior de qualquer canal, inclusive expirado.
- Reserva transacional privada em assinaturasEventos por grupo por15 minutos: duas autorizações concorrentes não iniciam duas tentativas pelo fluxo normal. Cancelamento/erro mantém a pausa; não há concessão de plano nem ACK nessa etapa.
- consultarAssinatura expõe somente disponibilidade de início QA para o titular autorizado; contratação pública permanece false.
- Controlador playCompraTeste consulta compras antes de abrir a janela: compras existentes/pendentes/suspensas ou de outra conta impedem nova contratação. Consulta incompleta, produto ausente, build bloqueado e autorização expirada falham sem abrir compra.
- Eventos e consulta manual usam fila serial; tokens ficam apenas na memória. Eventos pendentes/suspensos não entregam. A confirmação visual exige direitosConcedidos=true e teste=true do processarCompraPlayTeste existente. Falha pode ser retomada pela consulta, sem iniciar outra compra; token já entregue é deduplicado durante a sessão.
- Troca de conta/grupo, encerramento e evento durante autorização invalidam abertura/retorno. Native plugin existente segue responsável pela identificação da sessão e eventos de retorno da Activity.
- HomologacaoPlay ganhou ações de teste por oferta mensal retornada pela loja, protegidas pela disponibilidade do servidor e build nativo. Planos encerra a sessão de consulta de preços antes de montar o fluxo QA para evitar duas sessões se invalidando.

## Validação executada

- 19 testes direcionados de cliente aprovados, incluindo9 novos cenários QA (alguns parametrizados).
- 19 testes nos emuladores Auth/Firestore demo aprovados, sem ignorados: autorização/reserva, entrega/ACK/repetição e regras/recibos. Nova suíte usa projeto demo próprio para não interferir na configuração das demais fixtures.
- Suíte geral final:403 aprovados,68 ignorados,0 falhas (471 incluindo ignorados). Suítes dependentes de emuladores não contam como executadas nessa rodada geral; os19 acima rodaram separadamente com emuladores ativos.
- A primeira suíte geral encontrou uma fixture antiga de FCM sem destino. Atualizada para destino emuladores/teste híbrido/produção e disponibilidade nativa, conforme comportamento já implementado no roteiro43; nenhum código FCM de produto alterado. Segunda execução passou.
- Lint geral, build web, sintaxe Functions e diff check aprovados. Build tem aviso conhecido de import estático/dinâmico de pushNativo; sem falha de compilação.
- Não houve mudança Java ou Gradle, APK/AAB, instalação, deploy, ativação de plano/gate ou cobrança. BuildConfig.BILLING_COMPRAS_HABILITADAS continua false.

## Limites e próxima etapa

1. Revisar e implantar a nova callable junto da consulta e cliente compatíveis somente na rodada de homologação autorizada. Nenhum novo papel IAM criado.
2. Novo gate inicioCompraTesteAtivo permanece ausente/desligado remotamente. Não habilitar o build ou o gate antes de revisão da candidata e grupo QA.
3. Preflight do servidor não é um comprovante assinado validado nativamente pela Play; o fluxo legítimo o consulta, e o backend de entrega continua verificando a compra real. A identificação de compra de teste pelo servidor ocorre após a janela da loja: conferir conta licenciada/meio fictício antes de qualquer confirmação.
4. Reserva temporária não prova prevenção completa entre canais ou para pendências longas. Troca de compra/canal, assinatura anterior, cancelamento comercial, cadeia de tokens e migração continuam no escopo restante #9/#15.
5. Falta QA visual/físico deste fluxo e chamada da nova callable via SDK real, depois maior versionCode, AAB compatível, produtos ativos controladamente e compra fictícia/API/direitos/ACK/RTDN ponta a ponta. Maior código Play não foi reconfirmado.
6. Verificação bancária #12 ainda aguarda retorno externo. #14 permanece cancelada: criador usará assinatura normal, sem concessão especial.

Referência de sequência de compra/servidor/entrega/ACK: [Google Play Billing](https://developer.android.com/google/play/billing/integrate).
