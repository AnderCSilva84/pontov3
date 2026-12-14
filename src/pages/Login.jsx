import EntradaAcesso from '../components/EntradaAcesso';
import '../styles/entrada-corporate.css';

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

  return <EntradaAcesso email={email} senha={senha} setEmail={setEmail} setSenha={setSenha} erro={erro} ocupado={loading} onSubmit={handleLogin}/>;
}
