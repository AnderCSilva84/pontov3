export const falhaGoogle = code => Object.assign(new Error('Não foi possível concluir o acesso Google.'), {code});
export function retornoGoogleValido(meta,resultado,projeto,uid,agora=Date.now()) {
  const tipos={entrar:'signIn',vincular:'link',reautenticar:'reauthenticate'};
  if(!meta||meta.projeto!==projeto||!Object.hasOwn(tipos,meta.acao)||!Number.isFinite(meta.criado)||agora<meta.criado||agora-meta.criado>900000)return null;
  if(!resultado?.user||resultado.user.uid!==uid||resultado.operationType!==tipos[meta.acao])return null;
  if(meta.acao!=='entrar'&&meta.uid!==uid)return null;
  return meta.acao;
}
export function mensagemGoogle(error) {
  const code = error?.code;
  if (['auth/popup-closed-by-user','auth/cancelled-popup-request','google/cancelado'].includes(code)) return 'A entrada foi cancelada. Você pode tentar novamente.';
  if (['auth/account-exists-with-different-credential','auth/credential-already-in-use','auth/email-already-in-use'].includes(code)) return 'Entre com o e-mail e a senha da conta existente. Depois, vincule o Google em Minha conta.';
  if (code === 'auth/popup-blocked') return 'O navegador bloqueou a janela. Permita a abertura e toque em Continuar com Google novamente.';
  if (['auth/operation-not-allowed','auth/unauthorized-domain','google/configuracao'].includes(code)) return 'O acesso Google ainda não está disponível nesta instalação. Você pode entrar com e-mail e senha.';
  if (code === 'google/ocupado') return 'Conclua a confirmação aberta antes de tentar novamente.';
  if (['google/sessao','auth/user-mismatch'].includes(code)) return 'A conta mudou. Abra Minha conta e confirme novamente sua identidade.';
  if (code === 'google/confirmacao') return 'Confirme sua identidade antes de vincular a conta Google.';
  if (code === 'auth/requires-recent-login') return 'Confirme novamente sua identidade para continuar.';
  return 'Não foi possível conectar. Confira sua conexão e tente novamente.';
}

// Nenhum grupo, perfil ou direito financeiro é escrito por este fluxo.
export function criarFluxoGoogle({usuario,web,nativo,tokenNativo,credencial,entrar,vincular,reautenticar,alterado=()=>{}}) {
  let ocupado = false;
  async function executar(acao='entrar') {
    if (ocupado) throw falhaGoogle('google/ocupado');
    const inicial = usuario();
    if ((acao === 'entrar' && inicial) || (acao !== 'entrar' && !inicial)) throw falhaGoogle('google/sessao');
    const uid = inicial?.uid;
    ocupado = true; alterado(true);
    try {
      let resultado;
      if (nativo()) {
        const token = await tokenNativo();
        if ((usuario()?.uid || null) !== (uid || null)) throw falhaGoogle('google/sessao');
        if (!token || typeof token !== 'string') throw falhaGoogle('google/configuracao');
        const c = credencial(token);
        resultado = await (acao === 'entrar' ? entrar(c) : acao === 'vincular' ? vincular(inicial,c) : reautenticar(inicial,c));
      } else {
        // Executado antes de qualquer await para preservar o gesto do usuário.
        resultado = await web(acao,inicial);
      }
      if (resultado?.redirect) return resultado;
      const final = resultado?.user;
      if (!final || usuario()?.uid !== final.uid || (uid && final.uid !== uid)) throw falhaGoogle('google/sessao');
      return final;
    } finally { ocupado = false; alterado(false); }
  }
  return {executar,ocupado:()=>ocupado};
}

export function estadoPerfil({uid,google=false,vinculo,perfil,cacheVinculo=false,cachePerfil=false}) {
  if (!uid) return 'desconectado';
  if ((!vinculo && cacheVinculo) || (!perfil && cachePerfil)) return 'carregando';
  if (vinculo && (vinculo.ativo === false || !/^[A-Za-z0-9_-]{1,128}$/.test(vinculo.grupoId || ''))) return 'bloqueado';
  if (perfil?.ativo === false || (vinculo && !perfil)) return 'bloqueado';
  if (perfil) return 'ativo';
  return google ? 'novo' : 'sem-perfil';
}
