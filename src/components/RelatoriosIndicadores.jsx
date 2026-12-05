import {Card,Icon} from './ui';

// Contagens independentes dos conjuntos já consultados; não soma folha e pagamento.
export default function RelatoriosIndicadores({dados}) {
 return <section className="relatorios-indicadores" aria-label="Registros consultados">
  {[["check","Pagamentos",dados.financeiro.length,"success"],["chart","Folhas",dados.folhasPagamento.length,"primary"],["folder","Documentos",dados.documentosTrabalhistas.length,"neutral"]].map(([icon,label,value,tone])=><Card key={label} className={`relatorio-indicador ${tone}`}><Icon name={icon}/><div><span>{label}</span><strong>{value}</strong><small>Registros na consulta</small></div></Card>)}
 </section>;
}
