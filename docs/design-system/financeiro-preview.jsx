import {useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Financeiro from '../../src/pages/Financeiro';
import {SessaoContext} from '../../src/components/ui/SessaoContext';
import {AvisosNovosContext} from '../../src/context/AvisosNovosContext';
import '../../src/styles/index.css';
import '../../src/styles/tokens.css';
import '../../src/styles/redesign.css';
import '../../src/styles/forms.css';
import '../../src/styles/refino.css';
import '../../src/styles/acabamento.css';
import '../../src/styles/App.css';
export function Preview(){const [role,setRole]=useState('admin'),[destino,setDestino]=useState('');const user=useMemo(()=>({uid:'u1',nome:'Alex Exemplo',role,ativo:true,grupoId:'fixture-local'}),[role]);return <SessaoContext.Provider value={user}><AvisosNovosContext.Provider value={{novos:0}}><aside style={{padding:8,background:'#eaf0ff',textAlign:'center'}}>PRÉVIA FICTÍCIA · sem gravações, pagamentos ou PDFs reais · {destino&&`Destino: ${destino}`} <label>Perfil <select value={role} onChange={e=>setRole(e.target.value)}><option value="admin">Administrador</option><option value="funcionario">Funcionário</option><option value="consulta">Consulta</option></select></label><div>{[['conteudo','Em preparação'],['fechada','Fechada'],['paga','Paga'],['nova','Nova'],['vazio','Vazio'],['carregando','Carregando'],['erro','Erro']].map(([id,label])=><a key={id} style={{marginInline:6}} href={'?estado='+id}>{label}</a>)}</div></aside><Financeiro key={role} user={user} onNavigate={setDestino} rotaAtual="/financeiro"/></AvisosNovosContext.Provider></SessaoContext.Provider>;}
createRoot(document.getElementById('root')).render(<Preview/>);
