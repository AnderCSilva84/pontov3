# Validação PWA e ficha Free — 20/11/2026

Continuação da preparação64. Android aguarda atualização da Play por relato do titular; sem aceite físico da9, novoAAB ou promoção pública. Registrar somente os resultados novos, preservando aceites anteriores.

## PWA observado no Chrome

- Pacote preparado servido em `http://127.0.0.1:5184/`;80arquivos responderam HTTP200 com SHA256 correspondente ao manifesto. Rotas `/conta`, `/recuperar-senha` e `/ponto` entregaram o index da SPA. Isso não prova cache offline por si só.
- Titular autenticou a conta fictícia diretamente na página e autorizou notificações no Chrome. Sessão administrativa preservada após recarga; Gestão abriu; Escritório mostrou a barreira do plano Prata, preservando acesso ao histórico. O Ponto orientou criar/vincular login do funcionário em Gestão. Nenhuma senha registrada em documentação.
- Não foram feitas marcações, criados logins ou alteradas permissões nesta rodada. O login do funcionário, GPS e revogação permanecem no roteiro físico63. Permissão de notificações concedida não comprova entrega FCM de negócio.

## Defeito concreto e correção

Recarga sem rede ficou com tela vazia. `src/main.jsx` importa `App.jsx` dinamicamente antes de montar a interface. O manifesto gerado por `vite.config.js` seguia apenas imports estáticos do arquivo inicial, omitindo App/Firebase/CSS necessários ao bootstrap.

O gerador agora inclui os imports dinâmicos dos chunks de entrada e suas dependências estáticas. Telas opcionais continuam lazy. Manifesto antigo `65e5c7ccc93fbc58cc72`; corrigido `aa9806b985aa25807abc`, incluindo App, Firebase, estilo e imagem usados na montagem. Não altera autenticação, regras, permissões ou código funcional em `src/public`.

Teste de regressão `tests/pwa-shell-build.test.cjs`: lê o build real, exige App/Firebase/CSS no precache e confere existência dos arquivos. Reproduziu omissão no pacote anterior e passou no pacote reconstruído:1aprovado,0falhas,0ignorados. Lint dos arquivos alterados aprovado. Não foi repetida a suíte geral sem necessidade.

O preview Vite padrão envia `Vary: Origin`; a requisição de módulo do navegador não correspondia à chave usada na instalação do cache, produzindo misses inclusive no JavaScript inicial já listado. O segundo ensaio usou uma origem local limpa (`localhost:5184`) e preview com CORS desativado, sem limpar sessão/dados da origem anterior. Nesse ensaio o worker estava ativo e a recarga offline renderizou a tela de entrada. Rede de teste restaurada e DevTools fechado ao fim. Não foi declarada operação autenticada/GPS offline homologada.

Na origem autenticada, DevTools mostrou o cache anterior e o novo instalados; recarga online preservou a conta. O ensaio local não substitui a conferência de atualização/cache no domínio público após o deploy. Arquivos da AAB9 continuam inalterados; esta correção afeta a geração do cache web. Não gerar AAB10 por ela.

## Play Console observada e rascunho salvo

- Painel confirmou acesso de produção concedido e faixa Produção inativa. Isso não é publicação nem aprovação do pacote9 para produção.
- Ficha anterior usava AP1303 e anunciava nota fiscal/gestão sem diferenciar Free. Nome, descrição curta e completa do roteiro64 foram salvos como rascunho; a Console confirmou “Rascunho salvo”. Texto informa até2funcionários com login próprio, módulos autorizados, Escritório/QR fora do Free e contratação paga indisponível.
- Ícone AP1303 substituído no rascunho pelo arquivo existente `public/icon-512.png`, inspecionado visualmente. Console exibiu a marca Tá no Ponto e confirmou rascunho salvo. Nenhuma imagem nova foi gerada, nenhuma ficha enviada para revisão/publicação.
- Recursos visuais antigos continuam: feature graphic e duas capturas `apk-final-login.png` / `apk-final-push-concluido.png`. Conferir/substituir por material real da candidata9 na mesma rodada de aceite; não tratar contagem2/8 como confirmação de adequação visual.
- Acesso ao app/credenciais privadas e declarações atuais continuam sem conferência integral. Não copiar senhas para o GitHub. Grupo demonstrativo em transição não comprova cotas Free.

## Restante concentrado

1. Quando9 chegar no Android: um roteiro de abertura/sessão, login do funcionário, módulos, ponto/GPS/revogação e notificação de negócio, com conferência final no backend.
2. Aproveitar as telas reais desse roteiro para finalizar capturas/feature graphic e revisar Acesso ao app/declarações; textos/ícone já estão preparados.
3. Após aceite, publicar PWA/Android na rodada própria e conferir cache/rotas no domínio público. Cobrança continua desligada; sem migração global.

Evidências locais ignoradas: `output/pwa65-http.json`, `output/pwa65-cache-build.log`, pacote/manifesto PWA regenerados. Verificação sanitizada em `65-verificacao.json`. Nenhuma issue deve ser encerrada pelo ensaio parcial.
