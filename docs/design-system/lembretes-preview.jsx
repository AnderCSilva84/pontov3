import {useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Lembretes from '../../src/pages/Lembretes';
import {SessaoContext} from '../../src/components/ui/SessaoContext';
import {AvisosNovosContext} from '../../src/context/AvisosNovosContext';
import '../../src/styles/index.css';
import '../../src/styles/tokens.css';
import '../../src/styles/redesign.css';
import '../../src/styles/forms.css';
import '../../src/styles/refino.css';
import '../../src/styles/acabamento.css';
import '../../src/styles/App.css';
export function Preview(){const [perfil,setPerfil]=useState('admin'),[destino,setDestino]=useState('');const user=useMemo(()=>({uid:'u1',nome:'Alex Exemplo',role:perfil==='admin'?'admin':'funcionario',babaCuidadora:perfil==='cuidadora',lembretesHabilitados:true}),[perfil]);return <SessaoContext.Provider value={user}><AvisosNovosContext.Provider value={{novos:3}}><aside style={{padding:8,background:'#eaf0ff',textAlign:'center'}}>PRÉVIA FICTÍCIA · gravações, push e PDF bloqueados · {destino&&`Destino: ${destino}`} <label>Perfil <select value={perfil} onChange={e=>setPerfil(e.target.value)}><option value="admin">Administrador</option><option value="cuidadora">Cuidadora</option><option value="funcionario">Funcionário sem cuidados</option></select></label> · <a href="?estado=conteudo">Conteúdo</a> · <a href="?estado=vazio">Vazio</a> · <a href="?estado=carregando">Carregando</a> · <a href="?estado=erro">Erro</a> · <a href="?lembreteId=l1&ocorrenciaId=exemplo&destinatario=u1">Aviso recebido</a></aside><Lembretes key={perfil} user={user} onNavigate={setDestino}/></AvisosNovosContext.Provider></SessaoContext.Provider>;}
createRoot(document.getElementById('root')).render(<Preview/>);
