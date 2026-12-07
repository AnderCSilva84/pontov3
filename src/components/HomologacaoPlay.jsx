import { useEffect, useRef, useState } from 'react';
import { abrirFluxoCompraTestePlay, abrirFluxoCompraComercialPlay } from '../services/playBilling';
import { ofertaMensalPlay } from '../utils/playBilling';
import { mensagemErroCompraPlay } from '../utils/erroCompraPlay';
import PlanoCompraBotao from './PlanoCompraBotao';

export default function HomologacaoPlay({ user, inicioDisponivel, comercial = false, homologacaoPrivada = false, aoAcessoConfirmado, aoPagamentoPendente }) {
  const fluxo = useRef(null), vivo = useRef(false);
  const [estado, setEstado] = useState({ ocupado: true, mensagem: 'Consultando a loja…' });
  useEffect(() => {
    let atual = true;
    vivo.current = true;
    const controle = (comercial ? abrirFluxoCompraComercialPlay : abrirFluxoCompraTestePlay)(user, e => { if (atual) { setEstado(e); if (comercial) aoPagamentoPendente?.(e.pagamentoPendente === true); } }, () => { if (atual) aoAcessoConfirmado?.(); });
    fluxo.current = controle;
    controle.carregar().catch(() => { if (atual) setEstado({ ocupado: false, mensagem: 'Loja indisponível. Saia e abra os planos novamente.' }); });
    return () => { atual = false; vivo.current = false; fluxo.current = null; controle.encerrar().catch(() => {}); };
  }, [user, comercial, aoAcessoConfirmado, aoPagamentoPendente]);
  async function executar(produtoId) {
    const controle = fluxo.current;
    try {
      if (produtoId) await controle?.comprar(produtoId);
      else await controle?.consultar();
    } catch (erro) {
      if (vivo.current && fluxo.current === controle) setEstado(e => ({ ...e, mensagem: mensagemErroCompraPlay(erro) }));
    }
  }
  return <section className="card"><h2>{comercial ? 'Assinatura Google Play' : 'Validação de compras de teste'}</h2>
    {homologacaoPrivada && <p role="status">Homologação privada: use somente cartão de teste. Nenhuma contratação pública está habilitada.</p>}
    <p>{comercial ? 'A contratação e o acesso são confirmados pelo servidor. Gerencie o cancelamento nas assinaturas da Google Play.' : 'Somente para o grupo de homologação autorizado. O acesso depende da confirmação pelo servidor.'}</p>
    {inicioDisponivel && estado.nativo && <><p>{comercial ? 'Confira o preço mensal e as condições na janela da Google Play antes de confirmar.' : 'Na janela da Play, confirme somente se aparecer um meio de pagamento de teste. Se aparecer cobrança real, cancele.'}</p>
      <div className={comercial ? 'planos-contratacao-grade' : undefined}>{['prata', 'ouro', 'diamante'].map(plano => {
        const id = `ta_no_ponto_${plano}`, oferta = ofertaMensalPlay(estado.loja, id);
        if (comercial) return <PlanoCompraBotao key={id} plano={plano} preco={oferta?.preco} disabled={estado.ocupado || !oferta} onClick={() => executar(id)} />;
        return <button key={id} className="btn btn-secondary" disabled={estado.ocupado || !oferta} onClick={() => executar(id)}>{comercial ? 'Assinar' : 'Testar'} {plano} {oferta?.preco || '— indisponível'}</button>;
      })}</div></>}
    <button className="btn btn-secondary" disabled={estado.ocupado && !estado.nativo} onClick={() => executar()}>{comercial ? 'Restaurar compras' : 'Consultar compras de teste'}</button>
    {estado.mensagem && <p role="status">{estado.mensagem}</p>}
  </section>;
}
