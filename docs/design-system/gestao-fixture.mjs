export const users=[
  {id:'titular-ficticio',nome:'Alex Exemplo',email:'alex@example.invalid',role:'admin',ativo:true},
  {id:'func-a',nome:'Beatriz de Exemplo com Nome Longo',email:'beatriz@example.invalid',role:'funcionario',funcionarioId:'f1',ativo:true},
  {id:'consulta-a',nome:'Caio Exemplo',email:'caio@example.invalid',role:'consulta',ativo:false},
];
const blocked=async()=>{throw Error('Operação indisponível na prévia fictícia. Nenhum dado foi enviado.');};
export const db={};
export const collection=(_db,name)=>name,doc=(_db,...parts)=>parts.join('/'),query=ref=>ref;
export const where=()=>null,serverTimestamp=()=>null,documentId=()=>null,limit=()=>null,orderBy=()=>null,startAfter=()=>null;
export const getDocs=async ref=>({docs:(ref==='users'?users:[]).map(item=>({id:item.id,data:()=>item}))});
export const getDoc=async()=>({exists:()=>false,data:()=>({})});
export const listarFuncionarios=async()=>[],buscarDiasPorPeriodo=async()=>[];
export const addDoc=blocked,runTransaction=blocked,setDoc=blocked,updateDoc=blocked,deleteDoc=blocked;
export const criarUsuario=blocked,excluirUsuario=blocked,login=blocked,logout=blocked,gerirAcesso=blocked,obterPosicaoAtual=blocked;
export const exportarPdfPonto=blocked;
