
import { useState } from "react";
import api from "../../../api";
import "./telainicial.css";

function Telainicial({ onEntrar, onCadastro }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  async function fazerLogin(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      const resposta = await api.post("/usuario/login", {
        email,
        senha
      });

      const dados = resposta.data;

      localStorage.setItem("token", dados.token);
      localStorage.setItem(
        "usuario",
        JSON.stringify(dados.usuario)
      );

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

      {/* LADO ESQUERDO */}
      <section className="imagem">

        <img
          src="/FotoTelai.jpeg"
          alt="Organização de estoque"
          className="imagem-fundo"
        />

        <div className="imagem-overlay"></div>

        <div className="texto-imagem">

          <div className="marca-login">
            <div className="logo-login">CG</div>

            <div>
              <h2>CyberGuard</h2>
              <p>Controle e segurança</p>
            </div>
          </div>

          <div className="mensagem-login">

            <h1>
              Organize seu
              <br />
              estoque com
              <br />
              <span>facilidade.</span>
            </h1>

            <p>
              Gerencie seus produtos, fornecedores
              e movimentações de forma simples e segura.
            </p>

            <div className="linha-decorativa"></div>

          </div>

          <span className="texto-rodape">
            CYBERGUARD • SISTEMA DE GERENCIAMENTO
          </span>

        </div>

      </section>

      {/* LADO DIREITO */}
      <section className="area-formulario">

        <form className="form-login" onSubmit={fazerLogin}>

          <div className="icone-bemvindo">
            CG
          </div>

          <h1>Bem-vindo!</h1>

          <p className="descricao-login">
            Acesse sua conta para começar
          </p>

          {/* EMAIL */}
          <div className="campo-login">

            <label htmlFor="email">
              Email
            </label>

            <input
              type="email"
              id="email"
              placeholder="Digite seu email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

          </div>

          {/* SENHA */}
          <div className="campo-login">

            <label htmlFor="senha">
              Senha
            </label>

            <div className="campo-senha">

              <input
                type={mostrarSenha ? "text" : "password"}
                id="senha"
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
              />

              <button
                type="button"
                className="mostrar-senha"
                onClick={() => setMostrarSenha(!mostrarSenha)}
              >
                {mostrarSenha ? "Ocultar" : "Mostrar"}
              </button>

            </div>

          </div>

          {/* ERRO */}
          {erro && (
            <p className="mensagem-erro">
              {erro}
            </p>
          )}

          {/* BOTÃO ENTRAR */}
          <button
            type="submit"
            className="botao-entrar"
            disabled={carregando}
          >
            {carregando ? "ENTRANDO..." : "ENTRAR →"}
          </button>

          <div className="divisor-login">
            <span></span>
            ou
            <span></span>
          </div>

          {/* CADASTRO */}
          <p className="cadastro">
            Não tem uma conta?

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

          <p className="seguranca-login">
            Seus dados estão protegidos
          </p>

        </form>

      </section>

    </main>
  );
}

export default Telainicial;
