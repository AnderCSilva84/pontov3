import {Icon} from './ui';
export default function AlimentacaoResumo({planos}) {
 const refeicoes=planos.reduce((total,p)=>total+p.refeicoes.length,0);
 const pessoas=new Set(planos.flatMap(p=>p.destinatariosNomes.map(x=>x.id))).size;
 return <dl className="alimentacao-indicadores" aria-label="Resumo dos planos carregados nesta visão">{[['calendar','Programações',planos.length],['meal','Refeições nos planos',refeicoes],['users','Pessoas listadas',pessoas]].map(([icon,label,value])=><div key={icon} className={`alimentacao-indicador alimentacao-indicador-${icon}`}><dt><Icon name={icon}/><span>{label}</span></dt><dd>{value}</dd></div>)}</dl>;
}
