# Acesso de revisão e declarações — 21/11/2026

## Acesso de revisão corrigido

Na Play, a seção antes chamada Acesso ao app agora se chama Detalhes do login. Estão cadastrados dois acessos demonstrativos, administrador e funcionário, com os e-mails esperados da rodada68. As instruções descrevem grupo isolado fictício, login sem OTP/pagamento, banner de demonstração, simulação sem GPS, navegação por permissões e notificações desativadas. A validação GPS normal permanece preservada.

A comparação privada com as credenciais DPAPI já validadas encontrou senha divergente somente no cadastro do administrador na Play. O titular autorizou corrigir esse campo. Foi alterada apenas a informação entregue ao revisor: nenhuma senha do Firebase, conta ou permissão foi alterada.

A Console confirmou a alteração salva e pronta para revisão. O cadastro foi reaberto e a senha persistida conferiu exatamente com a credencial existente. Funcionário já conferia antes. Não guardar senhas, seus hashes ou capturas dos formulários no repositório. Os testes de login da rodada68 não foram repetidos.

Essa correção ainda não foi enviada à análise. Não houve publicação pública, novo AAB, deploy ou cobrança. A navegação completa com as contas demonstrativas no Android continua distinta da conferência dos campos da Console.

## Declarações observadas na Console

A guia Precisa de atenção informou Tudo em dia; Concluídas mostrou10declarações. Isso comprova preenchimento no painel, não aprovação de mérito pelo Google.

| Declaração | Valor observado |
| --- | --- |
| Detalhes do login | Duas contas/instruções; correção do administrador salva em21/11 e pronta para revisão |
| Recursos financeiros | Meu app não oferece recursos financeiros; edição26/10 |
| Apps de saúde | App sem recursos de saúde; edição26/10 |
| Segurança dos dados | Coleta/compartilhamento declarados; exclusão disponível; resposta global de criptografia em trânsito Não |
| Política de Privacidade | `https://ponto.acstech.dev.br/privacidade/` |
| Público-alvo | Maiores de18anos |
| Classificação de conteúdo | Brasil12anos; demais classificações regionais presentes |
| ID de publicidade | Não usa |
| App governamental | Não é governamental |
| Anúncios | Não tem anúncios |

Exportação original: `70-seguranca-dados-play.csv`. São17subtipos selecionados em9categorias; o resumo da Console menciona9tipos. Não há redução de17para9 a corrigir por essa contagem. Preservados dados pessoais, compras/outros financeiros, localização aproximada/exata, fotos, saúde, eventos de agenda, documentos, conteúdo/ações e identificadores. Links de exclusão apontam para `https://ponto.acstech.dev.br/excluir-conta/`.

## Pendências delimitadas

1. Reconciliar as respostas salvas de saúde/finanças com o escopo efetivamente acessível da versão9, incluindo demonstração e conteúdos residuais. As propostas de26/10 no inventário local sugeriam Outro e deixavam dúvida de enquadramento; o painel hoje informa ausência de recursos. A divergência documental foi identificada, sem mudar respostas por suposição nem afirmar conformidade definitiva.
2. Conferir a navegação das contas demonstrativas no Android seguindo as instruções existentes. Não repetir o teste físico de ponto Free já aprovado nem criar marcações de trabalho para isso.
3. Consolidar a publicação coordenada e enviar as mudanças à revisão na etapa própria; tratamento dos grupos existentes e verificação do PWA no domínio público continuam no checklist da #7.

## Por que isso foi feito

Credenciais válidas no Firebase não garantem que a senha copiada para a loja esteja correta. A comparação entre as duas fontes encontrou e corrigiu esse erro sem mudar o aplicativo. Da mesma forma, uma declaração marcada como concluída apenas confirma que foi respondida: comparar seus valores com o produto evita tratar rascunhos antigos como configuração vigente.
