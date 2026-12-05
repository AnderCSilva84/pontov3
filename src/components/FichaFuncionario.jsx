import { useEffect, useRef, useState } from 'react';
import { Icon } from './ui';
import DataCadastro from './DataCadastro';
import CargoFuncionario from './CargoFuncionario';
import { exibirDataCadastro } from '../utils/dataCadastro';

const etapas = ['Dados pessoais', 'Contrato', 'Endereço e contato', 'Revisão'];
const campos = [
  [['nome', 'Nome completo'], ['dataNascimento', 'Nascimento', 'date'], ['cpf', 'CPF'], ['rg', 'RG'], ['fotoUrl', 'Link da foto', 'url']],
  [['cargo', 'Cargo'], ['dataAdmissao', 'Admissão', 'date'], ['salarioBase', 'Salário base', 'number'], ['ctps', 'CTPS'], ['esocialUrl', 'Link eSocial', 'url']],
  [['endereco', 'Endereço'], ['cidade', 'Cidade'], ['estado', 'Estado'], ['cep', 'CEP'], ['telefone', 'Telefone', 'tel'], ['email', 'E-mail', 'email'], ['contatoEmergencia', 'Contato de emergência'], ['telefoneEmergencia', 'Telefone de emergência', 'tel']],
];

export default function FichaFuncionario({ cadastro, filiais, cargos = [], onCriarCargo, ocupado, alterado, onChange, onSalvar, onJornada }) {
  const [etapa, setEtapa] = useState(0), [salvo, setSalvo] = useState(false), [falhaAoSalvar, setFalhaAoSalvar] = useState(false);
  const titulo = useRef(null), etapaAnterior = useRef(etapa);
  useEffect(() => {
    if (etapaAnterior.current === etapa) return;
    etapaAnterior.current = etapa;
    titulo.current?.focus({ preventScroll: true });
    titulo.current?.scrollIntoView({ block: 'start' });
  }, [etapa]);
  const mudar = (campo, valor) => { setSalvo(false); setFalhaAoSalvar(false); onChange({ ...cadastro, [campo]: valor }); };
  function avancar(e) { e.preventDefault(); setEtapa(n => Math.min(n + 1, 3)); }
  async function salvar(e) {
    e.preventDefault(); setSalvo(false); setFalhaAoSalvar(false);
    if (await onSalvar()) setSalvo(true);
    else setFalhaAoSalvar(true);
  }
  return <section className="card ficha-funcionario">
    <header><span className="ficha-etiqueta">Cadastro do funcionário</span><h2 ref={titulo} tabIndex={-1}>{etapas[etapa]}</h2><p>Etapa {etapa + 1} de 4 · depois configure a jornada e os locais.</p></header>
    <ol className="ficha-etapas" aria-label="Etapas do cadastro">{etapas.map((nome, i) => <li key={nome}><button type="button" disabled={ocupado || i > etapa} aria-current={i === etapa ? 'step' : undefined} onClick={() => setEtapa(i)}><span>{i + 1}</span>{nome}</button></li>)}</ol>
    <form onSubmit={etapa === 3 ? salvar : avancar}>
      {etapa < 3 ? <div className="ficha-campos">{campos[etapa].map(([campo, label, tipo = 'text']) => campo === 'cargo' ? <CargoFuncionario key={campo} value={cadastro.cargo} cargos={cargos} ocupado={ocupado} onChange={v => mudar(campo, v)} onCriar={onCriarCargo}/> : tipo === 'date' ? <DataCadastro key={campo} label={label} value={cadastro[campo] || ''} disabled={ocupado} onChange={v => mudar(campo, v)}/> : <label className="field" key={campo}><span>{label}</span><input disabled={ocupado} type={tipo} min={tipo === 'number' ? '0' : undefined} step={tipo === 'number' ? '0.01' : undefined} value={cadastro[campo] ?? ''} onChange={e => mudar(campo, e.target.value)}/></label>)}
        {etapa === 1 && <><label className="field"><span>Filial</span><select disabled={ocupado} value={cadastro.filialId || ''} onChange={e => mudar('filialId', e.target.value)}><option value="">Sem filial</option>{filiais.map(f => <option key={f.id} value={f.id}>{f.nome || 'Filial sem nome'}</option>)}</select></label><label className="ficha-checkbox"><input disabled={ocupado} type="checkbox" checked={Boolean(cadastro.desconsiderarIntervalo)} onChange={e => mudar('desconsiderarIntervalo', e.target.checked)}/><span>Registrar somente entrada e saída, descontando o intervalo previsto</span></label>{cadastro.desconsiderarIntervalo && <label className="field"><span>Intervalo previsto (minutos)</span><input disabled={ocupado} type="number" min="0" max="1440" value={cadastro.intervaloPrevistoMin ?? '60'} onChange={e => mudar('intervaloPrevistoMin', e.target.value)}/></label>}</>}
      </div> : <><div className="ficha-revisao">{campos.map((grupo, i) => <section key={i}><h3>{etapas[i]}</h3><dl>{grupo.map(([campo, label, tipo]) => <div key={campo}><dt>{label}</dt><dd>{(tipo === 'date' ? exibirDataCadastro(cadastro[campo]) : String(cadastro[campo] ?? '').trim()) || 'Não informado'}</dd></div>)}</dl><button type="button" className="compras-link" disabled={ocupado} onClick={() => setEtapa(i)}>Editar {etapas[i].toLowerCase()}</button></section>)}</div><label className="field"><span>Observações</span><textarea disabled={ocupado} value={cadastro.observacoes || ''} onChange={e => mudar('observacoes', e.target.value)}/></label></>}
      <p className="ficha-ajuda">Campos opcionais. Avançar organiza o preenchimento; os dados só são gravados ao salvar na revisão.</p>
      {etapa === 3 && falhaAoSalvar && <p role="alert" className="mensagem erro">Não foi possível salvar. Seus dados continuam nesta ficha. Tente novamente.</p>}
      <footer className="ficha-acoes">{etapa > 0 && <button type="button" className="btn btn-secondary" disabled={ocupado} onClick={() => setEtapa(n => n - 1)}>Voltar</button>}<button type="submit" className="btn btn-primary" disabled={ocupado}>{ocupado ? 'Salvando…' : etapa === 3 ? 'Salvar cadastro' : 'Continuar'}</button></footer>
    </form>
    {salvo && !alterado && <section className="ficha-concluida" role="status"><Icon name="check"/><div><strong>Cadastro salvo</strong><p>Próxima etapa: definir jornada, escala semanal e locais autorizados.</p><button type="button" className="btn btn-primary" onClick={onJornada}>Continuar para jornada e locais</button></div></section>}
  </section>;
}
