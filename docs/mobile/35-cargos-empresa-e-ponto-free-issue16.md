# Cargos da empresa e esclarecimento do Free — 16/11/2026

## Pedido e entrega

Na ficha do Escritório contábil, etapa Contrato, Cargo agora é uma lista com Babá, Diarista e Doméstica. Botão Criar cargo da empresa permite cadastrar outros nomes e selecioná-los; salvar a ficha atribui o cargo à pessoa. Criar um cargo não salva automaticamente a ficha. Cargos já existentes nas fichas continuam disponíveis, inclusive grafia/espaços anteriores, sem migração automática.

Catálogo personalizado persistido em cargos no contexto do grupo; três padrões são opções do produto, sem semear documentos em toda empresa. Backend aceita operação cargo na escritorioOperacao existente. Nome normalizado para detectar duplicatas de espaços/acentos/caixa, chave determinística SHA256 e transação impedem duplicação. Nome até80caracteres e allowlist de campos. Padrões equivalentes retornam o nome canônico sem criar duplicata.

Criação exige administrador ativo e direito ao Escritório, conferidos no servidor. Free/expirado/perfil funcionário bloqueados; escrita direta Firestore negada e leitura restrita ao administrador no contexto autorizado. Cargos continuam texto na ficha para compatibilidade. Não foram criadas cotas comerciais novas nem recursos de excluir/renomear cargos.

## Validação

Nove testes aprovados, nenhum ignorado/falha: catálogo padrão/personalizado/legado, duplicação, dados inválidos, Free, planos pagos, expiração, perfil, isolamento e escrita direta. Lint/sintaxe e build mobile USB aprovados; assembleDebug BUILD SUCCESSFUL. Configuração FCM restaurada após gerar variante demo.

Usuário autorizou operar o aparelho por USB para executar os testes. Aplicativo debug em primeiro plano, desbloqueado; usados apenas conta Prata e dados fictícios nos emuladores demo-ap1303. APK atualizado com install -r, sem apagar dados ou alterar pacote Play.

Observado diretamente no Android:

- Lista apresenta Babá, Diarista, Doméstica e cargo legado.
- Selecionar Babá sem salvar, tentar Compras e cancelar mantém Babá na ficha: rascunho protegido.
- Criado Cuidadora QA pela interface; app selecionou o novo cargo e consulta somente leitura confirmou documento no Firestore local.
- Cargo salvo anteriormente na ficha permaneceu inalterado: criar catálogo não atribui automaticamente ao funcionário.
- Voltar Android mostrou aviso; confirmado descarte da alteração fictícia. Consulta local confirmou catálogo preservado e ficha sem nova atribuição.

Durante QA, cargo legado com espaço final não casava com option sem value explícito. Corrigido com value próprio da opção, preservando a string já salva. A compilação/instalação final desse ajuste deve ser registrada separadamente da observação do primeiro APK.

Revisão final: lint e dois testes de catálogo repetidos e aprovados; build mobile e assembleDebug concluídos. APK final instalado com install -r: Success, após descarte confirmado pelo agente na interface. Configuração FCM restaurada; atividade debug aberta. Preservação de espaços revisada/testada no código; o percurso físico de criação/cancelamento/descarte descrito acima foi feito no primeiro APK desta rodada, antes desse ajuste mínimo. Não afirmar reinspeção física específica da grafia final.

Evidências locais ignoradas: issue16-cargos-testes.log, issue16-cargos-regressao.log, issue16-cargos-lint-final.log, issue16-cargos-build-final.log e issue16-cargos-apk.log. Capturas permanecem locais; não publicar dados pessoais das fichas.

## Free

Titular estava na conta fictícia Prata; terminal Free é ocultado pelo backend nesse plano. Usuário confirmou que confundiu os planos. Free usa aparelho do titular, até2funcionários sem login individual, seleção explícita, confirmação da pessoa e conexão/GPS/local autorizado. Caminho: Ponto → Ponto no aparelho do titular · Free; jornada e locais em Gestão → Ponto, ajustes e locais. Fixtures locais Free ainda sem local autorizado; não foi batido ponto ou concedida localização pelo agente. Nenhuma regra comercial alterada por essa dúvida.

## Entrega remota

Sem deploy/publicação/novo AAB ou cobrança. Backend/Rules do catálogo foram alterados localmente e precisam de revisão e publicação coordenada futura com o cliente; a versão Play/PWA remota não recebe esta função apenas por instalar o debug USB. #16 permanece Em andamento; registrar dependência de rollout na #9. Homologação PWA/edição da loja e falha real de gravação continuam pendentes.
