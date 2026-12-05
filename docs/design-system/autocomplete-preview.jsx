import {Profiler,useCallback,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import ProdutoAutocomplete from '../../src/components/ProdutoAutocomplete';
import '../../src/styles/tokens.css';
import '../../src/styles/forms.css';
import './autocomplete-preview.css';

export default function Fixture(){
 const [quantidade,setQuantidade]=useState(100),[value,setValue]=useState(''),[resumo,setResumo]=useState(null);
 const amostras=useRef({commits:[],digitacao:[]}),geracao=useRef(0);
 const dados=useMemo(()=>{
  const categorias=[{id:'despensa',nome:'Despensa'},{id:'limpeza',nome:'Limpeza'}];
  const catalogo=Array.from({length:quantidade},(_,i)=>({id:`produto-${i}`,nome:`Produto ${String(i).padStart(5,'0')}`,categoriaId:categorias[i%2].id,aliasesNomes:[`Alternativo ${i}`]}));
  const registros=catalogo.map((p,i)=>({id:`registro-${i}`,produtoId:p.id,nomeSnapshot:p.nome,categoriaId:p.categoriaId,marca:`Marca ${i%10}`,apresentacao:'Pacote 1 kg',unidadeCompra:'un',precoUnitarioCentavos:100+i,compradoEmMs:1796212800000}));
  return {catalogo,registros,categorias};
 },[quantidade]);
 const onRender=useCallback((id,phase,actualDuration,baseDuration,startTime,commitTime)=>{
  amostras.current.commits.push({id,phase,actualDuration,baseDuration,startTime,commitTime});
 },[]);
 const reset=()=>{geracao.current++;amostras.current={commits:[],digitacao:[]};setResumo(null);};
 const registrarEntrada=()=>{
  const inicio=performance.now(),atual=geracao.current;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(atual===geracao.current)amostras.current.digitacao.push({inicio,ateSegundoRafMs:performance.now()-inicio});
  }));
 };
 const relatorio=()=>({quantidade,ambiente:{userAgent:navigator.userAgent,largura:innerWidth,altura:innerHeight,dpr:devicePixelRatio,visibilidade:document.visibilityState},...amostras.current});
 const exportar=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(relatorio(),null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='autocomplete-medicao-local.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 return <main><h1>ProdutoAutocomplete — fixture local</h1><p>Somente dados fictícios. Sem autenticação, serviços ou pagamentos. Medir cada volume separadamente.</p>
  <label>Volume <select value={quantidade} onChange={e=>{reset();setValue('');setQuantidade(Number(e.target.value));}}>{[100,1000,5000].map(n=><option key={n}>{n}</option>)}</select></label>
  <p>Após selecionar o volume: zerar amostras, focar a busca e digitar “Produto 000”, apagar, buscar “Alternativo 42”, usar setas/Enter/Escape e filtrar categoria. Repetir três vezes.</p>
  <div onInputCapture={registrarEntrada}><Profiler id="ProdutoAutocomplete" onRender={onRender}><ProdutoAutocomplete {...dados} value={value} onChange={setValue}/></Profiler></div>
  <p>Selecionado: {value||'nenhum'}</p><div className="acoes"><button onClick={reset}>Zerar amostras</button><button onClick={()=>setResumo(relatorio())}>Mostrar amostras</button><button onClick={exportar}>Baixar JSON</button></div>
  <p>Profiler registra commits/duração de render React no modo desenvolvimento. Duplo requestAnimationFrame é uma aproximação do tempo de apresentação, inclui espera de frames e não mede INP nem duração de pintura. DevTools e esta instrumentação afetam os resultados; manter configuração e hardware comparáveis. Nenhuma meta de desempenho inferida.</p>
  <pre aria-label="Amostras coletadas">{resumo?JSON.stringify(resumo,null,2):'Nenhuma amostra exibida. Execute o roteiro e clique em Mostrar amostras.'}</pre>
 </main>;
}
createRoot(document.getElementById('root')).render(<Fixture/>);
