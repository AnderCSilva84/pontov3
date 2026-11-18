# Revisão de planos e candidata Play — 17/11/2026

## Conferência ao vivo

Titular informou ter adicionado a forma de recebimento. Console agora solicita verificar a conta bancária para fazer/receber pagamentos. Dados bancários omitidos; confirmação/verificação deve ser feita pelo titular, sem enviar valores de depósitos, extratos ou credenciais ao chat. Não foi concluído aceite de recebimento/verificações.

Inventário e planos-base abertos individualmente no Console:

| Produto | Base | Região | Preço | Estado |
| --- | --- | --- | --- | --- |
| ta_no_ponto_prata | mensal | Brasil | BRL14,90 | Rascunho |
| ta_no_ponto_ouro | mensal | Brasil | BRL29,90 | Rascunho |
| ta_no_ponto_diamante | mensal | Brasil | BRL49,90 | Rascunho |

Três bases com renovação automática mensal, carência7 dias e suspensão automática53 dias. As páginas oferecem adicionar benefícios da assinatura (recomendado). Nenhuma edição, ativação ou cobrança. Valores e IDs coincidem com o cadastro aprovado e functions/assinaturas-play-config.json.

## Revisão da candidata no código

- android/app/build.gradle mantém BILLING_COMPRAS_HABILITADAS=false. Release usa pacote br.dev.acstech.ap1303; debug .dev não serve para homologar compras desse produto.
- src/services/playBilling.js não fornece podeComprar à sessão; o padrão em src/utils/playBilling.js é false. Não basta alterar a flag Java.
- HomologacaoPlay.jsx somente restaura/valida compras existentes. Ainda não há ação de iniciar a primeira compra de teste nessa tela.
- processarCompraPlayTeste verifica na loja e concede somente compras identificadas como teste, sob grupo/gates privados. Isso ocorre depois da compra e não impede uma cobrança real na janela da loja: é indispensável conferir conta licenciada e meio fictício antes de confirmar.
- Último código publicado conhecido7; maior código atual não foi reconfirmado nesta rodada. Não reutilizar7 nem marcar disponibilidade de outro código por suposição.

## Trabalho necessário antes do novo AAB

- [x] Reconfirmar três produtos, preços e estado no Console.
- [x] Reconciliar cadastro com IDs/base locais e identificar bloqueios de compra.
- [x] Registrar conta publicadora confirmada pelo titular como conta do Android; condição de licença documentada no roteiro47.
- [ ] Titular concluir verificação bancária exigida pelo painel.
- [ ] Implementar início controlado da compra na homologação, isolado da contratação de produção; autorização do titular/grupo no servidor, sessão protegida e prevenção de duplicidade.
- [ ] Processar retorno/eventos e retomada da compra pelo servidor, com pendência/erro/cancelamento e entrega/ACK revisados antes da habilitação.
- [ ] Testar guardas de isolamento/gates e fluxo controlado, depois revisar ativação dos planos e habilitar somente grupo QA.
- [ ] Conferir maior versionCode, gerar/inspecionar AAB assinado compatível e enviar ao teste interno na etapa própria.
- [ ] Homologar compra fictícia/API/direitos/ACK/RTDN e demais estados na #9/#15.

Nenhum AAB novo gerado; candidata ainda não pronta para compra. Nenhum gate, dado remoto, assinatura, IAM ou configuração da loja alterado. Revisão de leitura/documentação, sem suíte repetida nem publicação. #12 permanece Em andamento; execução do fluxo de compra pertence à #9/#15.
