import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import Admin from '../../src/pages/Admin';
import {SessaoContext} from '../../src/components/ui/SessaoContext';
import {AvisosNovosContext} from '../../src/context/AvisosNovosContext';
import '../../src/styles/index.css';
import '../../src/styles/tokens.css';
import '../../src/styles/redesign.css';
import '../../src/styles/forms.css';
import '../../src/styles/refino.css';
import '../../src/styles/acabamento.css';
import '../../src/styles/App.css';
const user={uid:'titular-ficticio',nome:'Alex Exemplo',grupoId:'fixture-local',role:'admin'};
export function GestaoPreview(){const [destination,setDestination]=useState('/admin');return <SessaoContext.Provider value={user}><AvisosNovosContext.Provider value={{novos:3}}><aside style={{padding:8,textAlign:'center',background:'#eaf0ff'}}>PRÉVIA FICTÍCIA · operações bloqueadas · destino solicitado: {destination}</aside><Admin user={user} rotaAtual="/admin" onNavigate={setDestination}/></AvisosNovosContext.Provider></SessaoContext.Provider>;}
createRoot(document.getElementById('root')).render(<GestaoPreview/>);
