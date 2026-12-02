# #25 — Zoom acessível

02-12-2026. Web: removidos preventDefault globais de gesturestart/gesturechange/touchmove; viewport instalado mantém initial-scale e viewport-fit=cover sem maximum-scale/user-scalable=no. CSS instalado permite pan-x, pan-y e pinch-zoom. Cleanup e troca de display-mode preservados. Não foram alterados handlers de câmera/QR nem navegação.

Android em commit separado: habilitar supportZoom/builtInZoomControls, mantendo displayZoomControls=false. Sem alterar textZoom/fontScale ou plugins. Homologação Android exige dispositivo físico; não foi gerado APK/AAB.

Roteiro do titular: navegador desktop a 100% e 200%, em 1280px e 360px; percorrer conteúdo, foco Tab/Shift+Tab e ações sem sobreposição impeditiva. No PWA instalado, pinça para ampliar/reduzir e arrastar horizontal/vertical; conferir safe areas, teclado virtual e botão Voltar. No Android físico repetir pinça, abrir/fechar câmera e leitor QR, conferir gesto específico do leitor e retorno à tela. Registrar tela, plataforma/versão, escala, ação, resultado e captura. Fazer operações reais apenas em ambiente e conta de teste autorizados.

Testes de contrato não substituem esses resultados visuais e físicos. Se houver perda de gestos do leitor/câmera, interromper integração e registrar a reprodução. Nenhuma homologação física declarada.
