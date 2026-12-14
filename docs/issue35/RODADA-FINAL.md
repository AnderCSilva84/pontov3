# Rodada final local — baseline b90ba6d

## Causa identificada antes da correção

Reprodução executando o efeito e o handler reais de Conta.jsx da baseline, com respostas controladas: a consulta inicial de status iniciou sem solicitação; o usuário reautenticou e registrou o pedido; a resposta desse pedido atualizou a interface; depois a consulta antiga retornou `solicitacao:null` e sobrescreveu o protocolo recém-criado. A guarda anterior conferia somente a sessão, não a ordem de leituras e mutações. O protocolo continuava no servidor, mas as opções desapareciam da tela. Evidência: `output/issue35-final/causa-reproduzida.json` na raiz original, com protocolo antes e null depois da resposta atrasada.

Também havia reset de estado em callbacks repetidos de autenticação para o mesmo UID, ausência de sincronização explícita ao concluir a retomada OAuth e processamento que exigia consulta manual. Não há trace das três tentativas físicas; o teste comprova o defeito da baseline, sem afirmar que capturou cada evento daquele navegador.

## Correção funcional e UX

- Revisão de leitura/mutação invalida respostas antigas; versão de sessão impede alteração de outra conta. Callback do mesmo UID não apaga estado ou destrava envio em curso.
- Trava síncrona impede duplo envio antes mesmo do próximo render. Backend mantém sua idempotência por UID.
- Retorno OAuth consulta automaticamente o pedido existente. Não reenvia pedido, transferência ou exclusão e não restaura senha/consentimentos.
- Resultado Functions incerto provoca consulta automática. Ao localizar pedido, a interface limpa a mensagem de erro antiga e mostra a continuidade. Um erro sem resultado confirmado continua indicado como incerto.
- Protocolo recebido do servidor é guardado como pedido pendente, sem afirmar conclusão. O servidor permanece a fonte de verdade na retomada; o recibo local não autoriza excluir.
- Estado processando é consultado a cada 3s, com limite de 20 consultas. Depois disso, informa pausa e permite conferir andamento; não repete uma mutação.
- Fluxo progressivo: identificação da conta/grupo; verificação; resolução das pendências aplicáveis; confirmação de identidade para registrar; confirmação definitiva, novamente com identidade e consentimento; acompanhamento/recibo.
- Ações de conferência e descarte aparecem somente para pendências correspondentes. Capturas nunca são descartadas automaticamente. Pendências remotas/históricos são retidos.
- Pedido existente não apresenta novamente o formulário de registro. Titular com outros integrantes conhecidos deve resolver a transferência; assistência paga é preservada. Confirmação de encerramento aparece apenas no contexto de titularidade e o backend continua verificando se realmente não há outros integrantes. Uma lista vazia na interface não substitui essa verificação.

## Cabeçalho DS2

O grupo saiu da linha da logo e dos controles. Na Home fica abaixo da saudação, dentro do bloco de texto ao lado do avatar; no Ponto abaixo da identificação e no PageHeader no bloco de contexto. Logo, menu e notificações mantêm as posições anteriores. Min-width zero, coluna flexível e truncamento da Home acomodam nome extenso sem expandir a linha da logo. Nome completo continua acessível no title e em Minha conta.

O texto do grupo na Home usa branco DS2 sobre azul primário, em vez do texto escuro anterior. Contraste calculado a partir dos tokens: 12,90:1 na Home e 15,72:1 no painel. Isso é verificação de cores e estrutura, não uma captura nem medição geométrica de navegador real.

## Arquivos e validação

- `src/pages/Conta.jsx`: coordenação de respostas, retomada, acompanhamento e integração do fluxo.
- `src/components/ExclusaoConta.jsx`: etapas e ações condicionais; Google/password via ConfirmacaoIdentidade existente.
- `src/services/conta.js`: persistência do protocolo confirmado. Reauth, timeout, UID e backend preservados.
- `src/pages/Home.jsx`, `src/pages/Ponto.jsx`, `src/components/ui/index.jsx`, `src/styles/conta-grupo.css`: posição/contraste/layout do grupo.
- Testes: `conta-ui-runtime.test.cjs`, `conta-client.test.cjs`, `conta-final-interface.test.mjs`, `conta-final-contraste.test.js`, com regressões existentes.

52 testes aprovados, sem falhas/ignorados: 26 dirigidos (incluindo contraste), 22 Auth/Firestore emulados, 1 de interface progressiva e 3 regressões Home/Ponto. Cobrem Google, password e vinculados, redirect simulado sem reenvio, protocolo persistido/retomado, resposta tardia, conta trocada, duplo toque, acompanhamento automático, titularidade, grupo com outros integrantes, pendências offline e retenção de históricos/assinatura. Lint e builds PWA/frontend Android aprovados. Nos testes visuais SSR foram reutilizados os adaptadores já existentes para CJS/avatar; não foi necessário mudar código produtivo para rodar SSR.

Logs na raiz original: `output/issue35-final/`. A prévia fictícia usa componentes reais renderizados e CSS do build, sem JavaScript de autenticação/operações. Disponível em http://localhost:5315/preview-final.html. Candidata funcional em http://localhost:5315.

## Limitações e reteste físico

Os três prints mencionados não estavam anexados ao pedido. A tentativa de captura automática da prévia retornou “browser access host is unavailable”; não foram produzidos screenshots nem afirmada homologação geométrica desktop/mobile. Conferir fisicamente 320/390px, tablet e desktop, nome longo e posições de avatar/logo/menu/notificações. A evidência visual entregue é a prévia HTML, não uma imagem de navegador inspecionada.

Reabrir a candidata uma vez para carregar o novo build. Em conta descartável autorizada, abrir Minha conta, verificar pendências, registrar somente uma solicitação e aguardar a etapa seguinte. Reabrir/retornar de OAuth deve retomar o mesmo protocolo. Conferir cancelamento Google e senha inválida sem envio; consentimentos devem ser refeitos após redirect. Só confirmar exclusão em conta descartável. Titular com outros integrantes deve transferir; titular único deve confirmar encerramento de acesso, sem apagar histórico. Em pendência offline, conferir que a etapa definitiva permanece oculta até resolução explícita.

OAuth redirect real em mobile ainda requer origem HTTPS autorizada; a prévia localhost permanece no modo popup. Os testes desta rodada comprovam a retomada e os guardas no código, não OAuth first-party end-to-end. Compatibilidade física Android desta candidata também permanece para homologação; nenhum pacote nativo foi gerado.

Sem multigrupo, migração, deploy, merge, compra, alteração de gates/Rules/App Check/backend ou operação administrativa sobre contas produtivas. AAB15/16/17 preservados e não incluem este lote. Issue #35 permanece **Em validação**; os sete itens aprovados anteriormente não foram reimplementados nem declarados novamente homologados pela automação.
