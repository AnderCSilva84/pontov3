import { useEffect, useRef, useState } from 'react';
import { onSnapshot, getDocFromServer } from 'firebase/firestore';
import { db } from '../services/firebase';
import { doc } from '../services/dadosGrupo';
import { operarEscritorio } from '../services/escritorio';

const vazio = { nome: '', documento: '', endereco: '' };
export default function EmpregadorCadastro({ onAlterado }) {
  const [dados,setDados]=useState(vazio), [carregado,setCarregado]=useState(false), [ocupado,setOcupado]=useState(false), [erro,setErro]=useState(''), [salvo,setSalvo]=useState(false);
  const editando=useRef(false);
  useEffect(()=>onSnapshot(doc(db,'escritorioConfiguracoes','empregador'),s=>{
    if(!editando.current){const d=s.data()||vazio;setDados({nome:d.nome||'',documento:d.documento||'',endereco:d.endereco||''});}
    setCarregado(true);
  },()=>{setCarregado(false);setErro('Não foi possível carregar o empregador. Reabra o Escritório.');}),[]);
  function editar(campo,valor){editando.current=true;onAlterado(true);setSalvo(false);setDados(d=>({...d,[campo]:valor}));}
  async function salvar(e){
    e.preventDefault();setOcupado(true);setErro('');setSalvo(false);
    try{await operarEscritorio('empregador','empregador',dados);
      const confirmado = (await getDocFromServer(doc(db,'escritorioConfiguracoes','empregador'))).data();
      if (!confirmado?.nome) throw new Error('Cadastro não confirmado');
      setDados({nome:confirmado.nome,documento:confirmado.documento||'',endereco:confirmado.endereco||''});editando.current=false;onAlterado(false);setSalvo(true);}
    catch{setErro('Não foi possível salvar. Confira os campos e tente novamente. O preenchimento foi preservado.');}
    finally{setOcupado(false);}
  }
  return <details className="card"><summary>Identificação do empregador</summary><p>Informe a pessoa ou empresa responsável pelos pagamentos. Novos recibos guardam uma cópia desses dados; os anteriores não são alterados.</p>
    <form onSubmit={salvar} className="financeiro-form">
      <label className="field"><span>Nome ou razão social</span><input required maxLength={160} disabled={!carregado||ocupado} value={dados.nome} onChange={e=>editar('nome',e.target.value)}/></label>
      <label className="field"><span>CPF/CNPJ (opcional)</span><input maxLength={30} disabled={!carregado||ocupado} value={dados.documento} onChange={e=>editar('documento',e.target.value)}/></label>
      <label className="field"><span>Endereço do empregador (opcional)</span><input maxLength={300} disabled={!carregado||ocupado} value={dados.endereco} onChange={e=>editar('endereco',e.target.value)}/></label>
      {erro&&<p className="mensagem erro" role="alert">{erro}</p>}
      {salvo&&<p role="status">Identificação do empregador salva.</p>}
      <button className="btn btn-primary" disabled={!carregado||ocupado}>{ocupado?'Salvando…':'Salvar empregador'}</button>
    </form></details>;
}
