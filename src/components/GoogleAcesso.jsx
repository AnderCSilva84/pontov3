import {useState,useRef,useEffect} from 'react';
import {entrarGoogle} from '../services/googleAuth';
import useGoogleOcupado from './useGoogleOcupado';
import {mensagemGoogle} from '../utils/googleAuth';
import '../styles/google-acesso.css';
export function BotaoGoogle({onClick,disabled,children='Continuar com Google'}) {
  return <button className="google-acesso" type="button" disabled={disabled} onClick={onClick}><img src="/google-g.png" alt=""/><span>{children}</span></button>;
}
export default function GoogleAcesso({disabled=false,divisor=true}) {
  const ocupado=useGoogleOcupado(),[aviso,setAviso]=useState(''),vivo=useRef(true);
  useEffect(()=>{vivo.current=true;return()=>{vivo.current=false;};},[]);
  async function entrar(){setAviso('');try{await entrarGoogle();}catch(e){if(vivo.current)setAviso(mensagemGoogle(e));}}
  return <><BotaoGoogle onClick={entrar} disabled={disabled||ocupado}>{ocupado?'Conectando…':'Continuar com Google'}</BotaoGoogle>{aviso&&<p role="status" className="google-feedback">{aviso}</p>}{divisor&&<div className="google-divisor">ou entre com e-mail</div>}</>;
}
