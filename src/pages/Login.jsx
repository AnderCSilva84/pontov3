import '../styles/entrada-corporate.css';

import SenhaInput from '../components/SenhaInput';
import { useState } from "react";
import { login } from "../services/auth";
import "../styles/login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setErro("");
    setLoading(true);

    try {
      await login(email, senha);
    } catch {
      setErro("Email ou senha inválidos.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page entrada-corporate">
      <div className="login-card">
        <img className="login-marca-app" src="/marca-ta-no-ponto.png" alt="Tá no Ponto"/><h1>Entrar no Tá no Ponto</h1>
        <p className="login-subtitle">Painel Administrativo</p>

        <form onSubmit={handleLogin} className="login-form">
          <div className="field-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="Digite seu email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="senha">Senha</label>
            <SenhaInput
              id="senha"
              placeholder="Digite sua senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {erro && <p className="login-erro" role="alert">{erro}</p>}
          <p className="login-subtitle">Ao entrar, o celular poderá pedir permissão para os avisos do app.</p>

          <button type="submit" disabled={loading} className="btn-entrar">
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}
