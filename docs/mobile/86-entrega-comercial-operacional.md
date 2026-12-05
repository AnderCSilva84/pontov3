# Sprint comercial — entrega operacional local

03-12-2026. Continuidade de `d13433f`, sem repetir auditoria/validações de produto/banco/API/RTDN. Protocolos do titular: implementação local autônoma; produção, publicação e cobrança pública dependem de autorização específica.

## Código entregue

- Processamento comercial confirma a entrega durável e solicita reconciliação/ACK pela fila existente na mesma operação. Falha de transporte do ACK mantém o direito e a fila retomável; não anuncia que ACK ocorreu quando ainda está pendente.
- Restauração reconsulta o estado e reabre o trabalho concluído/de revisão da mesma compra. Recupera renovação quando RTDN atrasar, sem novo pagamento, token ou direito duplicado. Gates, titular, produto/base, conta ofuscada, lease e vínculos imutáveis permanecem obrigatórios.
- Compra cancelada com validade futura permite entrega e ACK; não reativa renovação. Expirada não recupera direito pago. Alteração aplica-se também ao núcleo QA compartilhado, mantendo o circuito de teste separado.
- `scripts/janela-play-privada.cjs abrir|fechar` prepara execução restrita ao plano privado conhecido. Abertura revalida controles, usa transação e salva snapshot de recuperação antes do commit; fechamento restaura somente controles da janela/modo anterior da fixture, sem apagar compras/direitos. Não executado contra produção. Janela proposta de 30min exige acompanhamento e comando de fechamento; backend remoto antigo não impõe TTL.
- Helper de assinatura existente ganhou `comercialValidar`/`comercialBundle`, reaproveitando DPAPI e os guardas comerciais/release. Nenhuma credencial foi aberta nesta rodada; nenhuma ação de assinatura/build nativo foi executada.
- Lote seletivo preparado em `86-lote-comercial-preparado.json`: nove entradas, incluindo duas comerciais novas. Hashes fixam a fonte revisada; arquivo NÃO autoriza deploy. Fora do lote: Rules, dados, gates/grupos, PWA e artefatos Android. A homologação licenciada no AAB11 pode usar os endpoints QA existentes, sem implantar esse lote antes da autorização.

## Testes proporcionais ao delta

15 testes unitários afetados aprovados: reconciliação existente e comercial. Sete cenários de integração passaram com transações reais no Firestore local `demo-acs-comercial`, porta8891 (Node reporta oito testes contando o contêiner): concorrência/idempotência, restauração após renovação sem RTDN/cancelamento/expiração, cancelamento antes do primeiro ACK, falha/retomada do ACK, gate/reserva concorrente, RTDN duplicado e abertura/fechamento da janela preservando direito.

Developer API e Auth do operador são doubles nesses testes; não houve compra, SDK autenticado remoto ou RTDN da Play. O teste do script usa VM com SDK dirigido explicitamente ao banco demo, sistema de arquivos em memória e Auth fictício, sem acesso às credenciais de produção. Dois ajustes de fixture/harness foram necessários: prazo pago maior que a espera de retentativa de ACK e adaptação da Promise entre contextos VM/SDK. Não foram mascarados erros de produção.

Lint do delta e parser PowerShell aprovados. Build web já aprovado em85 não repetido: não houve alteração de cliente desde então. Nenhum APK/AAB, sync, suíte completa ou auditoria geral. Free9/QA10/AAB11 preservados; hotfixes #30 continuam na ancestralidade da candidata. `android/capacitor.settings.gradle` gerado preexistente permanece fora do commit.

Logs locais ignorados: `output/monetizacao-integracao-final.log`, `monetizacao-recuperacao-unitarios.log`, `monetizacao-entrega-lint.log`. Emulador usado somente com dados fictícios, sem importar/limpar dados existentes.

## Próxima etapa indispensável

Titular confirma bases mensais existentes ativas e código11 instalado pela Play com a conta licenciada/login fictício. Com autorização específica, agente abre a janela privada para uma primeira compra Prata com meio fictício, acompanha API→direito/cotas→ACK→RTDN e fecha os controles. Não pedir recadastro bancário/produtos/API nem novo pacote para esse teste.

Após esse aceite: validar/autorizar implantação seletiva do circuito comercial e geração da futura candidata com código superior ao maior da Play. Não executar `comercialBundle` enquanto os aceites/configuração comercial permanecerem pendentes. Testes locais aprovados não são autorização de cobrança pública. Trocas/cadeia de tokens continuam conservadoramente bloqueadas conforme85.

## Prontidão autorizada — aguardando disponibilidade

Em 03-12-2026 o titular confirmou os três planos-base ativos por evidência visual própria e autorizou janela privada de30min exclusivamente para fixture/conta licenciada no AAB11, incluindo apenas configurações/implantações indispensáveis. Não houve nova auditoria da Play. Login fictício recuperado diretamente do Auth da fixture já selecionada, sem executar login ou expor senha; nome de usuário não reproduzido no GitHub.

O circuito QA remoto existente atende à primeira compra licenciada; não é necessário implantar o lote comercial86 para abrir esse teste. Gates públicos e privados continuam fechados. Plano privado local atualizado com autorização e `disponibilidadeConfirmada:false`; nenhum horário de abertura foi definido. Por instrução explícita, aguardar a confirmação de disponibilidade do titular antes de executar `abrir` e contar os30min. Não solicitar nova autorização para a mesma janela; a pendência é disponibilidade. Nenhum deploy, compra, AAB ou escrita em produção executado nesta preparação.
