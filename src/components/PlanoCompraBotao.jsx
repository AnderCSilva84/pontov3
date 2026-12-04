import catalogo from '../../functions/assinaturas-planos.json';

export default function PlanoCompraBotao({ plano, preco, disabled, onClick }) {
  const dados = catalogo.planos[plano];
  if (!['prata','ouro','diamante'].includes(plano)) return null;
  return <article className={`planos-oferta planos-oferta-${plano}`}>
    {plano === 'ouro' && <span className="planos-recomendado">Plano recomendado</span>}
    <h3>{dados.nome}</h3>
    <p>Até {dados.funcionarios} funcionários{dados.escritorioContabil ? ' · Escritório contábil' : ''}{dados.compartilhamento ? ' · Compartilhamento' : ''}</p>
    <strong className="planos-oferta-preco">{preco ? `${preco}/mês` : 'Indisponível na loja'}</strong>
    <button type="button" className={`planos-assinar planos-assinar-${plano}`} disabled={disabled || !preco} onClick={onClick}>
      <span>Assinar plano {dados.nome}</span><span aria-hidden="true">→</span>
    </button>
  </article>;
}
