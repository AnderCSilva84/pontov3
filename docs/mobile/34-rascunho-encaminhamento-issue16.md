# Rascunho e encaminhamento — 16/11/2026

Continuação autorizada da #16, sem publicação. Android debug conectado aos emuladores demo-ap1303; aceites anteriores de login, escalas, cargo e datas preservados. Não gerar novas compras, marcar ponto ou alterar dados remotos nesta validação.

## Casos físicos em sequência

1. Na ficha de Ana fictícia, alterar cargo para RASCUNHO QA sem salvar; selecionar Bruno e cancelar o aviso. **Titular confirmou aviso e rascunho preservado no Android em16/11.**
2. Selecionar Bruno novamente e confirmar descarte; voltar a Ana e conferir ausência do rascunho. **Titular confirmou descarte correto em16/11.** Não confundir cancelar navegação com persistência de rascunho após fechar o app.
3. Na ficha de Bruno, salvar e usar Continuar para jornada e locais. **Titular confirmou Gestão aberta com Bruno selecionado em16/11.** Escolher a segunda pessoa evita aceitar um atalho que apenas selecionasse a primeira da lista. Nenhuma jornada/local real precisava ser salvo neste caso.
4. Após instalar correções, repetir cancelamento pela navegação inferior e Voltar Android: **titular confirmou em16/11 que ambos exibiram aviso e preservaram a ficha/rascunho ao cancelar.** Fechamento de diálogo permanece previsto pelo código, sem aceite físico específico desse subcaso nesta rodada.

## Achados e correção local

Financeiro.jsx já confirma troca de funcionário e protege rascunho contra atualização da ficha, mas BottomNav só consultava o estado de alteração da folha. Adicionada a condição cadastroEmEdicao na saída pelas abas inferiores. O ciclo mobile já despacha ap1303-voltar cancelável; a ficha agora escuta esse evento enquanto há edição e cancela a saída quando o titular recusa. Se houver diálogo aberto, deixa o ciclo fechar o diálogo sem aviso de abandono. Listeners são removidos ao deixar o estado de edição/desmontar.

Inspeção de código identificou a lacuna; não afirmar reprodução física antes do retorno. Não houve alteração em servidor/dados/cálculos ou política de salvamento. Sem checkpoint automático em disco: fechar/confirmar descarte pode perder o rascunho, conforme aviso. Botão Voltar do navegador PWA e interrupção do sistema não foram homologados por essa correção.

Atalho ficha→Admin usa UID/grupo/funcionário na sessionStorage e valida esse contexto contra a lista disponível; isso mantém a seleção, mas não concede permissão. Aceite físico do funcionário destinatário permanece necessário. Data de vigência42h e locais autorizados continuam com regras existentes.

A correção deve ser compilada e validada antes de instalar; não atualizar o Android enquanto o titular estiver com o rascunho de teste aberto. #16 continua Em andamento; checkboxes físicos só devem ser marcados conforme resposta real.

Lint e build mobile USB concluídos; nove testes de base mobile aprovados, sem falhas/ignorados, incluindo contrato de cancelamento do evento Voltar. Gradle assembleDebug BUILD SUCCESSFUL; configuração FCM restaurada. Eles não substituem teste físico das novas guardas. APK preparado, não instalado durante o rascunho aberto; atualização/aceite físico separados do teste da troca de funcionário já confirmado. Retorno solicitado para descarte e encaminhamento com Bruno, escolhido por não ser a primeira pessoa da lista.

## Instalação após descarte/salvamento confirmados

Após o titular confirmar os casos2/3, instalado APK com a correção10909ae via adb install -r: Success. Atividade debug aberta e pacotes Play/debug presentes. Nenhum comando de desinstalação/limpeza; sem publicação. Solicitado teste de cancelar Compras na navegação inferior e Voltar do Android com rascunho fictício de Bruno; resultado ainda pendente neste registro.

## Aceite da rodada

Titular confirmou os dois caminhos de cancelamento preservando ficha/rascunho no APK atualizado. Supera a pendência de resultado da instalação acima. Rodada de rascunho e encaminhamento concluída neste cenário Android debug/Firebase local; servidor remoto/edição Play não modificados. Permanecem erro real de gravação, interrupção do sistema/fechamento do app, Voltar do navegador PWA, diálogo aberto e demais critérios da #16. Orientado descartar o texto fictício de teste ao terminar; não executado descarte automático pelo agente.
