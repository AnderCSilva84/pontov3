# V5 web e chaves de sessão — 17/11/2026

## Resultado local

- [x] Chrome real no Windows, página127.0.0.1:5173 e conta fictícia Prata já conectada; atualização carregou a versão atual e preservou a sessão.
- [x] Desktop maximizado: quatro cards Free/Prata/Ouro/Diamante completos, ícones, preços14,90/29,90/49,90, limites2/5/15/50, recursos e cotas legíveis. Não usar a captura1280 limitada do Android como evidência desse aceite.
- [x] Renovação e cancelamento: expansão por clique e fechamento por Espaço; navegação Shift+Tab exibiu contorno azul no controle. Retorno pelo navegador/Minha conta/Ponto manteve a sessão.
- [x] Compras desktop: navegação, seletor, botões de atualização alinhados, montar lista e importação com ícone, sem executar operações comerciais.
- [x] Escritório desktop: identificação, seleção de Ana fictícia, abas, competência, resumo de adiantamentos e ficha de cadastro apresentados sem corte observado.
- [x] Chrome com barra responsiva em360px: ficha com etapas reorganizadas/campos, Planos em sequência vertical com todos os quatro cards, histórico com o recibo fictícioR$120 e estados vazios, Compras e navegação inferior inspecionados.
- [x] Corrigir aviso real de chaves React duplicadas; página recarregada e sessão restaurada sem repetição do erro observado. Lint do arquivo e build web final em modo compras-test aprovados.

V5 local concluído somando os cenários Android do roteiro45 e Chrome desta rodada. Não equivale a aprovação universal de acessibilidade, PWA instalada, funcionamento offline ou candidata final de produção. Esses limites não serão apagados por marcar o aceite local.

## Correção didática

O console mostrou duas mensagens Encountered two children with the same key: uma no estado visitante e outra com UID/grupo da fixture. Em `src/App.jsx`, FeedbackAcao e AvisosNovosProvider eram irmãos e recebiam exatamente a mesma chave.

Uma key identifica um filho entre seus irmãos. Os dois continuam dependentes da mesma sessão, mas precisam de identidades distintas. Foram usados prefixos `feedback:` e `avisos:` junto da chave existente uid:grupo. A mudança de conta/grupo continua recriando os estados; não foi removido esse isolamento para silenciar o aviso.

Na revisão do mesmo retorno havia também NotificacoesPush e RotaCarregamento com a mesma chave quando o push web de produção estivesse presente. Aplicado o mesmo padrão `push-web:`/`rota:`. Esse ramo foi revisado por código, sem ativar push de produção; não declarar execução desse ramo no teste emuladores.

Após recarregar com a correção, o console indicou Nenhum erro durante a sessão e a navegação inspecionadas. Ainda havia avisos/itens de diagnóstico do ambiente; não afirmar console globalmente vazio. Não foram escritos testes que apenas repetissem a expressão das keys: a regressão direta no React real, lint e compilação verificaram a alteração pequena.

## Ambiente e cuidados de execução

Vite local em modo compras-test, destino emuladores/demo-ap1303, Auth9098/Firestore8877/Functions5007. É diferente do ambiente Android híbrido do roteiro45. Nenhum dado remoto, permissão, plano ou cobrança alterado. Não houve salvamento de ficha, envio de foto, pagamento ou importação fiscal nesta rodada web.

A primeira captura tinha título/apresentação antigos; atualização comum trouxe Tá no Ponto. Confirmados package app-ponto-3 e configuração emulada por HTTP local. Não foi necessário apagar dados do navegador ou desregistrar Service Worker. As rotas lazy exibiram carregamento antes do conteúdo; aguardada a tela real, sem aprovar o fallback como tela final.

Ferramentas responsivas configuradas por interface nativa do Chrome, sem executar scripts no console. A inspeção de cadastro não digitou ou salvou dados. Capturas foram observadas pela ferramenta, sem exportar ou anexar imagens no GitHub. Quando outra janela ficou à frente, Chrome foi reativado antes de continuar; nenhuma ação foi realizada na interface Codex/VS Code.

Ao encerrar: emulação desativada, DevTools fechado, Chrome em janela normal, Compras local aberta e conta fictícia Prata conectada. A alteração compartilhada de keys ainda não foi instalada em novo APK; deve integrar a candidata e sua regressão V10.

## Entrega e continuidade

Logs locais: output/qa46-lint-final.log e output/qa46-build-final.log. Build final concluído em17,05s. Matriz39 e retomada atualizadas. #16 permanece Em andamento por V3 integração de negócio, V6 ponto físico e V10 entrega; #13 Em validação até entrega/aceite final. Próxima prioridade: #12, seguindo #12→#9→#7, sem retirar os critérios finais das issues responsáveis.

Sem deploy, push Git, AAB, nova instalação Android, publicação Play/PWA ou cobrança nesta rodada.
