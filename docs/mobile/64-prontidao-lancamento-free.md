# Prontidão do lançamento Free — 20/11/2026

Escopo vigente da #7: lançar Free com o visual da candidata9, login próprio de até dois funcionários e módulos autorizados pelo administrador. Escritório contábil e importação fiscal por QR bloqueados. Pagos, Mercado Pago e DS2.0 posteriores. Esta rodada prepara a entrega; não publica PWA nem promove Android para produção.

## Conferido agora

- As páginas públicas `/privacidade/`, `/suporte/` e `/excluir-conta/` responderam HTTP200, títulos corretos e conteúdo idêntico às fontes locais, normalizando quebras de linha. Não são fallback da SPA. Contato aprovado: Anderson Costa e Silva, andersoncsilva84@hotmail.com.
- Política e suporte descrevem contas por grupo, permissões, GPS durante a ação, limites das notificações e preservação/análise manual na exclusão. Não prometem apagamento integral automático. As diferenças PWA/Android estão explícitas; a política descreve dados de recursos existentes sem prometer que todos estão incluídos no Free. Nenhuma mudança de política ou contato foi feita.
- O grupo demonstrativo remoto existe, está ativo e identificado como demonstração. Duas contas ativas têm claims restritas e vínculos corretos. Está em transição, não é a fixture Free usada para homologação. Não alterar esse grupo para simular o plano Free nem apresentar sua simulação como marcação trabalhista real.
- O código de demonstração exige claim, vínculo e grupo autorizados; simula o ciclo sem GPS, registros trabalhistas ou push. Isso permite instruções de revisão sem expor localização de cliente. A validade das senhas e o preenchimento atual de Acesso ao app na Console não foram testados nesta rodada.
- Fonte funcional do PWA preservada em relação a1624c01/AAB9: nenhum diff em `src` ou `public`. Preparador local valida projeto final, recusa emuladores, confere arquivos obrigatórios e grava hashes. Não usa o build Android como PWA: a edição web completa é mantida.

Fontes: leitura HTTP/Firestore/Auth somente de páginas públicas e grupo demonstrativo; `output/auditoria64.json`. Nenhuma senha ou credencial exportada. A aprovação anterior de privacidade permanece registrada em `aprovacao-privacidade-2026-11-11.md`; essa revisão técnica não substitui decisão jurídica ou declaração do titular.

## Pacote PWA preparado

Executar na raiz: `node scripts/pwa-free-preparar.mjs`. Artefato em `output/pwa-free-9`; hashes e origem em `output/pwa-free-9-manifesto.json`. Diretório separado de `dist`, evitando confundir candidata com versão pública. O script não faz deploy, inicializa Firebase ou altera configurações Android.

Destino conhecido de publicação: site Netlify `ponto1303`, ID `cf66ee21-9935-4013-8043-1471c62694e7`, domínio `https://ponto.acstech.dev.br`. Reconfirmar vínculo do site e comportamento de publicação automática antes da entrega. `netlify.toml` preserva arquivos públicos reais e fallback da SPA; o Service Worker existente chama-se `firebase-messaging-sw.js`.

Na publicação própria: usar esse diretório exato e registrar deployID/hash. Conferir index/assets, shell/SW, páginas públicas e rotas `/conta` e `/recuperar-senha`; testar atualização do cache com uma sessão fictícia preservada. Uma preview também usa o backend final e não é sandbox de dados: usar somente conta fictícia autorizada. Não publicar automaticamente por causa da existência do pacote.

## Checklist único restante para a #7

- [ ] AAB9 instalada: abertura/sessão preservadas; roteiro63 agrupado de vínculo/login, módulos, ponto próprio, GPS/raio e revogação, com conferência de autoria/cota no backend. Aceites antigos não serão repetidos sem delta.
- [ ] Uma entrega de notificação de negócio do fluxo autorizado, retorno ao app e respeito às permissões, integrada ao mesmo ensaio. Não repetir testes de PDF/cadastro já aprovados se não houver regressão.
- [ ] PWA candidata: validar acesso/atualização de cache e rotas essenciais no navegador, registrar resultado; só então publicação pública na rodada autorizada.
- [ ] Play: conferir descrição/capturas/declarações e credenciais privadas de revisão contra o escopo Free. Usar a ficha vigente abaixo; confirmar login das contas de revisão sem USB. Metadados atuais da Console não foram alterados nem declarados aprovados por esta auditoria.
- [ ] Consolidar os resultados, decidir tratamento dos grupos existentes sem migração silenciosa e obter aceite final para a promoção pública Android/PWA. Manter cobrança desligada.

Não são bloqueios Free: depósito bancário Play, compra fictícia/ciclo pago, Mercado Pago, ponto pago e novo Design System. Não gerar AAB10 sem defeito que exija mudança no aplicativo. Uma falha concreta entra no mesmo lote de correção; sugestão visual nova vai ao backlog.

## Ficha vigente proposta para o lançamento Free

Nome: **Tá no Ponto**. Descrição curta: **Ponto, tarefas e compras para organizar a rotina do seu grupo.**

Descrição completa:

> Organize a rotina do seu grupo com o Tá no Ponto.
>
> No plano Free, o administrador pode cadastrar até dois funcionários. Cada funcionário entra com seu próprio login e senha, registra o próprio ponto e acessa os módulos que o administrador autorizar.
>
> Organize tarefas e listas de compras conforme as permissões e os limites do plano. O administrador controla os acessos do grupo. Escritório contábil e importação de nota fiscal por QR Code não estão incluídos no Free. Planos pagos ainda não estão disponíveis para contratação nesta etapa.
>
> O registro de ponto usa a localização no momento da ação para conferir o local autorizado. Uma captura offline fica pendente de sincronização e, quando aplicável, revisão; não equivale a uma marcação já confirmada.
>
> Notificações dependem de conexão, permissões e configurações do aparelho. Confira pendências antes de desinstalar, limpar dados ou trocar de celular.
>
> Consulte Privacidade, Suporte e Exclusão de conta nos links do aplicativo. A retirada do login e a análise dos dados associados são etapas distintas, acompanhadas pelo mesmo protocolo.

Instruções privadas de revisão: fornecer as contas demo já existentes pelo canal privado Acesso ao app. Explicar separadamente a simulação identificada sem GPS e o ponto operacional com local autorizado; não enviar senhas ao GitHub. O grupo demo em transição não comprova cotas Free. Capturas finais devem mostrar funções reais do lançamento, dados fictícios e nenhum recurso pago como incluído no Free. Este texto é uma proposta pronta para conferência, não uma alteração já salva na Play.
