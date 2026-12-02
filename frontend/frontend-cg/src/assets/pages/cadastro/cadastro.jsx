
import { useState } from "react";
import api from "../../../api";
import "./cadastro.css";

function Cadastro({ onVoltar, onCadastrar }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function cadastrar(e) {
    e.preventDefault();
    setErro("");
    setSucesso("");
    setCarregando(true);

    try {
      await api.post("/usuario/cadastrar", {
        nome,
        email,
        senha,
        tipo: "funcionario"
      });

      setSucesso("Cadastro realizado com sucesso!");
      setNome("");
      setEmail("");
      setSenha("");

      setTimeout(() => {
        onCadastrar();
      }, 1200);

    } catch (error) {
      setErro(
        error.response?.data?.erro ||
        error.response?.data?.mensagem ||
        "Não foi possível realizar o cadastro."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="tela-cadastro">
      <form className="form-cadastro" onSubmit={cadastrar}>
        <h1>Criar conta</h1>
        <h2>Cadastre-se no CyberGuard</h2>

        <label htmlFor="nome">Nome</label>
        <input
          id="nome"
          type="text"
          placeholder="Digite seu nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
        />

        <label htmlFor="email-cadastro">Email</label>
        <input
          id="email-cadastro"
          type="email"
          placeholder="Digite seu email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="senha-cadastro">Senha</label>
        <input
          id="senha-cadastro"
          type="password"
          placeholder="Crie uma senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          minLength={6}
          required
        />

        {erro && <p className="mensagem-erro">{erro}</p>}
        {sucesso && <p className="mensagem-sucesso">{sucesso}</p>}

        <button type="submit" disabled={carregando}>
          {carregando ? "CADASTRANDO..." : "CADASTRAR"}
        </button>

        <p>
          Já tem uma conta?{" "}
          <a href="#" onClick={(e) => {
            e.preventDefault();
            onVoltar();
          }}>
            Voltar ao login
          </a>
        </p>
      </form>
    </main>
  );
}

export default Cadastro;
