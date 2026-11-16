# Refino visual e fluxo — #16, 16/11/2026

## Ícones dos planos e retorno sobre a prévia

Titular solicitou ícones para Grátis/Prata/Ouro/Diamante e informou “No mais, a princípio é isso aí”. Criado PlanoIcone.jsx com SVGs locais de presente, medalha, coroa e diamante. Cores por plano e fundo leve; nomes permanecem textuais e ícones decorativos com aria-hidden para evitar repetição pelo leitor de tela. Sem dependência de imagens remotas, alteração de preços/cotas ou compra.

Prévia fictícia foi aberta no Chrome: Planos/terminal em larguras320/390, terminal/Planos/histórico/PDF em1280, histórico mobile e controles de Compras320/390. Carregar mais no histórico mostrou5→10 e indicou2restantes na massa de12. Compras foi uma montagem dos controles, não a página completa. Algumas capturas iniciais não incluíam App.css/nav/compras; corrigida a montagem e build da prévia aprovado, porém a tentativa de recarregar para reinspeção final foi interrompida pela ferramenta por incerteza da URL. Não declarar QA visual final de todos os estilos concluído. PDF foi documento fictício em iframe web; Android/leitor externo não foi validado nessa prévia. Evidências qa16-*.png em output, fora do Git.

Aceite inicial do titular não fecha os itens parciais de cadastro/escala/feedback, nem publicação/homologação física. Ícones implementados localmente e aguardam publicação. Sem novo deploy ou AAB.

Retomada do WIP preservado em5f50ca7, sem reverter os arquivos. Decisão explícita do titular: **Free no aparelho do titular; funcionário registra no próprio celular nos planos pagos**. A frase anterior da issue não altera essa regra comercial.

## Implementado localmente

- Planos: cards mostram os recursos incluídos, com resumo do plano atual; renovação/cancelamento recolhidos e texto menor. Contratação permanece indisponível.
- AcessoRecurso: card com indicador de carregamento, texto curto e suporte a movimento reduzido; guardas comerciais mantidas.
- Compras: botões de atualização alinhados, ícone fiscal; categorias e contribuição de preços movidas da Gestão para Compras (Categorias/Preços na cidade).
- Histórico contábil: cada seção mostra5registros e carrega mais5, com estado vazio e ordenação estável. É paginação de exibição: consulta ainda carrega a coleção/período existente e PDF exporta o conjunto inteiro, não só os5visíveis.
- Terminal Free: hierarquia visual, cartões dos horários e confirmação individual preservada. Mensagem de marcação confirmada depende de status confirmado, não apenas HTTP200.
- Avisos: componente FeedbackAcao após sucesso em operações cobertas de Compras, Escritório e Gestão/terminal; ainda não é cobertura universal de toda ação do aplicativo.
- Fotos/iniciais: IdentidadeFuncionario em Gestão, acompanhamento, terminal, Escritório e histórico. Usa foto já disponível/URL HTTPS ou iniciais; não amplia permissão de consultar fotos e nem todo registro histórico tem foto associada.
- Notificação de refeição: card amigável no primeiro plano, compartilhado entre edições Android. Estilo nativo com cor, categoria, subtítulo e resumo. Aparência final do sistema depende do Android; exige novo binário e teste físico.
- PDF: painel flexível com área rolável e FitH no navegador; Android mantém leitor externo. Não declarar problema visual resolvido sem conferir arquivo/aparelho.
- Escalas: data padrão deixou de ser fixa em dezembro e passou a hoje; restrição já aprovada de42h desde01/12 permanece. Listagem deduplica vigências preservando a primeira versão usada pelo resolvedor. Exclusão confirmada e transacional somente de programação futura, preservando histórico e registros.
- Cadastro: criação de funcionário com login encaminha para ficha do Escritório; atalhos entre cadastro e jornada/locais mantêm funcionário escolhido e escopo por usuário/grupo no sessionStorage. Isso conecta telas existentes, não é um assistente único completo. Free mantém bloqueio do Escritório; não conceder cadastro contábil por conveniência visual.

## Correções desta retomada

CSS de refino carregado depois dos estilos base. Efeito de assinatura do Escritório agora depende também de uid/grupo, evitando manter inscrição do contexto anterior. Fluxo de criação liga ao cadastro com identificador retornado pelo servidor. AvisoRefeicao compartilhado evita divergência entre edição loja e edição completa. Sem mudança em Functions, Rules ou dados remotos.

## Verificação

- Lint aprovado sem erros/avisos após corrigir dependências do efeito.
- Build web de produção aprovado; log issue16-final-build.log. Build final após consolidação do componente em issue16-fechamento-build.log.
- Suíte geral:382aprovados,67ignorados,0falhas em issue16-final-tests.log. Inclui os2testes novos de programação/deduplicação; ignorados não comprovam integração emulada.
- Android: compileDebugJavaWithJavac e testDebugUnitTest aprovados, BUILD SUCCESSFUL; issue16-android-retomada.log. Corrigido caminho do SDK via ANDROID_HOME na execução, sem inserir caminho privado no Git.
- Execução inicial restrita falhou por acesso negado a diretórios no esbuild; repetida com permissão de execução apropriada, sem alterar lógica para esconder falhas.
- Não houve QA visual de navegador/aparelho nesta retomada. Sem novo AAB, publicação PWA, deploy, ativação ou cobrança. As melhorias não estão na instalação interna7.

## Pendências explícitas

1. Conferir visual responsivo e PDF com documento real fictício; validar notificações no Android e fotos em cada contexto.
2. Reproduzir a escala semanal repetida no fluxo exato relatado. Deduplicação de vigências é ajuste concreto, não prova de solução desse relato.
3. Fechar cadastro sequencial completo (pessoal/contrato/endereço/jornada/escala) sem violar capacidades Free; hoje há ficha e atalhos.
4. Ampliar feedback para ações ainda não cobertas, sem toast de sucesso em retorno rejeitado/pendente.
5. Validar exclusão futura em conta fictícia e revisar comportamento solicitado para escalas já vigentes, cujo histórico foi preservado nesta entrega.
6. Publicar versão web/Android somente na rodada própria depois de revisão. Homologação Free #9 continua aguardando local autorizado; não usar o refino para dispensar essa proteção.

Por que transação na exclusão? Ler e salvar separadamente poderia apagar uma programação adicionada em outra sessão. A transação relê a lista e repete se ela mudou. Por que paginação só visual? Atende ao excesso de linhas sem cortar a exportação; reduzir leituras do banco exige paginação de consulta e índices em uma etapa própria.
