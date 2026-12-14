import {useContext,useEffect,useState} from 'react';
import {GrupoAtivoContext} from './GrupoAtivoContext';
import {observarIdentidadeGrupo} from '../services/identidadeGrupo';
import '../styles/conta-grupo.css';
export function IdentidadeGrupoProvider({user,children}) {
 const uid=user?.uid,gid=user?.grupoId,chave=uid?`${uid}:${gid||'legado'}`:null;
 const [resultado,setResultado]=useState(null);
 useEffect(()=>{
  if(!uid||!gid)return;
  return observarIdentidadeGrupo(uid,gid,dados=>setResultado({chave,...dados}));
 },[uid,gid,chave]);
 const valor=!uid?null:!gid?{nome:'Acesso legado',titular:false}:resultado?.chave===chave?{...resultado,nome:resultado.nome||'Grupo indisponível'}:{nome:'Consultando grupo…',titular:false};
 return <GrupoAtivoContext.Provider value={valor}>{children}</GrupoAtivoContext.Provider>;
}
export function GrupoAtivoRotulo(){const grupo=useContext(GrupoAtivoContext);return grupo?<span className="grupo-ativo-rotulo" title={grupo.nome}><span>Grupo</span><strong>{grupo.nome}</strong></span>:null;}
