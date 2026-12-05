import {Icon,Card} from './ui';

// Somente cadastros já carregados no filtro; não representa doses ou notificações.
export default function LembretesResumo({lembretes}) {
 const ativos=lembretes.filter(l=>l.ativo).length;
 return <section className="lembretes-indicadores" aria-label="Resumo dos cadastros neste filtro">
  {[["bell","Cadastros no filtro",lembretes.length,"primary"],["check","Ativos",ativos,"success"],["clock","Pausados",lembretes.length-ativos,"neutral"]].map(([icon,label,value,tone])=><Card key={label} className={`lembretes-indicador ${tone}`}><Icon name={icon}/><div><small>{label}</small><strong>{value}</strong></div></Card>)}
 </section>;
}
