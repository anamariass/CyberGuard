
import { useState, useEffect } from "react";
import api from "./api";

import Telainicial from "./assets/pages/telainicial/telainicial";
import Cadastro from "./assets/pages/cadastro/cadastro";
import Menu from "./assets/pages/menu/menu";
import Estoque from "./assets/pages/estoque/estoque";
import Fornecedor from "./assets/pages/fornecedor/fornecedor";
import Produtos from "./assets/pages/produtos/produtos";
import Categoria from "./assets/pages/categoria/categoria";
import Usuario from "./assets/pages/usuario/usuario";
import Movimentacao from "./assets/pages/movimentacao/movimentacao";

function App() {
  const [pagina, setPagina] = useState("login");
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [carregando, setCarregando] = useState(true);

  const isAdmin = usuarioLogado?.tipo === "administrador";

  // RECUPERAR USUÁRIO DA SESSÃO
  useEffect(() => {
    async function verificarSessao() {
      try {
        const resposta = await api.get("/usuario/me");
        const usuario = resposta.data.usuario;

        setUsuarioLogado(usuario);
        localStorage.setItem("usuario", JSON.stringify(usuario));
        setPagina("menu");

      } catch (erro) {
        setUsuarioLogado(null);
        localStorage.removeItem("usuario");
        setPagina("login");

      } finally {
        setCarregando(false);
      }
    }

    verificarSessao();
  }, []);

  // ENTRAR NO SISTEMA
  function handleEntrar(usuario) {
    setUsuarioLogado(usuario);
    localStorage.setItem("usuario", JSON.stringify(usuario));
    setPagina("menu");
  }

  // SAIR DA CONTA
  async function handleSair() {
    try {
      await api.post("/usuario/logout");

      setUsuarioLogado(null);
      localStorage.removeItem("usuario");
      setPagina("login");

    } catch (erro) {
      console.error("Erro ao sair:", erro);
      alert("Não foi possível encerrar a sessão.");
    }
  }

  // VOLTAR AO MENU
  function handleVoltar() {
    setPagina("menu");
  }

  if (carregando) {
    return <p>Verificando sessão...</p>;
  }

  return (
    <>
      {pagina === "login" && (
        <Telainicial
          onEntrar={handleEntrar}
          onCadastro={() => setPagina("cadastro")}
        />
      )}

      {pagina === "cadastro" && (
        <Cadastro
          onVoltar={() => setPagina("login")}
          onCadastrar={() => setPagina("login")}
        />
      )}

      {pagina === "menu" && (
        <Menu
          usuario={usuarioLogado}
          onSair={handleSair}
          onFornecedores={() => setPagina("fornecedor")}
          onEstoque={() => setPagina("estoque")}
          onProdutos={() => setPagina("produtos")}
          onCategoria={() => setPagina("categoria")}
          onUsuario={() => {
            if (isAdmin) {
              setPagina("usuario");
            }
          }}
          onMovimentacao={() => setPagina("movimentacao")}
        />
      )}

      {pagina === "fornecedor" && (
        <Fornecedor onVoltar={handleVoltar} />
      )}

      {pagina === "estoque" && (
        <Estoque onVoltar={handleVoltar} />
      )}

      {pagina === "produtos" && (
        <Produtos onVoltar={handleVoltar} />
      )}

      {pagina === "categoria" && (
        <Categoria onVoltar={handleVoltar} />
      )}

      {pagina === "usuario" && (
        isAdmin ? (
          <Usuario onVoltar={handleVoltar} />
        ) : (
          <div className="container mt-4">
            <h2>Acesso negado!</h2>
            <p>Somente administradores podem gerenciar usuários.</p>
            <button
              className="btn btn-primary"
              onClick={handleVoltar}
            >
              Voltar ao menu
            </button>
          </div>
        )
      )}

      {pagina === "movimentacao" && (
        <Movimentacao onVoltar={handleVoltar} />
      )}
    </>
  );
}

export default App;
