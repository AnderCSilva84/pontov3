import { useEffect, useRef, useState } from 'react';
import { abrirFluxoCompraTestePlay } from '../services/playBilling';
import { ofertaMensalPlay } from '../utils/playBilling';

export default function HomologacaoPlay({ user, inicioDisponivel }) {
  const fluxo = useRef(null), vivo = useRef(false);
  const [estado, setEstado] = useState({ ocupado: true, mensagem: 'Consultando a loja…' });
  useEffect(() => {
    let atual = true;
    vivo.current = true;
    const controle = abrirFluxoCompraTestePlay(user, e => { if (atual) setEstado(e); });
    fluxo.current = controle;
    controle.carregar().catch(() => { if (atual) setEstado({ ocupado: false, mensagem: 'Loja indisponível. Saia e abra os planos novamente.' }); });
    return () => { atual = false; vivo.current = false; fluxo.current = null; controle.encerrar().catch(() => {}); };
  }, [user]);
  async function executar(produtoId) {
    const controle = fluxo.current;
    try {
      if (produtoId) await controle?.comprar(produtoId);
      else await controle?.consultar();
    } catch {
      if (vivo.current && fluxo.current === controle) setEstado(e => ({ ...e, mensagem: 'Operação não concluída. Consulte as compras com a mesma conta antes de tentar novamente.' }));
    }
  }
  return <section className="card"><h2>Validação de compras de teste</h2>
    <p>Somente para o grupo de homologação autorizado. O acesso depende da confirmação pelo servidor.</p>
    {inicioDisponivel && estado.nativo && <><p>Na janela da Play, confirme somente se aparecer um meio de pagamento de teste. Se aparecer cobrança real, cancele.</p>
      {['prata', 'ouro', 'diamante'].map(plano => {
        const id = `ta_no_ponto_${plano}`, oferta = ofertaMensalPlay(estado.loja, id);
        return <button key={id} className="btn btn-secondary" disabled={estado.ocupado || !oferta} onClick={() => executar(id)}>Testar {plano} {oferta?.preco || '— indisponível'}</button>;
      })}</>}
    <button className="btn btn-secondary" disabled={estado.ocupado && !estado.nativo} onClick={() => executar()}>Consultar compras de teste</button>
    {estado.mensagem && <p role="status">{estado.mensagem}</p>}
  </section>;
}
