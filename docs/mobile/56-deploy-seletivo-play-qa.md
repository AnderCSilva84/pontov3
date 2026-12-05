# Deploy seletivo Play QA — 18/11/2026

Executado após solicitação explícita do titular para implantar e verificar as duas Functions, mantendo compras bloqueadas. Manifesto55 era uma fotografia sem autorização; a solicitação posterior autorizou este lote específico, sem ativação de grupo, produto ou cobrança.

Fonte: HEAD7a56f188bd598b1d3e55c65b91cd3ed7d665c0bd, código de configuração QA240ef00. Os21 hashes do manifesto55 foram reconferidos antes do envio. Arquivos do usuário .gitignore e scripts/capturar-ui-android.ps1 preservados fora do conjunto versionado.

## O que foi implantado

Projeto explícito ponto-app-1c55a, us-central1, somente:

- autorizarInicioCompraPlayTeste: criada, Node24, ACTIVE; atualização2026-11-18T13:47:46.403762625Z.
- consultarAssinatura: atualizada, Node24, ACTIVE; atualização2026-11-18T13:47:52.486647585Z.

Ambas usam a identidade padrão de execução809643426461-compute@developer.gserviceaccount.com, como revisado. Nenhuma identidade dedicada nova ou concessão manual IAM foi solicitada. CLI realizou verificações habituais das APIs/identidades de serviço; esta rodada não auditou globalmente alterações IAM automáticas do provedor.

Comando executado com saída zero e Successful create/update:

```powershell
firebase deploy --project ponto-app-1c55a --only 'functions:autorizarInicioCompraPlayTeste,functions:consultarAssinatura' --non-interactive
```

## Verificação pós-deploy

[Resultado sanitizado](56-verificacao-play-qa.json), proveniente de metadados e chamadas reais:

- [x] Total de Functions62→63: uma criação e uma atualização esperadas.
- [x] As duas selecionadas ACTIVE, Node24, região/identidade conferidas.
- [x] POST anônimo com formato válido: ambas401 UNAUTHENTICATED. Nova callable recebeu apenas produtoId permitido; nenhum token de compra ou credencial foi enviado.
- [x]61 Functions fora do lote conservaram updateTime, identidade e configuração de gatilho comparados ao snapshot anterior; nenhuma exclusão/realocação.
- [x] Documento privado de configuração comercial integralmente igual ao anterior: cinco gates desligados e lista de grupos permitidos vazia.
- [x] Release Rules e updateTime iguais à leitura55; nenhuma publicação Rules, cargos/empregador ou delta integrado por consequência deste lote.
- [x] Inventário das duas fixtures conhecidas com assinaturaInventario igual à leitura55: cadastros e uso preservados. IDs privados permanecem só em output ignorado.

Fonte enviada inclui o pacote Functions, mas somente as duas entradas selecionadas receberam implantação. Os outros handlers declarados no mesmo index.js não foram publicados; a comparação remota comprova preservação de suas revisões/metadados. A cópia do empregador/cargos continua no delta integrado.

## O que isso comprova e o que falta

A nova entrada agora existe no backend real, e a consulta informa o novo contrato. Cliente antigo tolera o campo adicional. A barreira de autenticação foi conferida remotamente;401 não certifica autorização de titular/grupo, reserva autenticada ou compra. Os testes de emulador e SDK local dos roteiros51/52 continuam válidos, mas não foram repetidos ou apresentados como testes remotos autenticados.

- [ ] Escolher explicitamente grupo remoto para homologação, preservando cenário Free e transição do grupo antigo. Nenhum grupo foi habilitado nesta rodada.
- [ ] Preparar habilitação reversível e smoke autenticado do SDK remoto; a nova operação cria reserva privada e exige autorização de escrita de teste.
- [ ] Conferir maior código Play, assinatura, configuração QA aprovada, candidato positivo e faixa interna. Código7 continua consumido; nenhuma candidata nova gerada.
- [ ] Compra fictícia/API/direitos/cotas/ACK/RTDN e demais estados/canais #9/#15; verificação bancária #12 ainda externa.

## Evidências e preservação

Arquivos locais output/qa56-deploy.log, qa56-functions-antes/depois.json, qa56-verificacao.json e qa56-gates-antes-privado.json. Configuração privada e grupos detalhados não são publicados no GitHub. O predeploy lint do pacote é placeholder conhecido; não equivale a nova suíte/lint real. Fonte/hash e resultados prévios408/68 ignorados/0falhas do roteiro54 foram preservados, não reexecutados nesta rodada de deploy.

CLI emitiu aviso conhecido de alertaListaCompras com localização e gatilho em regiões diferentes. Essa Function permaneceu fora do lote e com metadados inalterados; não houve realocação para suprimir o aviso.

#7/#9/#12 permanecem abertas, #14 cancelada. Nenhuma alteração de gates/grupos, migração, compra/cobrança, Rules, frontend público, APK/AAB, instalação ou publicação Play. Somente o deploy backend autorizado acima foi realizado.
