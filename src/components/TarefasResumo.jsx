import {Icon} from './ui';

export function TarefasResumo({total,concluidas,filtro='total',onFiltro}) {
  return <dl className="tarefas-indicadores" aria-label="Tarefas na data selecionada">
    {[["tasks","Total de tarefas",total,"total"],["clock","Pendentes",total-concluidas,"pendentes"],["check","Concluídas",concluidas,"concluidas"]].map(([icon,label,value,tone])=><div key={tone} className={`tarefas-indicador tarefas-indicador-${tone}`}><dt><button type="button" className="tarefas-indicador-acao" aria-pressed={filtro===tone} onClick={()=>onFiltro?.(tone)}><span className="tarefas-indicador-icon"><Icon name={icon}/></span><span>{label}</span></button></dt><dd>{value}</dd></div>)}
  </dl>;
}

export function TarefasProgresso({total,concluidas}) {
  const percent=total?Math.round(concluidas/total*100):0;
  return <div className="tarefas-progresso-painel"><div className="tarefas-progresso-legenda"><span>Progresso do dia</span><strong>{percent}%</strong></div><div className={`tarefas-progresso-track ${percent===100?'tarefas-progresso-completo':''}`} role="progressbar" aria-label="Progresso das tarefas" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-valuetext={total?`${concluidas} de ${total} tarefas concluídas`:'Nenhuma tarefa na data selecionada'}><span style={{width:`${percent}%`}}/></div><p>{total?`${concluidas} de ${total} tarefas concluídas`:'Nenhuma tarefa na data selecionada'}</p></div>;
}
