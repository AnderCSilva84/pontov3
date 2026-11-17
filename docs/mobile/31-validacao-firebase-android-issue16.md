# Firebase local e Android físico — 16/11/2026

## Ambiente e limites

Homologação local autorizada por USB; sem publicação. Aparelho Samsung SM-A057M conectado/autorizado. Instalado e aberto APK debug separado br.dev.acstech.ap1303.dev, versão 0.1.0-dev/código1. Pacote br.dev.acstech.ap1303 da Play preservado. Não reutilizar essa versão debug para publicação ou considerar Billing homologado por ela.

Auth9098, Firestore8877 e Functions5007 em 127.0.0.1, projeto demo-ap1303, acessíveis no aparelho por adb reverse. Todos os dados criados nesta rodada são fictícios. Fixtures locais Free e Prata, com duas pessoas de escalas diferentes; Prata é direito simulado no emulador, sem compra ou concessão remota. Nenhum GPS/local foi preparado e nenhuma marcação física foi certificada.

Configuração FCM do projeto dedicado afastada temporariamente durante a compilação demo para cumprir a guarda de identidade, depois restaurada no caminho original. Não foram relaxadas guardas de projeto, exportadas chaves ou alterado Firebase remoto. Emuladores precisam continuar ativos e USB conectado durante os testes; dados locais desta sessão não têm exportação persistente.

## Evidências

- 31 testes integrados aprovados, zero falhas/ignorados: ponto Free/seleção/autoria/concorrência/titularidade, revisão transacional e Escritório/perfis/planos/expiração/histórico. Auth e Firestore reais dos emuladores; handlers do servidor invocados diretamente nesses testes, sem afirmar transporte HTTP por eles.
- 10 testes de cadastro HTTP e ambiente mobile aprovados, zero falhas/ignorados. Inclui cadastro pela rede Auth→callable criarGrupo e retomada da resposta perdida sem duplicar conta/grupo.
- Teste específico adicional da sobreposição USB e demais testes mobile-base: 9 aprovados, sem falhas. Não somar estes nove como cenários novos independentes dos dez anteriores: oito já se sobrepõem.
- Build mobile USB concluído; stamp conferido com destino emuladores, projectId demo-ap1303, host127.0.0.1 e emuladores true. Gradle assembleDebug BUILD SUCCESSFUL. Instalação retornou Success; código/nome do pacote debug conferidos no aparelho.
- Titular confirmou login na conta fictícia Prata e abertura normal.
- Titular confirmou no Android a troca Ana (segunda07:00–16:00) → Bruno (10:00–19:00), sem repetição dos horários. Captura local do aplicativo mostrou a escala de Ana e navegação renderizadas; evidência não substitui confirmação de todos os fluxos.

Logs locais ignorados: output/issue16-integracao-firebase.log, issue16-cadastro-http-mobile-final.log, issue16-mobile-usb-build-final.log e issue16-usb-regressao.log. Captura local: issue16-android-tela-atual.png. Não publicar credenciais locais ou capturas em links públicos.

## Correções encontradas

scripts/mobile.mjs: apagar a variável VITE_TEST_FIREBASE_EMULADORES deixava o processo filho Vite recuperá-la de .env.mobile.local. No caminho --usb, agora existe uma sobreposição vazia explícita no ambiente do processo. O Vite a respeita e não mistura configuração dedicada com destino demo. Teste usa arquivo temporário de ambiente para reproduzir a reintrodução e verificar o destino final; restaura o ambiente e remove apenas seus arquivos temporários.

cadastro-callable-emulador.test.js: início frio excedeu o limite30s e uma asserção ampla aceitou o timeout como falha de resposta simulada. Ajustado limite do teste para90s e exigida mensagem/código exatos da falha deliberada após commit. O timeout do aplicativo não foi alterado. Primeira tentativa falhou; repetição final confirmou o comportamento pretendido. Runtime Functions local usou Node20 do host com aviso sobre produção Node24; equivalência de runtime de produção não certificada.

## Checklist físico

- [x] Abrir recibo fictício no modal Android e acionar seletor de leitor; renderizar fixture do gerador real pelo PdfRenderer instrumentado. Aceite parcial, sem certificar leitor externo/PWA/notificação; roteiro38.
- [x] Retomada curta após Home/tela apagada com mesmo processo: etapa/rascunho preservados; erro real e nova tentativa no APK final aprovados. Roteiro37 limita o aceite; morte do processo e suspensão prolongada não homologadas.
- [x] Instalar debug separado com backend local, preservar app Play.
- [x] Login e abertura confirmados pelo titular.
- [x] Escalas distintas por funcionário confirmadas no aparelho.
- [x] Salvar ficha pelo assistente e conferir persistência após reabrir — titular confirmou sucesso e permanência do cargo em16/11.
- [x] Cancelar troca de funcionário com edição não salva e conferir aviso/rascunho preservado — titular confirmou em16/11.
- [x] Conferir descarte explícito e encaminhamento após salvar Bruno, mantendo Bruno selecionado na Gestão — titular confirmou ambos em16/11.
- [x] Conferir novas guardas de navegação inferior/Voltar Android — titular confirmou aviso e preservação da ficha/rascunho ao cancelar ambos em16/11.
- [x] Conferir erro real de gravação por indisponibilidade das Functions locais: rascunho preservado, sem sucesso indevido, banco inalterado; conexão restaurada e nova tentativa aprovada. Aviso próximo a Salvar reinspecionado no APK final; limites no roteiro36.
- [ ] Homologar ponto Free com local autorizado, entrada/intervalo/saída e limites.
- [ ] Homologar PDF, demais telas e fluxo da edição de loja/produção.

#16 permanece Em andamento. Sem deploy, AAB, ativação comercial ou cobrança. A instalação local não é publicação. Próximas confirmações físicas devem atualizar este roteiro e o Projects sem marcar o conjunto integral antes dos resultados.

Retorno recebido durante a auditoria do Projects: titular confirmou salvamento do cargo Auxiliar QA Android em Ana fictícia, confirmação de sucesso e persistência ao reabrir. Evidência por relato no Android debug com Firebase local; não estender esse aceite aos cenários ainda abertos.
