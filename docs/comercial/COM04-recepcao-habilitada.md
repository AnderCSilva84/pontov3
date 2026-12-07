# COM04 — Recepção de teste habilitada

O titular confirmou configuração manual no Mercado Pago, Modo de teste, com Planos e assinaturas, Reclamações e Pagamentos (legacy), na URL:

https://training-aids-welding-fell.trycloudflare.com/mercado-pago/teste/webhook

Após autorização específica, o Codex abriu janela PowerShell privada, entrada `Read-Host -AsSecureString`, utilizando o procedimento existente para adicionar MP_WEBHOOK_SECRET_TEST. O titular confirmou armazenamento e fechamento da janela. Nenhum valor foi enviado ao chat, linha de comando ou log.

## Execução concluída

- Habilitado exclusivamente MP_NOTIFICACOES_TESTE=true. MP_LOCAL_HABILITADO já era true.
- MP_COMUNICACAO_TESTE, MP_CRIACAO_TESTE e MP_ALTERACAO_TESTE continuam false; produção sem habilitação.
- Identificada somente a árvore do receptor vinculada ao supervisor COM04. Encerrada essa árvore e iniciada nova instância pelo iniciador de ambiente restrito.
- Firestore 8893 e processo cloudflared preservados. A URL do túnel não mudou.
- Controle do novo receptor integrado ao script único `scripts/com04-ambiente.mjs`: `recepcao`, `validar-recepcao`, `status`, `stop`. O helper `com04-recepcao.mjs` gerencia entrada autorizada/reinício/validação; os processos não imprimem ambiente ou saída bruta.
- Credenciais/chave e arquivos de estado não versionados; evidências sanitizadas em output/com04, ignorado pelo Git.

## Evidência técnica nova

Em 05/12/2026, enviado **um evento sintético assinado HMAC** pela URL HTTPS do túnel, com a chave armazenada privadamente e recurso fictício. Resposta **HTTP 201**; documento confirmado na inbox de **demo-com01**, Firestore **127.0.0.1:8893**, provedor mercado_pago e ambiente teste. Não foi executado worker nem chamada ao adaptador/API Mercado Pago.

Após confirmação, somente esse documento sintético foi marcado como `validacao_tecnica`, fila `mp_validacao_tecnica`, para impedir que seja interpretado como pagamento ou consumido pelo worker futuramente. A evidência não contém assinatura, token, headers, payload integral ou chave.

Isso comprova o caminho túnel → validação HMAC → persistência no emulador. **Não comprova origem Mercado Pago**, pois o emissor foi o próprio teste técnico local. Nenhuma confirmação financeira ou benefício foi concedido.

## Pendências e próximo ensaio

1. O titular poderá disparar uma simulação pelo painel, sem informar segredos. Registrar somente horário, tipo e resultado não sensível. O Codex deve confirmar recebimento assinado e persistência, sem executar o worker. Se o painel não assinar, não criar bypass HMAC; esclarecer suporte do simulador.
2. Preparar autorização de homologação financeira fictícia com limites explícitos: consultas autenticadas de reconciliação, eventual worker, uma contratação de plano/valor identificados, comprador fictício 3845972436, cancelamento posterior e critérios de parada. Essa autorização **ainda não foi dada**. O gate de recepção não permite tais operações.
3. Somente após autorização financeira separada habilitar controles mínimos correspondentes, validar contrato/valor/moeda/identidades, correlacionar assinatura/fatura/pagamento e comprovar benefícios. Retorno do navegador não é prova de pagamento.

As tarefas técnicas autorizadas de entrada privada, habilitação de recepção, reinício e validação sintética foram concluídas. A homologação financeira fictícia permanece pendente; nenhuma assinatura/pagamento externo foi criado. Sem deploy, push/merge, alterações em produção ou início da COM05.
