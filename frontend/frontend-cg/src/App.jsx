
import { useState } from "react";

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

  function handleEntrar(usuario) {
    setUsuarioLogado(usuario);
    setPagina("menu");
  }

  function handleSair() {
    setUsuarioLogado(null);
    setPagina("login");
  }

  function handleVoltar() {
    setPagina("menu");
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
          onUsuario={() => setPagina("usuario")}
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
        <Usuario onVoltar={handleVoltar} />
      )}

      {pagina === "movimentacao" && (
        <Movimentacao onVoltar={handleVoltar} />
      )}
    </>
  );
}

export default App;
