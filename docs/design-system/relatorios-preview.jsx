import {useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Admin from '../../src/pages/Admin';
import HistoricoContabil from '../../src/pages/HistoricoContabil';
import {SessaoContext} from '../../src/components/ui/SessaoContext';
import {AvisosNovosContext} from '../../src/context/AvisosNovosContext';
import '../../src/styles/index.css';
import '../../src/styles/tokens.css';
import '../../src/styles/redesign.css';
import '../../src/styles/forms.css';
import '../../src/styles/refino.css';
import '../../src/styles/acabamento.css';
import '../../src/styles/App.css';
export function Preview(){const [tipo,setTipo]=useState(new URLSearchParams(location.search).get('tipo')||'ponto'),[role,setRole]=useState('admin'),[destino,setDestino]=useState('');const user=useMemo(()=>({uid:'titular-ficticio',nome:'Alex Exemplo',role,ativo:true,grupoId:'fixture-local'}),[role]);const trocar=(valor,perfil=role)=>{sessionStorage.setItem('ap1303:configurar-funcionario',JSON.stringify({uid:user.uid,grupoId:user.grupoId,id:'f1'}));setTipo(valor);setRole(perfil);};return <SessaoContext.Provider value={user}><AvisosNovosContext.Provider value={{novos:0}}><aside style={{padding:8,background:'#eaf0ff',textAlign:'center'}}>PRÉVIA FICTÍCIA · gravações e PDFs bloqueados · {destino&&`Destino: ${destino}`} <label>Relatório <select value={tipo} onChange={e=>trocar(e.target.value)}><option value="ponto">Ponto em Gestão</option><option value="contabil">Histórico contábil</option></select></label> <label>Perfil <select value={role} onChange={e=>trocar(tipo,e.target.value)}><option value="admin">Administrador</option><option value="consulta">Consulta</option><option value="funcionario">Funcionário</option></select></label><div><a href="?tipo=ponto">Ponto</a> · <a href="?tipo=contabil">Contábil</a> · <a href={'?tipo='+tipo+'&estado=vazio'}>Vazio</a> · <a href={'?tipo='+tipo+'&estado=carregando'}>Carregando</a> · <a href={'?tipo='+tipo+'&estado=erro'}>Erro</a></div></aside>{tipo==='contabil'?(role==='admin'?<HistoricoContabil key={role} user={user} onNavigate={setDestino}/>:<p>A rota de histórico contábil exige administrador no App existente.</p>):<Admin key={tipo+role} user={user} onNavigate={setDestino} rotaAtual="/admin"/>}</AvisosNovosContext.Provider></SessaoContext.Provider>;}
sessionStorage.setItem('ap1303:configurar-funcionario',JSON.stringify({uid:'titular-ficticio',grupoId:'fixture-local',id:'f1'}));
createRoot(document.getElementById('root')).render(<Preview/>);
