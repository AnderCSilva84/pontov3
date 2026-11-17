# Cadastro → jornada → escala → locais — 17/11/2026

## Aceite local V4

- [x] Percorrer as quatro etapas da ficha existente da Cuidadora Ficticia Push43, alterar Cargo para Doméstica e salvar na revisão. Aguardar confirmação real, sem tratar Salvando como sucesso.
- [x] Usar Continuar para jornada e locais: Gestão abriu em /admin, com push43-func selecionada e identidade correta junto à jornada.
- [x] Salvar modalidade44 com vigência atual17/11/2026; conferir jornada persistida no Firestore Emulator.
- [x] Tentar42h em30/11/2026: mensagem de rejeição, sem nova jornada no banco. Regra de vigência do produto, sem afirmação de mudança legal geral.
- [x] Salvar42h em01/12/2026: cinco dias de504min/8h24 e duas folgas; resolvedor real confirmou44h em novembro e42h em dezembro.
- [x] Cancelar exclusão da programação futura: duas versões mantidas. Confirmar exclusão: somente01/12 removida; versão17/11, escala e locais preservados. Repetição final pelos botões nativos, sem depurador ativo durante o diálogo; zero botões CANCEL/OK pendentes após cada ação.
- [x] Tentar40h com vigência16/11: rejeição de alteração retroativa, banco manteve44h de17/11.
- [x] Criar Local fictício QA44 com endereço fictício, coordenadas manuais0/0, raio150m e autor push43-admin. Salvar seu vínculo à funcionária.
- [x] Reabrir Gestão: mesma funcionária, segunda08:00–17:00 e local marcado. Trocar para Outra funcionária QA44: segunda10:00–17:00 e local desmarcado; voltar restaurou a configuração correta.
- [x] Executar testes existentes de jornada/programação:10 aprovados, zero falhas/ignorados.

## Como o código sustenta o fluxo

Nenhuma alteração de produto foi necessária. `FichaFuncionario` só libera o encaminhamento após onSalvar confirmar a gravação. `Financeiro.abrirJornada` transporta uid/grupo/id pelo sessionStorage; Admin confere esses três valores contra os funcionários carregados antes de selecionar o destino. Isso evita encaminhar a edição para outra ficha por posição na lista.

As versões ficam no array jornadas com uma data de vigência; `jornadaNaData` escolhe a versão aplicável à data consultada. Portanto, programar dezembro não deve trocar os cálculos de novembro. `removerProgramacaoFutura` recusa vigência passada/atual e filtra somente a futura escolhida; Admin executa a remoção em transação. A jornada atual aparece como Histórico preservado, sem comando de exclusão.

O catálogo de locais pertence ao grupo; o array locaisPermitidos pertence a cada funcionário. Criar um local e autorizar uma pessoa são gravações diferentes. Os testes verificaram ambos no banco e na seleção da interface, incluindo outra ficha sem autorização.

## Ambiente, tentativas e evidências

APK debug do commit44b866b já instalado, pacote br.dev.acstech.ap1303.dev; Samsung R9XXA0AHCEJ. Conta push43-admin, grupo push43-grupo-a, projeto ap1303-android-push-teste com dados locais nas portas9097/8876/5006. Ambiente e reverses preservados conforme roteiro43; demo anterior e edição Play não foram alterados.

Cuidadora fictícia já existia. A segunda ficha qa44-outra foi preparada diretamente no emulador somente para isolamento; isso não certifica criação de um novo acesso Auth pela interface. Não houve folha, pagamento ou registro de ponto criado. Não foi usado GPS, botão de localização atual, busca externa de endereço ou mapa. As coordenadas0/0 são exclusivamente fictícias e não constituem local físico autorizado para homologação V6.

Na primeira tentativa de avançar, a Function ainda mostrava Salvando; a confirmação foi aguardada antes do encaminhamento. Na tentativa inicial de excluir, o controle de confirmação via CDP resolveu o JavaScript, mas deixou duas janelas nativas antigas; elas foram canceladas. Não usar essa tentativa como aceite físico. Repetição final abriu Excluir programação por toque no botão visível, respondeu CANCEL/OK também por toque e confirmou diálogo fechado, estado do banco e mensagem de sucesso. Não foi demonstrado defeito de produto a corrigir nesse percurso final.

Evidências locais em output/: jornada44-testes.log, jornada44-programacao.png, jornada44-local-persistido.png, jornada44-banco-locais.json, jornada44-cancelamento-nativo.json e jornada44-confirmacao-nativa.json. Captura final de locais inspecionada sem modal sobreposto; local marcado, endereço fictício e raio legíveis. As capturas permanecem locais, sem anexos no GitHub.

## Escopo restante

V4 concluído neste ambiente Android/Firebase local. Não equivale à regressão da candidata Play/PWA, teste físico de GPS/ponto ou fechamento integral da #16. V5 segue aberto para interface integrada em larguras, teclado, acessibilidade, foto/inicial e ações ainda não cobertas. Não repetir rascunho/datas/cargos já aprovados sem mudança relevante.

#16 permanece Em andamento; #6 mantém Em validação até entrega PWA/candidata. Próxima frente: V5. Sem mudança de código de produto, build/instalação nova, push Git, deploy, publicação, cobrança ou dados remotos nesta rodada. Conexão temporária CDP9223 removida ao final; APK ficou na conta fictícia, sem edição ou diálogo pendente.
