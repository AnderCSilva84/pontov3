import {Card,Icon} from './ui';

// Recebe totais do cálculo existente; não agrega lançamentos nem recalcula a folha.
export default function FinanceiroIndicadores({totais,moeda,disponivel}) {
 return <section className="financeiro-indicadores" aria-label="Valores da folha selecionada">
  {[["chart","Proventos",totais.proventos,"primary"],["file","Descontos",totais.descontos,"warning"],["check","Líquido da folha",totais.liquido,"success"]].map(([icon,label,value,tone])=><Card key={label} className={`financeiro-indicador ${tone}`}><Icon name={icon}/><div><span>{label}</span><strong>{disponivel?moeda(value):'—'}</strong><small>{disponivel?'Nesta competência':'Aguardando dados válidos'}</small></div></Card>)}
 </section>;
}
