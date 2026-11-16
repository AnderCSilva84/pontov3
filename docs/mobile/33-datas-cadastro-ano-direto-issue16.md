# Escolha do ano no cadastro — 16/11/2026

Relato do titular no Android: calendário nativo da ficha não permite escolher o ano de forma utilizável ao cadastrar funcionária. Não foi diagnosticado defeito universal no calendário do sistema; esta correção remove a dependência desse calendário nos campos Nascimento e Admissão da ficha.

## Alteração

DataCadastro.jsx apresenta dia e mês em seletores e ano digitável com teclado numérico, quatro dígitos. O ano pode ser informado diretamente, sem navegar mês a mês. Fieldset/legend e rótulos por campo identificam as duas datas para leitores de tela; estados desabilitados são preservados.

Data opcional permanece vazia. Ao iniciar uma data, os três campos passam a ser necessários para avançar. Validação real de dia/mês/ano rejeita datas impossíveis e ano zero, inclusive 29/02 em anos não bissextos. Rascunho parcial continua no estado da ficha, sem inventar data válida. A revisão mostra DD/MM/AAAA e o backend conserva strings ISO AAAA-MM-DD. Não foram alterados schema, cálculos, permissões, Functions/Rules ou datas de vigência das jornadas.

## Validação

Lint e build mobile USB concluídos. Seis testes direcionados aprovados, zero falhas/ignorados: dois novos de datas e quatro de contexto/escala/programação. A primeira execução restrita de Node falhou antes de rodar os testes por EPERM; repetição fora da restrição executou e aprovou os seis casos. Não contabilizar a tentativa restrita como teste aprovado.

APK debug preparado separadamente para demo-ap1303. Atualização do aparelho depende de o titular confirmar ausência de dados não salvos, pois instalar pode encerrar o processo e perder o rascunho. Preservar app Play e dados persistidos. Sem publicação, AAB, deploy ou cobrança. Aceite físico da nova escolha de ano permanece pendente até retorno do titular.

## Atualização autorizada e instalada

Titular confirmou: Tudo salvo; pode atualizar o teste. Instalação com adb install -r retornou Success no aparelho já autorizado; nenhum comando de desinstalar ou limpar dados. Stamp aponta demo-ap1303/emuladores/127.0.0.1. Portas8877/9098/5007 reencaminhadas por USB e atividade do pacote debug aberta. Conferência lista os dois pacotes br.dev.acstech.ap1303 e br.dev.acstech.ap1303.dev. Isso confirma atualização local e preservação da instalação Play, não certifica sozinho sessão/datas persistidas.

Solicitado ao titular testar nascimento e admissão com ano digitado, salvar e reabrir. Aceite funcional dessas datas segue pendente. A atualização é instalação local de desenvolvimento, sem distribuição na Play, deploy ou cobrança.

## Aceite físico confirmado

Em16/11, o titular respondeu: Sim, funcionou e manteve as datas. Escolha direta do ano, salvamento e persistência ao reabrir de Nascimento/Admissão aprovados por relato no Android debug com Firebase local. Checkbox correspondente da #16 concluído. As pendências anteriores deste roteiro ficam superadas por esta confirmação; demais fluxos e edição publicada permanecem fora deste aceite. Nenhuma publicação ou alteração remota executada nesta confirmação.
