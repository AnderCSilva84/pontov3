import {useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Ponto from '../../src/pages/Ponto';
import {SessaoContext} from '../../src/components/ui/SessaoContext';
import {AvisosNovosContext} from '../../src/context/AvisosNovosContext';
import '../../src/styles/index.css';
import '../../src/styles/tokens.css';
import '../../src/styles/redesign.css';
import '../../src/styles/forms.css';
import '../../src/styles/refino.css';
import '../../src/styles/acabamento.css';
import '../../src/styles/App.css';
const parametros=new URLSearchParams(location.search);
if(parametros.get('estado')==='offline')Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});
export function Preview(){const [perfil,setPerfil]=useState('funcionario'),[destino,setDestino]=useState('');const user=useMemo(()=>perfil==='visitante'?null:{uid:'u1',nome:'Alex Exemplo',role:perfil,funcionarioId:'f1',ativo:true,permissions:{accessTarefas:false,accessAlimentacao:false,accessAvisos:false}},[perfil]);return <SessaoContext.Provider value={user}><AvisosNovosContext.Provider value={{novos:0}}><aside style={{padding:8,background:'#eaf0ff',textAlign:'center'}}>PRÉVIA FICTÍCIA · registros, localização, QR e PDFs reais não executados · {destino&&`Destino: ${destino}`} <label>Perfil <select value={perfil} onChange={e=>setPerfil(e.target.value)}><option value="funcionario">Funcionário</option><option value="admin">Administrador</option><option value="consulta">Consulta</option><option value="visitante">Sem login</option></select></label><div>{[['inicio','Início'],['expediente','Expediente'],['intervalo','Intervalo'],['retorno','Retorno'],['encerrado','Encerrado'],['offline','Offline/pendente'],['carregando','Carregando'],['erro','Erro']].map(([id,label])=><a key={id} style={{marginInline:6}} href={'?estado='+id}>{label}</a>)}</div></aside><Ponto key={perfil} user={user} onNavigate={setDestino} rotaAtual="/ponto"/></AvisosNovosContext.Provider></SessaoContext.Provider>;}
createRoot(document.getElementById('root')).render(<Preview/>);
