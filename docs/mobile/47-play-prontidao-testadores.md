# Play Console: recebimento e licença — 17/11/2026

Rodada de leitura da #12. Projects conferido: Em andamento, P1. Nenhuma configuração externa alterada, publicação ou cobrança.

## Evidências ao vivo

- Perfil para pagamentos acessível. Em Como você recebe pagamentos, aparece Adicionar forma de pagamento. Recebimento e verificações continuam sem aceite; dados bancários devem ser tratados pelo titular no painel.
- Teste de licença: lista AP1303 — teste fechado com sete usuários, caixa desmarcada; resposta RESPOND_NORMALLY e Salvar alterações desabilitado. Lista não editada. E-mail Google usado no Android ainda não confirmado.
- Página inicial informa declarar status de comerciante até fevereiro de 2027. Titular deve avaliar sua classificação; não concluir que o aviso prova impedimento atual de lançamento.
- Perfil oferece inscrição no programa de taxa de serviço de 15%. Termos e inscrição não aceitos nesta rodada.
- Produtos não reconfirmados ao vivo: permanece o cadastro histórico de três rascunhos do roteiro08, sem nova ativação.

## Limite da leitura pela API

GET de inventário tentou usar a identidade dedicada via credencial local e recebeu HTTP403, iam.serviceAccounts.getAccessToken. Isso limita a representação local da conta de serviço; não demonstra falha da identidade que executa as Functions. Nenhuma permissão ampliada ou chave exportada. Script local ignorado: output/qa47-play-inventario.cjs; sem inventário JSON obtido.

## Próxima sequência

### Confirmação posterior do titular

Titular confirmou que instalou o app no Android com a mesma conta Google publicadora observada no Console. A conta publicadora já é considerada testadora de licença pela documentação oficial abaixo. Para esse teste individual, não é necessário selecionar a lista inteira de sete usuários. Cadastro da identidade de teste confirmado; compra, aviso de teste, produtos ativos e ciclo completo ainda não homologados. Não registrar o endereço pessoal no repositório.

As referências abaixo a confirmar o e-mail ficam superadas por essa confirmação. Recebimento/verificações e candidata compatível continuam pendentes.

1. Titular concluir/conferir recebimento e verificações diretamente na Play Console.
2. Confirmar o e-mail Google que instalou o app no Android; preparar a licença de teste correspondente e verificar persistência da seleção.
3. Conferir produtos/planos-base atuais e preparar ativação controlada para teste, após revisão dos gates e da candidata.
4. Usar pacote br.dev.acstech.ap1303 compatível com a Play. O debug atual com sufixo .dev não homologa compra desse aplicativo. Conferir maior versionCode antes de gerar nova candidata; último publicado conhecido: 7.
5. Executar compra fictícia, validação, direito/cotas, ACK e RTDN na #9/#15, sem duplicar configuração já concluída.

Compras permanecem desabilitadas. Não houve mudança de produto nem execução de nova suíte nesta rodada de configuração/documentação.

## Por que separar faixa de teste e licença

A faixa distribui a versão; a licença habilita os meios fictícios de pagamento. Participantes de uma faixa podem ser cobrados se não forem testadores de licença. Conferir a conta efetiva e o aviso de teste na compra antes de continuar. Fonte: [testar o Google Play Billing](https://developer.android.com/google/play/billing/test).

O publicador já tem condição especial de testador, mas não presumir que essa seja a conta que baixou o aplicativo no aparelho. Caminho e regras: [configurar teste de licença](https://support.google.com/googleplay/android-developer/answer/6062777?hl=pt-BR).
