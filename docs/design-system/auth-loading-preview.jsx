import {createRoot} from 'react-dom/client';
import Ponto from '../../src/pages/Ponto';
import Admin from '../../src/pages/Admin';
import Login from '../../src/pages/Login';
import CarregandoGatinho from '../../src/components/CarregandoGatinho';
import {Button,Card,LoadingState} from '../../src/components/ui/primitives';
import '../../src/styles/index.css';
import '../../src/styles/tokens.css';
import '../../src/styles/redesign.css';
import '../../src/styles/forms.css';
import '../../src/styles/refino.css';
import '../../src/styles/acabamento.css';
import '../../src/styles/App.css';
const params=new URLSearchParams(location.search),tela=params.get('tela')||'ponto';
if(tela==='offline')Object.defineProperty(navigator,'onLine',{configurable:true,value:false});
const telas={ponto:Ponto,admin:Admin,login:Login};
function Locais(){return <main className="page-shell"><h1>Carregamentos locais</h1><Card><h2>Lista de tarefas</h2><LoadingState skeleton>Carregando tarefas…</LoadingState></Card><Card><h2>Atualização de dados</h2><LoadingState>Atualizando informações…</LoadingState><p>O restante da interface permanece disponível.</p><Button variant="outline">Ação disponível (demonstrativa)</Button></Card><Card><h2>Ação em andamento</h2><Button loading loadingLabel="Entrando…">Entrar</Button></Card></main>;}
export default function Preview(){const Tela=telas[tela];return <><aside style={{padding:12,background:'#eaf0ff',color:'#0b1f4d'}}>PRÉVIA FICTÍCIA · autenticação e integrações reais bloqueadas.<nav style={{display:'flex',gap:12,flexWrap:'wrap'}}>{['ponto','admin','login','global','offline','locais','bootstrap'].map(t=><a key={t} href={'?tela='+t}>{t}</a>)}{Tela&&['normal','erro','carregando'].map(e=><a key={e} href={'?tela='+tela+'&estado='+e}>{e}</a>)}</nav></aside>{Tela?<Tela user={null} rotaAtual="/ponto" onNavigate={()=>{}}/>:tela==='bootstrap'?<iframe title="Splash web real sem executar JavaScript" src="/__bootstrap" style={{width:'100%',height:'85vh',border:0}}/>:tela==='locais'?<Locais/>:<CarregandoGatinho/>}</>;}
createRoot(document.getElementById('root')).render(<Preview/>);
