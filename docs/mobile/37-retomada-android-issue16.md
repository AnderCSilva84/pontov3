# Retomada curta no Android — 16/11/2026

## Ambiente

APK debug da rodada28b7cab, aparelho físico por USB, Firebase local demo-ap1303 e conta Prata fictícia. Pacote Play preservado. A verificação inicial restrita não mostrou portas/processos e levou a uma hipótese incorreta de emuladores encerrados. Conferência com acesso ao sistema encontrou os emuladores existentes; tentativa de iniciar outra instância recusou portas ocupadas. Não foram encerrados processos nem recriadas fixtures. Restabelecidos os três adb reverse; consulta confirmou catálogo e cargo anterior preservados. O botão Tentar novamente recuperou o acesso ao Escritório.

## Execução física

- Ana selecionada no Escritório, etapa Contrato, cargo salvo Cuidadora QA.
- Selecionado Babá sem salvar. Captura antes da pausa confirmou a alteração.
- Home colocou app em segundo plano; KEYCODE_SLEEP apagou a tela, espera8s, KEYCODE_WAKEUP acordou. Política do aparelho não exigiu desbloqueio (showing=false/inputRestricted=false); nenhum PIN ou mecanismo de segurança foi manipulado.
- Aplicativo debug trazido de volta com am start, sem force-stop/reinstalação/limpeza. Mesmo PID28519 antes/depois; atividade existente retomada. Captura mostrou a mesma etapa e Babá selecionado. Consulta ao banco ainda retornou Cuidadora QA: rascunho preservado, sem gravação automática.
- Ao continuar a navegação de teste, Page Down com foco no select mudou a opção para Doméstica. Alteração causada pelo teclado de automação após o retorno, não pela suspensão. A recuperação de gravação abaixo usou esse valor final fictício; não afirmar que Babá foi salvo.
- Na Revisão, retirado apenas reverse5007 temporariamente: falha real exibiu aviso junto a Salvar, sem sucesso. Banco manteve Cuidadora QA. Porta restaurada em finally.
- Nova tentativa no mesmo APK mostrou Alteração confirmada com sucesso, removeu aviso local e consulta confirmou cargo Doméstica no documento de Ana. Sessão autenticada e destino da gravação preservados. Nenhum rascunho desse percurso ficou pendente.

## Código e limites

Não foi necessária alteração de implementação. conectarCicloMobile despacha eventos de pausar/retomar e não recarrega a página nesse callback. Ficha e seleção permanecem no estado React enquanto o processo/componentes são mantidos. O teste confirma esse caminho curto; não há comprovação de persistência de rascunho após morte do processo, reinício, encerramento forçado ou suspensão prolongada. Não implementar armazenamento de dados pessoais no disco apenas para ampliar o aceite sem definir esse requisito.

Resultado fecha a pendência da nova tentativa no APK final do roteiro36 e a retomada curta preservando rascunho. Não explica retrospectivamente por que o app deixou o primeiro plano naquela rodada.

Capturas locais: output/issue16-retomada-antes.png, issue16-retomada-depois.png e issue16-retomada-erro.png. Permanecem locais por conter dados das fichas. Sem alteração de código, não foram repetidos builds ou suítes já aprovados; a validação desta rodada foi funcional no aparelho e por consulta ao banco local.

## Próximos passos

#16 continua Em andamento. Próxima rodada: PDF e notificação; depois jornada/locais e ponto físico com local autorizado, além dos demais critérios abertos. Ordem posterior #12 → #9 → #7. Sem push, deploy, instalação, AAB, publicação, ativação comercial ou cobrança nesta rodada. Alterações locais do usuário em .gitignore e script de capturas preservadas.
