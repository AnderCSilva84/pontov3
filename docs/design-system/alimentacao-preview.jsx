import {useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Alimentacao from '../../src/pages/Alimentacao';
import {SessaoContext} from '../../src/components/ui/SessaoContext';
import {AvisosNovosContext} from '../../src/context/AvisosNovosContext';
import '../../src/styles/index.css';
import '../../src/styles/tokens.css';
import '../../src/styles/redesign.css';
import '../../src/styles/forms.css';
import '../../src/styles/refino.css';
import '../../src/styles/acabamento.css';
import '../../src/styles/App.css';
export function AlimentacaoPreview(){
 const [role,setRole]=useState('admin'),[destination,setDestination]=useState('/alimentacao');
 const user=useMemo(()=>({uid:'u1',grupoId:'fixture-local',nome:'Alex Exemplo',role}),[role]);
 return <SessaoContext.Provider value={user}><AvisosNovosContext.Provider value={{novos:3}}><aside style={{padding:8,background:'#eaf0ff',textAlign:'center'}}>PRÉVIA FICTÍCIA · gravações, fotos e avisos externos bloqueados · destino: {destination} <label>Perfil <select value={role} onChange={e=>setRole(e.target.value)}><option value="admin">Administrador</option><option value="funcionario">Funcionário</option></select></label> · <a href="?estado=conteudo">Conteúdo</a> · <a href="?estado=vazio">Vazio</a> · <a href="?estado=carregando">Carregando</a> · <a href="?estado=erro">Erro</a></aside><Alimentacao user={user} onNavigate={setDestination}/></AvisosNovosContext.Provider></SessaoContext.Provider>;
}
createRoot(document.getElementById('root')).render(<AlimentacaoPreview/>);
