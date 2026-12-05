// Nunca apresentar mensagem arbitrária de SDK/HTTP (pode conter dados privados).
export function mensagemErroCompraPlay(erro) {
  const codigo = String(erro?.code || '').replace(/^functions\//, '');
  if (codigo === 'resource-exhausted') return 'Há uma tentativa recente protegida contra duplicação. Consulte as compras e aguarde até 15 minutos antes de tentar novamente.';
  if (codigo === 'failed-precondition') return 'Compra não autorizada: a janela de teste pode estar fechada ou a conta ainda não estar habilitada. Atualize a consulta do plano.';
  if (['permission-denied','unauthenticated'].includes(codigo)) return 'Entre com a mesma conta titular autorizada e abra os planos novamente.';
  if (['unavailable','deadline-exceeded'].includes(codigo)) return 'Não foi possível consultar o servidor. Confira a conexão e consulte as compras antes de tentar novamente.';
  return 'Operação não concluída. Consulte as compras com a mesma conta antes de tentar novamente.';
}
