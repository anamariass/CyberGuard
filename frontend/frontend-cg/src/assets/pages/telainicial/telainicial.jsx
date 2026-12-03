
import { useState } from "react";
import api from "../../../api";
import "./telainicial.css";

function Telainicial({ onEntrar, onCadastro }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function fazerLogin(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      const resposta = await api.post("/usuario/login", {
        email,
        senha
      });

      // RECEBER OS DADOS DO BACKEND
      const dados = resposta.data;

      // SALVAR TOKEN JWT
      localStorage.setItem("token", dados.token);

      // SALVAR DADOS DO USUÁRIO
      localStorage.setItem(
        "usuario",
        JSON.stringify(dados.usuario)
      );

      // ENTRAR NO SISTEMA
      onEntrar(dados.usuario);

    } catch (error) {
      setErro(
        error.response?.data?.mensagem ||
        "Não foi possível entrar. Verifique seu email e senha."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="tela-login">

      <section className="imagem">
        <div className="texto-imagem">

          <strong>
            <h1>
              Organize seu <br />
              estoque <span>com</span> <br />
              <span>facilidade</span>
            </h1>
          </strong>

          <img src="/FotoTelai.jpeg" alt="Estoque" />

        </div>
      </section>

      <form onSubmit={fazerLogin}>

        <div className="mb-3">

          <h1>Bem-vindo</h1>
          <h2>Acesse sua conta para começar</h2>

          <br />

          <div className="mb-3">

            <label htmlFor="email" className="form-label">
              Email
            </label>

            <input
              type="email"
              className="form-control"
              id="email"
              placeholder="Digite seu email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

          </div>

          <br />

          <div className="mb-3">

            <label htmlFor="senha" className="form-label">
              Senha
            </label>

            <input
              type="password"
              className="form-control"
              id="senha"
              placeholder="Digite sua senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />

          </div>

        </div>

        {erro && (
          <p style={{ color: "red" }}>
            {erro}
          </p>
        )}

        <br />

        <button
          type="submit"
          className="btn"
          disabled={carregando}
        >
          {carregando ? "ENTRANDO..." : "ENTRAR"}
        </button>

        <br />
        <br />

        <p className="cadastro">
          Não tem uma conta?{" "}

          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onCadastro();
            }}
          >
            Cadastre-se aqui
          </a>
        </p>

      </form>

    </main>
  );
}

export default Telainicial;
