# Escolha do ano no cadastro — 16/11/2026

Relato do titular no Android: calendário nativo da ficha não permite escolher o ano de forma utilizável ao cadastrar funcionária. Não foi diagnosticado defeito universal no calendário do sistema; esta correção remove a dependência desse calendário nos campos Nascimento e Admissão da ficha.

## Alteração

DataCadastro.jsx apresenta dia e mês em seletores e ano digitável com teclado numérico, quatro dígitos. O ano pode ser informado diretamente, sem navegar mês a mês. Fieldset/legend e rótulos por campo identificam as duas datas para leitores de tela; estados desabilitados são preservados.

Data opcional permanece vazia. Ao iniciar uma data, os três campos passam a ser necessários para avançar. Validação real de dia/mês/ano rejeita datas impossíveis e ano zero, inclusive 29/02 em anos não bissextos. Rascunho parcial continua no estado da ficha, sem inventar data válida. A revisão mostra DD/MM/AAAA e o backend conserva strings ISO AAAA-MM-DD. Não foram alterados schema, cálculos, permissões, Functions/Rules ou datas de vigência das jornadas.

## Validação

Lint e build mobile USB concluídos. Seis testes direcionados aprovados, zero falhas/ignorados: dois novos de datas e quatro de contexto/escala/programação. A primeira execução restrita de Node falhou antes de rodar os testes por EPERM; repetição fora da restrição executou e aprovou os seis casos. Não contabilizar a tentativa restrita como teste aprovado.

APK debug preparado separadamente para demo-ap1303. Atualização do aparelho depende de o titular confirmar ausência de dados não salvos, pois instalar pode encerrar o processo e perder o rascunho. Preservar app Play e dados persistidos. Sem publicação, AAB, deploy ou cobrança. Aceite físico da nova escolha de ano permanece pendente até retorno do titular.
