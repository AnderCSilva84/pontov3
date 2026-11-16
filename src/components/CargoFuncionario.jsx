import { useState } from 'react';
import { opcoesCargos } from '../utils/cargos';

export default function CargoFuncionario({ value, cargos, ocupado, onChange, onCriar }) {
  const [criando, setCriando] = useState(false), [nome, setNome] = useState('');
  return <div className="cargo-funcionario"><label className="field"><span>Cargo</span><select value={value || ''} disabled={ocupado} onChange={e => onChange(e.target.value)}><option value="">Não informado</option>{opcoesCargos(cargos, value).map(n => <option key={n} value={n}>{n}</option>)}</select></label>
    <button type="button" className="compras-link" disabled={ocupado || !onCriar} onClick={() => setCriando(v => !v)}>{criando ? 'Cancelar novo cargo' : '+ Criar cargo da empresa'}</button>
    {criando && <div className="cargo-novo"><label className="field"><span>Nome do novo cargo</span><input value={nome} disabled={ocupado} maxLength={80} onChange={e => setNome(e.target.value)}/></label><button type="button" className="btn btn-secondary" disabled={ocupado || !nome.trim()} onClick={async () => { const novo = await onCriar(nome); if (novo) { onChange(novo); setNome(''); setCriando(false); } }}>Cadastrar cargo</button><small>O cargo fica disponível para a empresa. Salve a ficha para atribuí-lo à pessoa.</small></div>}
  </div>;
}
