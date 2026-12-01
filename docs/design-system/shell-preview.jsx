import {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {PageHeader,Card,Button,Input} from '../../src/components/ui';
import BottomNav from '../../src/components/BottomNav';
import {SessaoContext} from '../../src/components/ui/SessaoContext';
import {AvisosNovosContext} from '../../src/context/AvisosNovosContext';
import '../../src/styles/index.css';
import '../../src/styles/tokens.css';
import '../../src/styles/redesign.css';
import '../../src/styles/forms.css';
import '../../src/styles/refino.css';
import '../../src/styles/acabamento.css';
import '../../src/styles/App.css';
import '../../src/styles/nav.css';
const titles={'/ponto':'Ponto','/lista-compras':'Compras','/tarefas':'Tarefas','/alimentacao':'Alimentação','/avisos':'Lembretes','/admin':'Gestão','/lembretes':'Cuidados','/meus-comprovantes':'Comprovantes','/conta':'Minha conta'};
export function ShellPreview(){
  const [role,setRole]=useState('admin'),[restricted,setRestricted]=useState(false),[path,setPath]=useState(location.hash.slice(1)||'/ponto');
  const user={uid:'ficticio',grupoId:'fixture-local',nome:'Equipe de exemplo',role,permissions:{accessCompras:!restricted}};
  const navigate=next=>{history.pushState({},'',`#${next}`);setPath(next);};
  useEffect(()=>{const update=()=>setPath(location.hash.slice(1)||'/ponto');const account=()=>{if(location.pathname==='/conta'){history.replaceState({},'','/docs/design-system/shell-preview.html#/conta');setPath('/conta');}};window.addEventListener('popstate',update);window.addEventListener('popstate',account);return()=>{window.removeEventListener('popstate',update);window.removeEventListener('popstate',account);};},[]);
  return <SessaoContext.Provider value={user}><AvisosNovosContext.Provider value={{novos:3}}><div className="page-bg"><main className="page-shell"><PageHeader title={titles[path]||path} subtitle="Prévia local · conteúdo e perfil fictícios" back={()=>history.back()}><Button variant="ghost" onClick={()=>navigate('/avisos')}>Avisos</Button></PageHeader>
    <Card><h2>Inspeção do AppShell</h2><p>Rotas simuladas por hash nesta prévia; sem autenticação ou serviços. Não é a tela-piloto da #23.</p><label>Perfil <select value={role} onChange={e=>setRole(e.target.value)}><option value="admin">Administrador</option><option value="funcionario">Funcionário</option><option value="consulta">Consulta</option></select></label><label><input type="checkbox" checked={restricted} onChange={e=>setRestricted(e.target.checked)}/> Ocultar Compras para não administradores</label><Input label="Teste de teclado virtual" placeholder="Somente texto fictício"/></Card>
    {Array.from({length:8},(_,i)=><Card key={i}><h2>Conteúdo de referência {i+1}</h2><p>Texto longo fictício para verificar rolagem e acesso ao último cartão. Alterar o destino não realiza operações.</p></Card>)}
  </main></div><BottomNav user={user} activePath={path} onNavigate={navigate}/></AvisosNovosContext.Provider></SessaoContext.Provider>;
}
createRoot(document.getElementById('root')).render(<ShellPreview/>);
