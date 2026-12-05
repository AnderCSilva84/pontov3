import {dataExibicao} from '../utils/datasExibicao.js';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { PageHeader, Icon, LoadingState } from '../components/ui';
import { consultarAssinatura } from '../services/assinaturas';
import PlanosCatalogo from '../components/PlanosCatalogo';
import { playBillingDisponivel } from '../services/playBillingPlataforma';
import '../styles/planos.css';
import '../styles/planos-corporate.css';
const HomologacaoPlay = lazy(() => import('../components/HomologacaoPlay'));

export default function Planos({ user, onNavigate }) {
  const [consulta, setConsulta] = useState({ estado: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  const atualizarAposCompra = useCallback(() => setTentativa(v => v + 1), []);
  const [loja, setLoja] = useState(null);
  const android = playBillingDisponivel();
  useEffect(() => {
    if (!android || !user?.grupoId) return;
    let atual = true;
    let sessao;
    // Libera a ponte antes de montar o fluxo QA; duas sessões simultâneas se invalidam.
    import('../services/playBilling').then(async ({ abrirSessaoPlayBilling }) => {
      if (!atual) return;
      sessao = abrirSessaoPlayBilling();
      const produtos = await sessao.consultarProdutos();
      await sessao.encerrar();
      if (atual) setLoja({ estado: 'pronto', ...produtos });
    }).catch(async () => { await sessao?.encerrar().catch(() => {}); if (atual) setLoja({ estado: 'indisponivel' }); });
    return () => { atual = false; sessao?.encerrar().catch(() => {}); };
  }, [android, user?.uid, user?.grupoId]);
  useEffect(() => {
    let atual = true;
    if (user) consultarAssinatura().then(dados => {
      if (atual) setConsulta({ estado: 'pronto', dados });
    }).catch(() => { if (atual) setConsulta({ estado: 'erro' }); });
    return () => { atual = false; };
  }, [user?.uid, user?.grupoId, tentativa, user]);
  const dados = consulta.dados;
  return <div className="page-bg planos-corporate"><main className="page-shell planos-shell">
    <PageHeader title="Planos" back={() => onNavigate('/conta')} />
    <section className="planos-introducao planos-status"><div className="planos-visao"><Icon name="chart"/><div><span className="planos-eyebrow">Planos para seu grupo</span><h2>Compare e escolha com clareza</h2><p>Benefícios, capacidade e limites de cada plano em um só lugar.</p></div></div><p className="planos-aviso" role="status">{!android ? 'Contratação indisponível no navegador. Os benefícios do seu plano são consultados no servidor.' : dados?.contratacaoDisponivel ? 'Contratação pela Google Play, conforme preço e condições da loja.' : 'Contratação em breve · nenhuma cobrança ativa nesta tela.'}</p>{consulta.estado==="carregando"&&<LoadingState>Consultando plano…</LoadingState>}{consulta.estado==="erro"&&<button className="btn btn-secondary" onClick={()=>{setConsulta({estado:"carregando"});setTentativa(v=>v+1);}}>Tentar novamente</button>}{dados?.modo==="ativo"&&<p>Seu plano: <strong>{dados.assinatura.direitos.nome}</strong>{dados.assinatura.validoAte&&<> · até {dataExibicao(dados.assinatura.validoAte)}</>}</p>}</section>
    <PlanosCatalogo android={android} loja={loja} planoAtual={dados?.modo === 'ativo' ? dados.assinatura?.plano : null} />
    <Suspense fallback={<LoadingState>Consultando loja…</LoadingState>}>
      {android && loja && dados?.homologacaoPlayDisponivel && <HomologacaoPlay key={`${user.uid}:${user.grupoId}`} user={user} inicioDisponivel={dados.inicioCompraPlayDisponivel} aoAcessoConfirmado={atualizarAposCompra} />}
      {android && loja && dados?.restauracaoPlayDisponivel && <HomologacaoPlay comercial homologacaoPrivada={dados.homologacaoComercialPrivada === true} key={`comercial:${user.uid}:${user.grupoId}`} user={user} inicioDisponivel={dados.contratacaoDisponivel} aoAcessoConfirmado={atualizarAposCompra} />}
    </Suspense>
    {(dados?.homologacaoPlayDisponivel || dados?.restauracaoPlayDisponivel) && <button className="btn btn-secondary" onClick={() => { setConsulta({estado:'carregando'});setTentativa(v=>v+1); }}>Atualizar consulta do plano</button>}
    <details className="card planos-condicoes"><summary>Renovação e cancelamento</summary><p>Renovação mensal automática após contratar. Ao cancelar, o acesso continua até o fim do período pago. Seu histórico é preservado.</p><p>No Free, até dois funcionários podem entrar com login próprio e usar os módulos autorizados pelo administrador.</p></details>
  </main></div>;
}
