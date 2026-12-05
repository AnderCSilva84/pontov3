import {useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Tarefas from '../../src/pages/Tarefas';
import {SessaoContext} from '../../src/components/ui/SessaoContext';
import {AvisosNovosContext} from '../../src/context/AvisosNovosContext';
import '../../src/styles/index.css';
import '../../src/styles/tokens.css';
import '../../src/styles/redesign.css';
import '../../src/styles/forms.css';
import '../../src/styles/refino.css';
import '../../src/styles/acabamento.css';
import '../../src/styles/App.css';
export function TarefasPreview(){
 const [role,setRole]=useState('admin'),[destination,setDestination]=useState('/tarefas');
 const user=useMemo(()=>({uid:'tarefa-fixture',funcionarioId:'func-fixture',grupoId:'fixture-local',nome:'Equipe Exemplo',role}),[role]);
 return <SessaoContext.Provider value={user}><AvisosNovosContext.Provider value={{novos:3}}><aside style={{padding:8,background:'#eaf0ff',textAlign:'center'}}>PRÉVIA FICTÍCIA · escritas bloqueadas · destino: {destination} <label>Perfil <select value={role} onChange={e=>setRole(e.target.value)}><option value="admin">Administrador</option><option value="funcionario">Funcionário</option><option value="consulta">Consulta</option></select></label> · <a href="?estado=conteudo">Conteúdo</a> · <a href="?estado=vazio">Vazio</a> · <a href="?estado=carregando">Carregando</a> · <a href="?estado=erro">Erro</a></aside><Tarefas user={user} rotaAtual="/tarefas" onNavigate={setDestination}/></AvisosNovosContext.Provider></SessaoContext.Provider>;
}
createRoot(document.getElementById('root')).render(<TarefasPreview/>);
