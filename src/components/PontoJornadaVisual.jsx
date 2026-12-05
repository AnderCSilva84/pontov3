import {Icon,ConnectionStatus,Card} from './ui';
import {EM_ABERTO} from '../services/pontoFila';

export function PontoTimeline({dia,proximaAcao,indisponivel=false}) {
 const etapas=[['ENTRADA','Entrada','entrada'],['SAIDA_INTERVALO','Intervalo','saidaIntervalo'],['ENTRADA_INTERVALO','Retorno','entradaIntervalo'],['SAIDA','Saída','saida']];
 return <div className="ponto-registros"><h2>Seu dia, etapa por etapa</h2><ol className="ponto-timeline" aria-label="Registros da jornada">{etapas.map(([acao,titulo,campo],i)=>{
  const hora=dia?.[campo],atual=!hora&&!indisponivel&&acao===proximaAcao;
  return <li key={acao} className={hora?'registrado':atual?'proxima':'sem-registro'} aria-current={atual?'step':undefined}><span className="ponto-etapa-marcador" aria-hidden="true">{hora?<Icon name="check"/>:i+1}</span><div><span>{titulo}</span><strong>{hora||'—'}</strong><small>{hora?'Registrado':indisponivel?'Aguardando consulta':atual?'Próxima ação':'Sem registro'}</small></div></li>;
 })}</ol></div>;
}

export function PontoSincronia({fila}) {
 const abertas=fila.operacoes.filter(o=>EM_ABERTO.includes(o.status)).length;
 return <Card className="ponto-sincronia" aria-label="Conexão e tentativas locais"><div className="ponto-sincronia-titulo"><Icon name="refresh"/><div><h2>Conexão e sincronização</h2><p>{fila.erro?'Consulte o erro nas tentativas abaixo.':!fila.pronta?'Preparando armazenamento local…':abertas?`${abertas} ${abertas===1?'tentativa exige':'tentativas exigem'} acompanhamento`:'Nenhuma tentativa local em aberto'}</p></div></div><ConnectionStatus/><small>Capturas pendentes não confirmam a jornada. Confira o resultado em Tentativas e pendências.</small></Card>;
}
