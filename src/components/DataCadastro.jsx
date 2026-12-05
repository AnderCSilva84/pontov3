import { useEffect, useRef } from 'react';
import { partesDataCadastro, juntarDataCadastro, dataCadastroValida } from '../utils/dataCadastro';

export default function DataCadastro({ label, value = '', disabled, onChange }) {
  const partes = partesDataCadastro(value), ano = useRef(null), preenchida = Boolean(value);
  useEffect(() => {
    ano.current?.setCustomValidity(dataCadastroValida(value) ? '' : 'Complete dia, mês e ano com uma data válida.');
  }, [value]);
  const mudar = (campo, v) => onChange(juntarDataCadastro({ ...partes, [campo]: v }));
  return <fieldset className="data-cadastro" disabled={disabled}>
    <legend>{label}</legend>
    <div className="data-cadastro-campos">
      <label className="field"><span>Dia</span><select aria-label={`${label}: dia`} required={preenchida} value={partes.dia} onChange={e => mudar('dia', e.target.value)}><option value="">Dia</option>{Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')).map(d => <option key={d}>{d}</option>)}</select></label>
      <label className="field"><span>Mês</span><select aria-label={`${label}: mês`} required={preenchida} value={partes.mes} onChange={e => mudar('mes', e.target.value)}><option value="">Mês</option>{Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(m => <option key={m}>{m}</option>)}</select></label>
      <label className="field"><span>Ano</span><input ref={ano} aria-label={`${label}: ano`} type="text" inputMode="numeric" placeholder="AAAA" autoComplete="off" maxLength={4} pattern="[0-9]{4}" required={preenchida} value={partes.ano} onChange={e => mudar('ano', e.target.value.replace(/\D/g, '').slice(0, 4))}/></label>
    </div>
    <small>Digite o ano completo, por exemplo, 1985.</small>
  </fieldset>;
}
