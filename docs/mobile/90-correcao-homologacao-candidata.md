# Bloqueio preventivo da homologação comercial AAB12

04-12-2026. AAB12 enviado ao teste interno por relato do titular. Nenhum aparelho conectado ao ADB nesta retomada; instalação12/autenticação/navegação ainda não confirmadas no dispositivo. Não repetir compra QA11 como se homologasse o fluxo comercial12.

## Lacuna identificada e responsabilidade

A candidata12 foi preparada com modos fixos: os novos CTAs chamam endpoints comerciais, cliente espera `teste:false`, backend comercial recusa compra licenciada. Abrir QA mostra o painel QA antigo; abrir gates comerciais não resolve uma compra fictícia e está proibido. Esse limite da entrega anterior impede validar o circuito solicitado e não deve ser contornado retornando falso tipo de compra. Requer mudança do cliente; só configuração remota ou reinstalação do mesmo12 não a incorpora.

## Correção local concluída

Consulta do servidor pode selecionar explicitamente homologação privada pela interface comercial. Exige cinco gates QA ativos, todos os comerciais fechados, única fixture na allowlist, UID autorizado em configuração privada e janela identificada com prazo válido. Flag adicional ausente significa desligado. Publicação de código não abre janela.

Mesmo componente de CTAs e mesmos endpoints comerciais em teste; painel QA antigo fica oculto nesse modo para não manter duas sessões da ponte. Cliente aceita resposta de teste somente com marcador explícito de homologação privada retornado pelo servidor. Compra, recibo e direito continuam `teste:true`; nunca se disfarça compra fictícia como real. Aviso visível de homologação privada orienta cartão de teste.

Verificador seleciona o tipo no servidor e confere novamente após a Developer API. Entrega e reconciliação revalidam prazo/conta para recibo privado. Compra real na janela fictícia é recusada. Fora dela, contrato comercial original continua exigindo compra real verificada. Reserva, vínculo, produto/base, transação, idempotência e ACK posterior à entrega preservados.

## Evidências proporcionais

- 29 testes direcionados aprovados (incluindo três novos: endpoints privados, conta/prazo/mudança de janela, contrato do cliente).
- Três cenários em Firestore local real aprovados; runner conta quatro com contêiner. Mesmos endpoints entregam/ACK/restauram uma compra realmente de teste; tipo real recusado; prazo vencido não concede direito nem mostra contratação. Google API é double nesses testes, não compra remota nova.
- Lint do delta e build web mobile-release aprovados (9,37s). Sem nova suíte completa, instalação de dependência, deploy, gate ou AAB.

## Preparação objetiva da rodada física

Após autorização da implantação/candidata corrigida, conectar USB e confirmar código/instalador; titular executa login e navega em Gestão/Ponto/Financeiro/Relatórios sem operações reais. Conferir preços14,90/29,90/49,90 e CTAs/cor/Ouro recomendado. Conferir reemissão e discriminação da #30 em prévia fictícia sem reescrever folha.

Na janela privada comercial corrigida, uma compra fictícia controlada, observação servidor/API→direito→ACK→RTDN e restauração, sem repetir toda a matriz11. Não iniciar tempo antes da disponibilidade do titular. Critérios não observados permanecem pendentes.

A fixture anterior já tem histórico de assinatura. Guardas contra segunda compra continuam intencionais; não apagar direito/pagamento para viabilizar teste. Antes de nova aquisição, selecionar fixture sem compra anterior explicitamente autorizada, ou usar restauração caso a Play ainda devolva a compra. Não declarar nova compra possível na fixture antiga sem essa condição.

## Ações que dependem de autorização

Novo lote revisável `90-lote-correcao-homologacao-comercial.json`: mesmas nove Functions, somente atualizações, hashes da correção. Nenhuma alteração em produção realizada nesta rodada. Implantação exige nova autorização porque o lote86 anterior já foi implantado e seu conteúdo deve permanecer rastreável.

Confirmar próximo versionCode livre antes de gerar a candidata corrigida (13 se maior consumido ainda for12). AAB12 preservado; nenhum pacote novo gerado aqui. Correção exige nova versão do cliente, não apenas novo backend. Cobrança pública permanece bloqueada. Não encerrar #9/#12/#15 nem declarar candidata12 homologada integralmente.
