import {useEffect,useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import ComprasModulo from '../../src/components/ComprasModulo';
import {SessaoContext} from '../../src/components/ui/SessaoContext';
import {AvisosNovosContext} from '../../src/context/AvisosNovosContext';
import '../../src/styles/index.css';
import '../../src/styles/tokens.css';
import '../../src/styles/redesign.css';
import '../../src/styles/forms.css';
import '../../src/styles/refino.css';
import '../../src/styles/acabamento.css';
import '../../src/styles/App.css';
export function ComprasPreview(){const [role,setRole]=useState('admin'),[rota,setRota]=useState(location.hash.slice(1)||'/lista-compras'),[destino,setDestino]=useState('');const user=useMemo(()=>({uid:'u1',grupoId:'fixture-local',nome:'Alex Exemplo',role,ativo:true}),[role]);
 const navegar=path=>{if(path.startsWith('/lista-compras')){history.pushState({},'','#'+path);setRota(path);}else setDestino(path);};
 useEffect(()=>{const voltar=()=>setRota(location.hash.slice(1)||'/lista-compras');window.addEventListener('popstate',voltar);return()=>window.removeEventListener('popstate',voltar);},[]);
 return <SessaoContext.Provider value={user}><AvisosNovosContext.Provider value={{novos:3}}><aside style={{padding:8,background:'#eaf0ff',textAlign:'center'}}>PRÉVIA FICTÍCIA · operações/QR/PDF externos bloqueados · {destino&&'destino: '+destino} <label>Perfil <select value={role} onChange={e=>setRole(e.target.value)}><option value="admin">Administrador</option><option value="funcionario">Funcionário</option><option value="consulta">Consulta</option></select></label> · <a href="?estado=conteudo">Conteúdo</a> · <a href="?estado=vazio">Vazio</a> · <a href="?estado=carregando">Carregando</a> · <a href="?estado=erro">Erro</a></aside><ComprasModulo user={user} onNavigate={navegar} rotaAtual={rota}/></AvisosNovosContext.Provider></SessaoContext.Provider>;
}
createRoot(document.getElementById('root')).render(<ComprasPreview/>);
