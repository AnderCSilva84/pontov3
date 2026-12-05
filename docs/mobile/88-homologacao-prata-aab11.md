# Primeira assinatura fictícia Prata — AAB11

03-12-2026, America/Fortaleza. Aceite limitado ao ciclo efetivamente observado; cobrança pública permanece bloqueada.

## Resultado comprovado

- ADB: pacote oficial, versão11/1.1.0, instalador Google Play; relógio alinhado ao servidor. Sem reinstalação, limpeza, atualização ou AAB novo.
- Titular confirmou cartão de teste e conclusão da compra. Backend confirmou `teste:true`, produto `ta_no_ponto_prata`, pacote oficial, titular/grupo corretos.
- Uma compra, uma entrega confirmada e mesmo vínculo do direito; plano Prata ativo/verificado. Direitos resolvidos:5funcionários,10listas,100tarefas,30lembretes, compartilhamento e Escritório, sem QR fiscal.
- Observação autenticada da Developer API persistida pelo worker: compra reconhecida, sem ACK pendente. Evento de entrega concluído. Isso excede a simples observação de HTTP200 do gatilho.
- Titular confirmou Prata ativo após atualizar a consulta, sair/voltar e consultar compras. Backend confirmou uma compra/uma entrega preservadas. Restauração no aparelho é aceite por relato; a conferência independente constatou integridade dos registros, sem declarar uma segunda compra ou nova validação SDK que não ocorreu.
- RTDN da compra recebido antes do vínculo: fila conservou o evento em aguardando_vinculo, sem conceder direito pelo payload. RTDN posterior de renovação concluiu e atualizou o mesmo direito: validade de02:25:03.554Z para02:30:03.554Z de04/12 (23:25→23:30 de03/12, Fortaleza). Incremento de300.000ms, sem compra/entrega adicional. Evento inicial aguarda retomada normal da fila; não foi reescrito para simular conclusão.

## Linha de evidências

| Etapa | Horário Fortaleza de03/12 | Evidência |
|---|---|---|
| Autorização da tentativa monitorada |23:19:43|HTTP200 e autenticação conferida|
| RTDN da compra |23:20:05|HTTP200 e evento correlacionado privado|
| Processamento da compra |23:20:41|HTTP200, recibo de teste e entrega durável|
| Gatilho de reconhecimento |23:20:46|HTTP200; observação posterior da API confirma ACK|
| Conferência independente |23:21:56 e23:24:23|Prata ativo, teste, ACK e contagens corretos|
| RTDN de renovação |23:25:11|Evento concluído e direito atualizado às23:25:14|

## Bloqueio resolvido sem afrouxar segurança

Mensagem genérica originada no catch do cliente ocultava o motivo. Janela antiga fechada era impedimento comprovado na leitura anterior. Na sessão seguinte, reserva criada às22:59:55 persistia até23:14:55; logs das repetições às23:03 mostraram HTTP429, compatível com esse controle. Reserva preservada e vencimento aguardado. Não há prova suficiente do motivo exato do primeiro erro que criou aquela reserva; não atribuir esse primeiro erro ao Billing sem retorno nativo.

Titular corrigiu a seleção de testadores de licença; a tentativa monitorada depois do vencimento abriu cartão fictício e concluiu. Nenhuma alteração de código/backend remoto foi necessária para o AAB11 comprar. Compatibilidade observada ponta a ponta, sem declarar todos os demais cenários comerciais homologados.

## Sessão e preservação

Janela iniciada22:54:29, prorrogada com autorização explícita até23:54:29 de03/12. Fechamento automático local reprogramado, restaurando apenas controles/modo anterior da fixture e preservando compra/direito. Um único grupo na allowlist, gates comerciais fechados. Quedas USB/offline foram resolvidas com reconexão/porta/cabo e reinício local de ADB; Logcat sanitizado ficou ativo, mas não forneceu linhas de Billing suficientes para inferir erro nativo. Evidência positiva vem do relato físico e backend/API/RTDN.

Sem tokens, credenciais, UID ou dados pessoais neste relatório. Evidências locais ignoradas em `output/monetizacao/`: diagnostico-sessao.json, monitor-functions.jsonl, compra-teste-resultado.json, restauracao-teste-resultado.json, rtdn-pos-compra.json e capturas privadas. Capturas não publicadas.

## Próxima entrega comercial

Cliente/backend local em `d13433f`/`f90f35d`, CTAs/mensagens em `aa658bc`; hotfixes #30 preservados na ancestralidade. Testes/build pertinentes já registrados, sem repeti-los sem delta.

Lote seletivo revisável de nove Functions em `86-lote-comercial-preparado.json`, com gates públicos fechados e duas entradas comerciais novas. Implantação exige autorização específica; não feita nesta homologação. Depois validar o contrato implantado e preparar candidata comercial com versionCode12 se disponível, mantendo guardas de assinatura/homologação. Não marcar backend comercial real como implantado/validado quando só o circuito QA remoto foi observado. Não gerar pacote comercial habilitado contra endpoints ainda ausentes.

Pendências: comercial real e implantação, disponibilidade do próximo código, candidato assinado, validação comercial por faixa interna, trocas/cadeia de tokens e demais estados não observados. #9/#12/#15 continuam abertas; este aceite não autoriza cobrança pública, merge, push ou publicação.

## Encerramento conferido — 04-12-2026

Log do fechamento automático:03-12 às23:54:32, Fortaleza. Leitura independente de04-12 às08:41:51 confirmou cinco gates QA fechados, cinco gates comerciais fechados, fixture fora da allowlist, modo anterior restaurado e documento de direito preservado. Não foi feita outra compra nem reaberta janela. Evidência local: `output/monetizacao/fechamento-conferido.json`.

Lote86 conferido contra a fonte local: nove entradas/11hashes, zero divergências. Verificação de integridade do pacote preparado, sem nova auditoria, testes repetidos ou deploy. Relatório inicialmente permaneceu sem commit porque a revisão automática ficou indisponível por limite de uso; retomado pelo mesmo fluxo de aprovação em04-12, sem contornar a revisão.
