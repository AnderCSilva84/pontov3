import {dataExibicao} from '../utils/datasExibicao.js';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PageHeader, Icon, LoadingState, Button, Feedback } from '../components/ui';
import { consultarAssinatura } from '../services/assinaturas';
import PlanosCatalogo from '../components/PlanosCatalogo';
import { playBillingDisponivel } from '../services/playBillingPlataforma';
import { consultarCheckoutWeb, iniciarCheckoutWeb, contratacaoWebPermitida } from '../services/checkoutWeb';
import { criarTentativaCheckout, mensagemCheckout, validarUrlCheckout } from '../utils/checkoutWeb';
import { mensagemPlanosAndroid } from '../utils/statusPlanosAndroid';
import '../styles/planos.css';
import '../styles/planos-corporate.css';
import '../styles/checkout-planos.css';
const HomologacaoPlay = lazy(() => import('../components/HomologacaoPlay'));
const apiPadrao = { consultarAssinatura, consultarCheckoutWeb, iniciarCheckoutWeb };

export default function Planos({ user, onNavigate, api = apiPadrao }) {
  const [consulta, setConsulta] = useState({ estado: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  const atualizarAposCompra = useCallback(() => setTentativa(v => v + 1), []);
  const [loja, setLoja] = useState(null);
  const android = playBillingDisponivel();
  const web = !android && contratacaoWebPermitida();
  const [pagamento, setPagamento] = useState(null);
  const contexto = JSON.stringify([user?.uid, user?.grupoId]);
  const pagamentoPendente = pagamento?.contexto === contexto && pagamento.pendente;
  const atualizarPagamento = useCallback(pendente => setPagamento({ contexto: JSON.stringify([user?.uid, user?.grupoId]), pendente }), [user?.uid, user?.grupoId]);
  const [selecionado, setSelecionado] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [erroCheckout, setErroCheckout] = useState('');
  const trava = useRef(false), dialogo = useRef(null);
  const retorno = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('checkout') === 'retorno';
  const tentativaCheckout = useMemo(() => criarTentativaCheckout({
    armazenamento: { getItem: chave => window.sessionStorage.getItem(chave), setItem: (chave, valor) => window.sessionStorage.setItem(chave, valor), removeItem: chave => window.sessionStorage.removeItem(chave) },
    chave: `checkout-web:${user?.uid}:${user?.grupoId}`,
  }), [user?.uid, user?.grupoId]);
  useEffect(() => {
    if (selecionado) dialogo.current?.showModal();
    else if (dialogo.current?.open) dialogo.current.close();
  }, [selecionado]);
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
    if (user) api.consultarAssinatura().then(async dados => {
      const webCheckout = web ? await api.consultarCheckoutWeb().catch(() => ({ estado: 'falha', elegivel: false })) : null;
      if (atual) setConsulta({ estado: 'pronto', dados: { ...dados, webCheckout } });
    }).catch(() => { if (atual) setConsulta({ estado: 'erro' }); });
    return () => { atual = false; };
  }, [user?.uid, user?.grupoId, tentativa, user, api, web]);
  const dados = consulta.dados;
  const informacaoWeb = dados?.webCheckout || (consulta.estado === 'erro' ? { estado: 'falha' } : undefined);
  useEffect(() => {
    if (informacaoWeb?.tentativaEncerrada && informacaoWeb.elegivel) tentativaCheckout.encerrar();
  }, [informacaoWeb?.tentativaEncerrada, informacaoWeb?.elegivel, tentativaCheckout]);
  useEffect(() => {
    if (!web || (!retorno && !['pendente', 'processando'].includes(informacaoWeb?.estado))) return;
    let consultas = 0;
    const intervalo = setInterval(() => { if (++consultas <= 12) setTentativa(v => v + 1); else clearInterval(intervalo); }, 5000);
    return () => clearInterval(intervalo);
  }, [web, retorno, informacaoWeb?.estado]);
  async function confirmarCheckout() {
    if (trava.current || !web || !informacaoWeb?.elegivel || !selecionado) return;
    trava.current = true; setOcupado(true); setErroCheckout('');
    try {
      const resposta = await api.iniciarCheckoutWeb(tentativaCheckout(selecionado));
      setSelecionado(null);
      setConsulta(anterior => ({ ...anterior, dados: { ...anterior.dados, webCheckout: { ...informacaoWeb, estado: 'processando', elegivel: false } } }));
      if (resposta.checkoutUrl) {
        const url = validarUrlCheckout(resposta, window.location.origin, { nativo: !contratacaoWebPermitida(), previaLocal: import.meta.env.DEV && import.meta.env.MODE === 'comercial-preview' });
        window.location.assign(url);
      }
    } catch {
      setSelecionado(null); setErroCheckout('Não foi possível concluir a comunicação. Atualize a consulta da contratação; uma resposta desconhecida não significa cancelamento.');
      setConsulta(anterior => ({ ...anterior, dados: { ...anterior.dados, webCheckout: { ...informacaoWeb, estado: 'falha', elegivel: false } } }));
    } finally { trava.current = false; setOcupado(false); }
  }
  const confirmar = informacaoWeb?.catalogo?.planos?.[selecionado];
  const valor = preco => (preco / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  return <div className="page-bg planos-corporate"><main className="page-shell planos-shell">
    <PageHeader title="Planos" back={() => onNavigate('/conta')} />
    <section className="planos-introducao planos-status"><div className="planos-visao"><Icon name="chart"/><div><span className="planos-eyebrow">Planos para seu grupo</span><h2>Compare e escolha com clareza</h2><p>Benefícios, capacidade e limites de cada plano em um só lugar.</p></div></div><p className="planos-aviso" role="status">{web ? mensagemCheckout(informacaoWeb, retorno) : android ? mensagemPlanosAndroid({ consulta, loja, pagamentoPendente }) : dados?.contratacaoDisponivel ? 'Contratação pela Google Play, conforme preço e condições da loja.' : 'Contratação em breve · nenhuma cobrança ativa nesta tela.'}</p>{consulta.estado==="carregando"&&<LoadingState>Consultando plano…</LoadingState>}{consulta.estado==="erro"&&<button className="btn btn-secondary" onClick={()=>{setConsulta({estado:"carregando"});setTentativa(v=>v+1);}}>Tentar novamente</button>}{dados?.modo==="ativo"&&<p>Seu plano: <strong>{dados.assinatura.direitos.nome}</strong>{dados.assinatura.validoAte&&<> · até {dataExibicao(dados.assinatura.validoAte)}</>}</p>}{informacaoWeb?.proximoPlano && <p>Próximo plano: <strong>{informacaoWeb.catalogo.planos[informacaoWeb.proximoPlano]?.nome}</strong>{informacaoWeb.trocaEm && <> · a partir de {dataExibicao(informacaoWeb.trocaEm)}</>}</p>}</section>
    {erroCheckout && <Feedback tone="danger">{erroCheckout}</Feedback>}
    {ocupado && <LoadingState>Preparando checkout seguro…</LoadingState>}
    <PlanosCatalogo android={android} loja={loja} planoAtual={dados?.modo === 'ativo' ? dados.assinatura?.plano : null} planos={dados?.catalogo?.planos}
      acaoWeb={web && informacaoWeb?.habilitado ? (id, plano) => <Button disabled={ocupado || !informacaoWeb.elegivel} onClick={() => setSelecionado(id)}>Assinar {plano.nome}</Button> : null} />
    {web && <dialog ref={dialogo} className="compras-dialog planos-confirmacao" aria-labelledby="checkout-confirmacao-titulo" onCancel={evento => { if (trava.current) evento.preventDefault(); else setSelecionado(null); }}>
      <h2 id="checkout-confirmacao-titulo">Confirmar plano {confirmar?.nome}</h2>
      <p><strong>{confirmar ? valor(confirmar.precoCentavos) : ''} por mês · por grupo</strong></p>
      <p>Assinatura mensal com renovação automática. Você concluirá o pagamento no checkout hospedado do Mercado Pago.</p>
      <p>Ao cancelar, o acesso continua até o fim do período pago. Os dados do grupo são preservados.</p>
      <div className="planos-checkout-acoes"><Button variant="outline" disabled={ocupado} onClick={() => setSelecionado(null)}>Voltar</Button><Button loading={ocupado} disabled={!confirmar || !informacaoWeb?.elegivel} onClick={confirmarCheckout}>Confirmar assinatura mensal</Button></div>
    </dialog>}
    <Suspense fallback={<LoadingState>Consultando loja…</LoadingState>}>
      {android && loja && dados?.homologacaoPlayDisponivel && <HomologacaoPlay key={`${user.uid}:${user.grupoId}`} user={user} inicioDisponivel={dados.inicioCompraPlayDisponivel} aoAcessoConfirmado={atualizarAposCompra} />}
      {android && loja && dados?.restauracaoPlayDisponivel && <HomologacaoPlay comercial aoPagamentoPendente={atualizarPagamento} homologacaoPrivada={dados.homologacaoComercialPrivada === true} key={`comercial:${user.uid}:${user.grupoId}`} user={user} inicioDisponivel={dados.contratacaoDisponivel} aoAcessoConfirmado={atualizarAposCompra} />}
    </Suspense>
    {(web || dados?.homologacaoPlayDisponivel || dados?.restauracaoPlayDisponivel) && <button className="btn btn-secondary" disabled={ocupado} onClick={() => { setErroCheckout('');setConsulta({estado:'carregando'});setTentativa(v=>v+1); }}>Atualizar consulta do plano</button>}
    <details className="card planos-condicoes"><summary>Renovação e cancelamento</summary><p>Renovação mensal automática após contratar. Ao cancelar, o acesso continua até o fim do período pago. Seu histórico é preservado.</p><p>No Free, até dois funcionários podem entrar com login próprio e usar os módulos autorizados pelo administrador.</p></details>
  </main></div>;
}
