import '../styles/carregando.css';
import {useEffect,useState} from 'react';
import {Button,LoadingState} from './ui/primitives';
export default function CarregandoGatinho(){
 const [online,setOnline]=useState(navigator.onLine);
 useEffect(()=>{const atualizar=()=>setOnline(navigator.onLine);window.addEventListener('online',atualizar);window.addEventListener('offline',atualizar);return()=>{window.removeEventListener('online',atualizar);window.removeEventListener('offline',atualizar);};},[]);
 return <div className={`carregando-gatinho${online?'':' carregando-offline'}`}><div className="carregando-painel"><img className="carregando-marca" src="/marca-ta-no-ponto.png" alt="Tá no Ponto"/><span className="carregando-contexto">Seu dia, organizado.</span><LoadingState skeleton>{online?'Carregando o Tá no Ponto…':'Sem conexão. Aguardando os dados disponíveis neste aparelho.'}</LoadingState><Button variant="outline" onClick={()=>window.location.reload()}>Tentar abrir novamente</Button><small>Suas pendências locais serão preservadas.</small></div></div>;
}
