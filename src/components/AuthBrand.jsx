import '../styles/auth-corporate.css';

export default function AuthBrand({contexto='Seu dia, organizado.'}) {
 return <div className="auth-brand"><img src="/marca-ta-no-ponto.png" alt="Tá no Ponto"/><span className="auth-contexto">{contexto}</span><h1>Mais clareza.<br/>Mais tempo para você.</h1><p>Ponto, tarefas e gestão em um só lugar.</p><div className="auth-beneficios"><span>Rotina organizada</span><span>Informações conectadas</span></div></div>;
}
