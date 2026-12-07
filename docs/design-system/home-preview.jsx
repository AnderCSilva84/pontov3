import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import Home from '../../src/pages/Home';
import {SessaoContext} from '../../src/components/ui/SessaoContext';
import {AvisosNovosContext} from '../../src/context/AvisosNovosContext';
import '../../src/styles/index.css';
import '../../src/styles/tokens.css';
import '../../src/styles/redesign.css';
import '../../src/styles/forms.css';
import '../../src/styles/refino.css';
import '../../src/styles/acabamento.css';
import '../../src/styles/App.css';
export function Preview(){
 const [destino,setDestino]=useState('');
 const params=new URLSearchParams(location.search);
 const user={uid:'fixture',grupoId:'fixture-local',nome:'Exemplo Local',role:params.get('perfil')||'admin',permissions:{accessCompras:params.get('restrito')!=='1'}};
 return <SessaoContext.Provider value={user}><AvisosNovosContext.Provider value={{novos:3}}><Home user={user} onNavigate={setDestino}/>{destino&&<dialog open style={{position:'fixed',top:'25%',zIndex:1000,maxWidth:'85%',padding:24,borderRadius:16}}><p>Destino existente: {destino}</p><p>Prévia com dados fictícios, sem acesso aos serviços.</p><button onClick={()=>setDestino('')}>Voltar à Home</button></dialog>}</AvisosNovosContext.Provider></SessaoContext.Provider>;
}
createRoot(document.getElementById('root')).render(<Preview/>);
