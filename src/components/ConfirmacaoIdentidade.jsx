import SenhaInput from './SenhaInput';
export default function ConfirmacaoIdentidade({sessao}) {
  const senha=sessao?.providerData.some(p=>p.providerId==='password');
  if(sessao?.providerData.some(p=>p.providerId==='google.com'))return <><p role="note">Ao continuar, confirme sua identidade com a mesma conta Google.</p>{senha&&<details><summary>Confirmar com minha senha</summary><label className="field"><span>Sua senha atual</span><SenhaInput name="senha" autoComplete="current-password"/></label></details>}</>;
  return <label className="field"><span>Confirme sua senha atual</span><SenhaInput name="senha" autoComplete="current-password" required/></label>;
}
