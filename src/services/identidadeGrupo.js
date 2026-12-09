import {doc,onSnapshot} from 'firebase/firestore';
import {auth,db} from './firebase';
// Apenas metadados do vínculo já validado pela sessão. Não muda o contexto de dados.
export function observarIdentidadeGrupo(uid,grupoId,receber) {
 let vivo=true;
 const atual=()=>vivo&&auth.currentUser?.uid===uid;
 const parar=onSnapshot(doc(db,'grupos',grupoId),snap=>{
  if(!atual())return;
  const dados=snap.data();
  receber({nome:dados?.ativo===true&&typeof dados.nome==='string'?dados.nome.trim():null,titular:dados?.ativo===true&&dados.titularUid===uid});
 },()=>{if(atual())receber({nome:null,titular:false});});
 return()=>{vivo=false;parar();};
}
