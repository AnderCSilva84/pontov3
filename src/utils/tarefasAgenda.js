export function filtrarTarefasStatus(itens, filtro) {
  return itens.filter(item=>filtro==='pendentes'?!item.feita:filtro==='concluidas'?item.feita:true);
}

export function horariosDoDia(fixas, avulsas, data) {
  const dia=new Date(data+'T12:00:00').getDay();
  return [
    ...fixas.filter(item=>item.ativa!==false&&Number(item.diaSemana)===dia).map(item=>({...item,tipoAgenda:'fixa'})),
    ...avulsas.filter(item=>item.dataAgendada===data).map(item=>({...item,tipoAgenda:'avulsa'})),
  ].filter(item=>item.horario).sort((a,b)=>String(a.horario).localeCompare(String(b.horario)));
}
