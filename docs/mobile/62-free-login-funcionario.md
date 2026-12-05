# Free com login do funcionário — 20/11/2026

## Decisão vigente do titular

Primeiro lançamento: Free com os refinos visuais existentes; planos pagos ficam para etapa posterior. Nova decisão substitui o requisito de ponto exclusivamente no aparelho do titular: funcionário entra com login/senha próprios e registra no próprio celular. Titular confirmou liberar também os módulos que o administrador permitir. Até2funcionários cadastrados; Escritório contábil e importação fiscal por QR continuam fora do Free.

Esta rodada implementou e testou localmente a alteração. Não houve deploy, nova candidata Android, instalação, publicação, migração remota, mudança em conta real ou cobrança. QA8 instalada ainda contém a regra anterior; não pedir ao titular que encontre a mudança nela.

## O que mudou e por quê

- Catálogo Free permite colaboração; guardas do backend e Rules autorizam o funcionário ativo, mantendo suspensão, vínculo/grupo e restrições dos módulos. Conta consulta adicional e administrador extra não são concedidos pelo Free.
- Reaproveitado Firebase Auth/login e ponto individual existentes. Nenhuma senha é gravada em documento de funcionário; cadastro usa Auth já existente no produto. Cada funcionário continua restrito ao próprio cadastro/ponto; o cliente não escolhe outro funcionário para registrar.
- `criarMembro` aceita vínculo opcional a cadastro ativo do mesmo grupo. Transação impede dois logins para o mesmo funcionário, preserva cadastro/histórico e não consome vaga adicional. Criação de novo funcionário continua consumindo cota2, serializada no grupo. Falha de cadastro remove o login recém-criado sem vínculo, pelo mecanismo compensatório existente. Repetição devolve o mesmo resultado.
- Gestão→Usuários oferece escolher cadastro existente ao criar login. Após criar, encaminha para Gestão, evitando obrigar Free a abrir Escritório bloqueado. Login já existente deve ter seu acesso editado; não criar outro para a mesma pessoa.
- Novos logins de funcionário começam com ponto e demais módulos desabilitados. Administrador escolhe Ponto, Tarefas, Compras, Alimentação, Lembretes e Cuidados em Salvar acesso. Campos ausentes em perfis antigos mantêm compatibilidade anterior; nenhuma permissão real foi regravada nesta rodada. As funcionalidades disponíveis também respeitam a edição do aplicativo — esta mudança não reintroduz Cuidados na edição Android que o exclui.
- Preferências do funcionário antes ignoradas pelo normalizador/backend agora são preservadas. Funcionário não ganha gestão, gerência de usuários, criação administrativa de tarefas ou finalização de compras ao receber acesso ao módulo; mantém as ações próprias já previstas para o papel. Não é delegação de administrador.
- Rotas, navegação e guardas da interface, inclusive resumos embutidos no Ponto, respeitam os módulos. Functions protegem operações/consultas; Rules protegem coleções compartilhadas, sem depender apenas de esconder botões. Push/ações de tarefa e anexos usam os controles correspondentes.
- Novas entradas no terminal do titular são recusadas no servidor e na interface. Recibos antigos continuam reconciliáveis e jornadas anteriores podem ser concluídas; não apagar/reabrir as jornadas60. O acompanhamento administrativo permanece. Revogação não permite iniciar outra jornada, e servidor preserva conclusão de jornada própria já aberta.

## Validação local

- Suíte geral:411aprovados,69condicionais ignorados,0falhas. Primeira execução no sandbox não conseguiu builds esbuild; também expôs import relativo no teste de rota em data URL, corrigido para o arquivo real. Repetição fora da restrição passou.
- Integração isolada Auth/Firestore:38testes aprovados,0falhas/ignorados, com arquivos de login Free, membros/cota, compartilhamento, terminal legado, QR e Escritório. Rules copiadas exatamente para configuração ignorada de teste; projeto demo-free-login, portas isoladas18877/19098.
- Lote final de cadastro:7testes aprovados,0falhas, repetido após restringir permissões iniciais e proteger a conclusão de rotina fixa por gravação direta; log `output/free-login-cadastro-final.log`. Os lotes38/7 se sobrepõem; não são45cenários únicos.
- Lint e build Vite aprovados; build repetido após proteger resumos embutidos do Ponto. Sem homologação visual/física desta alteração, nem afirmação de que suites ignoradas foram executadas.

Integração verifica login real no Auth emulado; vínculo sem duplicar cadastro; repetição/compensação; duas criações concorrentes e bloqueio da terceira; rejeição de funcionário de outro grupo; revogação de módulos no backend/Rules; recusa de autopromoção e leitura alheia; entrada própria idempotente; conclusão após revogação; recusa de nova entrada pelo titular; fechamento/recibos legados; bloqueios comerciais QR/Escritório.

O primeiro ensaio de configuração local teve caminhos/linha Windows incorretos e não executou os testes. Emulador sem Rules não foi usado como evidência. Rodadas de integração encontraram retorno incorreto de funcionarioId no novo caminho de vínculo e incompatibilidade do contrato de suspensão com a nova guarda de módulo; ambos corrigidos antes dos resultados aprovados. Nenhum contorno de validação ou permissão remota.

## Próxima entrega agrupada

1. Revisar delta exato de Functions/Rules/frontend para implantação coordenada; manifesto55/56 e AAB8 são anteriores, não reutilizar como prova da fonte nova. Conferir provisionamento Free de grupos novos e migração de grupos em transição — regime existente não foi ativado globalmente nesta rodada.
2. Preparar candidata atualizada depois de conferir maior código Play. Não reutilizar8. Regras remotas/clientes antigos exigem sequência de entrega para não abrir acesso parcialmente.
3. Um roteiro Android/PWA: administrador vincula/cria até2logins, habilita/revoga módulos; funcionário entra, registra sequência própria, não vê dados alheios nem módulos negados; suspensão/retomada e GPS conforme plano de testes. Conferir tudo no backend ao fim do lote.

Ponto negativo físico, provisionamento/migração, FCM de negócio e regressão integrada continuam pendentes. Cobrança Play/Mercado Pago não bloqueia o lançamento Free aprovado; segue trabalho posterior. Sem novo Design System2.0 nesta entrega.

Registros antigos de Free sem compartilhamento e ponto no titular são históricos; resultados60 continuam válidos para a versão testada, sem homologar o novo ponto individual. Atualizar Projects uma vez por entrega, sem pedir confirmação a cada clique.
