export const pessoas=[{id:'u1',nome:'Alex Exemplo'},{id:'u2',nome:'Beatriz Exemplo com Nome Longo'},{id:'u3',nome:'Caio Exemplo'}];
export const planos=[
 {id:'plano-1',versao:1,titulo:'Rotina da semana',criadoPor:'u1',dataInicio:'2026-11-01',dataFim:'',repeticao:'diario',diasSemana:[1,2,3,4,5],destinatarios:'selecionados',usuarioIds:['u1','u2'],destinatariosNomes:pessoas.slice(0,2),choPorRefeicao:true,opcoesPorRefeicao:true,refeicoes:[{id:'cafe',nome:'Café da manhã',horario:'07:00',choModo:'linhas',opcoes:[{id:'cafe-a',descricao:'Frutas e pão — exemplo fictício',choGramas:null}],imagemUrl:''},{id:'almoco',nome:'Almoço',horario:'12:00',choModo:'linhas',opcoes:[{id:'almoco-a',descricao:'Arroz, feijão e legumes — exemplo fictício',choGramas:null},{id:'almoco-b',descricao:'Alternativa cadastrada para demonstração',choGramas:null}],imagemUrl:''},{id:'jantar',nome:'Jantar',horario:'19:00',choModo:'total',choTotalGramas:null,opcoes:[{id:'jantar-a',descricao:'Refeição de exemplo',choGramas:null}],imagemUrl:''}]},
 {id:'plano-2',versao:1,titulo:'Programação compartilhada',criadoPor:'u1',dataInicio:'2026-11-01',dataFim:'',repeticao:'diario',diasSemana:[1,2,3,4,5],destinatarios:'todos',usuarioIds:[],destinatariosNomes:pessoas,choPorRefeicao:true,opcoesPorRefeicao:true,refeicoes:[{id:'lanche',nome:'Lanche',horario:'10:00',opcoes:[{id:'lanche-a',descricao:'Fruta — exemplo fictício',choGramas:null}],imagemUrl:''},{id:'tarde',nome:'Lanche da tarde',horario:'15:00',opcoes:[{id:'tarde-a',descricao:'Opção de demonstração',choGramas:null}],imagemUrl:''}]},
];
const blocked=async()=>{throw Error('Operação bloqueada na prévia fictícia. Nenhuma alteração ou busca externa foi enviada.');};
export async function operarAviso(operacao){const mode=new URLSearchParams(globalThis.location?.search||'').get('estado')||'conteudo';
 if(operacao==='alimentacaoListar'){if(mode==='carregando')return new Promise(()=>{});if(mode==='erro')throw Error('Falha fictícia ao consultar as refeições.');return {planos:mode==='vazio'?[]:planos,pessoasInteracoes:Object.fromEntries(pessoas.map(p=>[p.id,{nome:p.nome,fotoInteracao:null}]))};}
 if(operacao==='geralPessoas')return {pessoas};
 return blocked();
}
export const androidPush=()=>true,controlePush={ativar:blocked},registrarPush=blocked,resolverImagemRefeicao=blocked;
