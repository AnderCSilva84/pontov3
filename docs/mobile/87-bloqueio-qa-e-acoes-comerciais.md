# Compra licenciada — bloqueio e ações comerciais

03-12-2026. Titular relatou login bem-sucedido após redefinição própria de senha, AAB11 instalado, checkout Prata/preço R$14,90 reconhecidos. Checkout mostrou meios reais; operação cancelada sem pagamento por relato. Lista de oito testadores selecionada/salva pelo titular, RESPOND_NORMALLY preservado. Não repetir auditoria desses passos nem expor credenciais.

## Causa comprovada do bloqueio atual

`HomologacaoPlay.jsx`, catch de executar, substituía qualquer falha por “Operação não concluída. Consulte as compras com a mesma conta antes de tentar novamente.” A callable de início verifica gates/grupo antes de reservar compra; cancelamento não remove a reserva conservadora de15min.

Leitura dirigida às01:53:30Z de04/12 (22:53:30 de03/12, Fortaleza): cinco gates privados false, grupo fora da allowlist e em modo anterior; janela antiga fechada automaticamente às20:07:10 de03/12. Reserva Prata anterior criada às19:51:19 e vencida às20:06:19, sem direito/compra registrada. Portanto a reserva não bloqueava mais naquele momento; a janela fechada era impedimento suficiente e comprovado. Não se apagou/encurtou reserva. A razão exata de cada tentativa histórica não é inferida apenas da mensagem genérica.

“Consulta concluída. Nenhum novo acesso confirmado” é compatível com ausência de compra confirmada, não comprova defeito do Billing. ADB não tinha dispositivo conectado; logcat/retorno nativo atual não foram capturados. Consulta limitada de logs recentes da callable não retornou eventos; não é prova de sucesso/erro do checkout. Reconhecimento do produto/preço e meios reais são evidências por relato do titular.

## Resolução autorizada e sessão atual

Titular autorizou nova janela e confirmou disponibilidade. Gates QA reabertos somente para a mesma fixture, início22:54:29, término23:24:29 de03/12 (Fortaleza), com fechamento automático local. Nenhum gate comercial, deploy ou AAB. Orientação física: sair/voltar à tela Planos, Testar prata e confirmar somente cartão de teste sempre aprova; cancelar qualquer meio real. Senha não recuperada/exibida, pois o titular já entrou.

Acompanhamento às22:57:40: nenhuma reserva nova, compra ou direito da fixture. Aguardando retorno físico do titular; não afirmar compra, benefícios, ACK ou restauração aprovados. Após compra, conferir somente recibo privado/direito/entrega/observação de ACK e eventos RTDN correlacionados, sem token bruto em logs. Reentrada e restauração pelo mesmo usuário requerem interação física; não automatizar pagamento.

## Implementação local para próxima candidata

- Mensagens seguras por código: reserva recente, autorização/gates, sessão e indisponibilidade. Não apresenta mensagem arbitrária de SDK/HTTP. AAB11 existente continua com mensagem antiga; não se promete corrigir sua UI sem pacote novo.
- CTAs comerciais próprios e separados dos botões QA, reutilizando fluxo/handlers: Prata #475569, Ouro #102F86, Diamante #0B1F4D; branco, seta, cantos DS2, mínimo76px, preço da oferta retornada pela loja, benefícios derivados do catálogo, Ouro recomendado. Sem oferta, botão fica desabilitado. Mobile uma coluna; desktop três.
- Três testes novos aprovados: classificação segura de erros, renderização/estados dos três CTAs e contraste calculado de branco sobre as cores aprovadas (AA>=4,5:1). Não equivale a auditoria integral de acessibilidade. Lint do delta e build web mobile-release aprovados (9,43s). Primeiro SSR bloqueado na resolução de arquivos pelo sandbox; repetidos somente os testes afetados com acesso local, sem dependências novas.

Código local preserva proteções, reserva e gates. Preparar AAB12/próximo código somente após concluir homologação e conferir código disponível, conforme ordem do titular; sem nova geração agora. #9/#12/#15 permanecem P0/Em andamento. Hotfixes #30 preservados na futura candidata.
