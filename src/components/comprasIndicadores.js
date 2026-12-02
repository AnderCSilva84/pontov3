// Derivação visual dos itens já carregados; não decide finalização ou preços.
export function resumirItensCompra(itens){
 const total=itens.length,pendentes=itens.filter(i=>i.estado==='pendente').length,comprados=itens.filter(i=>['comprado','comprado_sem_preco'].includes(i.estado)).length;
 return {total,pendentes,comprados,semPreco:itens.filter(i=>i.estado==='comprado_sem_preco').length,naoComprados:itens.filter(i=>i.estado==='nao_comprado').length,percent:total?Math.round(comprados/total*100):0};
}
