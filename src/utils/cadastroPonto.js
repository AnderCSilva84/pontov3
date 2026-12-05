export function cadastroPontoSelecionado(consulta, chave) {
  const pronto = Boolean(chave && consulta?.chave === chave && consulta.dados);
  const dados = pronto ? consulta.dados : {};
  const minutos = (valor, padrao) => valor !== undefined && valor !== null && valor !== '' && Number.isFinite(Number(valor)) && Number(valor) >= 0 ? Number(valor) : padrao;
  return { pronto, erro: consulta?.chave === chave ? consulta.erro || '' : '',
    nome: dados.nome || 'Funcionário', escala: dados.escala || null, jornadas: Array.isArray(dados.jornadas) ? dados.jornadas : [],
    cargaSegSexMin: minutos(dados.cargaSegSexMin, 480), cargaSabadoMin: minutos(dados.cargaSabadoMin, 0),
    bancoHorasInicio: dados.bancoHorasInicio || '', desconsiderarIntervalo: dados.desconsiderarIntervalo === true,
    intervaloPrevistoMin: minutos(dados.intervaloPrevistoMin, 60),
    perfil: pronto ? { uid: dados.fotoPerfilUid, temFotoPerfil: dados.temFotoPerfil, fotoPerfilVersao: dados.fotoPerfilVersao } : {},
  };
}
