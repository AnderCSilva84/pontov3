import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import BottomNav from '../../src/components/BottomNav';
import AvisoLinha from '../../src/components/AvisoLinha';
import '../../src/styles/index.css';
import '../../src/styles/tokens.css';
import '../../src/styles/redesign.css';
import '../../src/styles/forms.css';
import '../../src/styles/refino.css';
import '../../src/styles/acabamento.css';
import '../../src/styles/App.css';
import '../../src/styles/nav.css';
import '../../src/styles/avisos.css';
const params=new URLSearchParams(location.search);
const agora=Date.now();
export function Preview(){
 const [activePath,setPath]=useState('/alimentacao');
 const role=params.get('perfil')||'admin';
 const user={uid:'fixture',grupoId:'fixture',nome:'Pessoa fictícia',role,permissions:{accessCompras:params.get('compras')!=='nao'}};
 const lembrete={id:'fixture',titulo:'Conferir os materiais da semana',usuarioId:'pessoa',usuarioNome:'Pessoa responsável fictícia',criadaPor:'autor',criadaPorNome:'Autor fictício',ativo:true,repeticao:'diario',proximoDisparoEmMs:agora+600000,observacao:'Somente dados fictícios, sem operações externas.'};
 return <div className="page-bg"><main className="page-shell avisos-shell"><h1>Lembretes</h1><p role="status">Destino: {activePath}</p><ul className="avisos-lista"><AvisoLinha lembrete={lembrete} visao="criados" agora={agora} executar={()=>false} onAnexos={()=>{}}/></ul></main><BottomNav user={user} activePath={activePath} onNavigate={setPath}/></div>;
}
createRoot(document.getElementById('root')).render(<Preview/>);
