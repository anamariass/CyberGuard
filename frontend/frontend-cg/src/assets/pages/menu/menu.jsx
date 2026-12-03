
import "./menu.css";

function Menu({
  usuario,
  onSair,
  onFornecedores,
  onEstoque,
  onProdutos,
  onCategoria,
  onUsuario,
  onMovimentacao
}) {
  // IDENTIFICAR O TIPO DE USUÁRIO
  const isAdmin = usuario?.tipo === "administrador";

  return (
    <main className="dashboard">

      <aside className="menu-lateral">

        <div className="logo">
          <div className="logo-icone">🛡️</div>
          <h1>CyberGuard</h1>
        </div>

        <nav className="navegacao">

          <button className="item-menu ativo">
            <span>🏠</span>
            Início
          </button>

          <button className="item-menu" onClick={onEstoque}>
            <span>📦</span>
            Estoque
          </button>

          <button className="item-menu" onClick={onProdutos}>
            <span>🖥️</span>
            Produtos
          </button>

          <button className="item-menu" onClick={onFornecedores}>
            <span>🚛</span>
            Fornecedores
          </button>

          <button className="item-menu" onClick={onCategoria}>
            <span>📁</span>
            Categorias
          </button>

          {/* SOMENTE ADMINISTRADOR */}
          {isAdmin && (
            <button className="item-menu" onClick={onUsuario}>
              <span>👥</span>
              Usuários
            </button>
          )}

          <button className="item-menu" onClick={onMovimentacao}>
            <span>🔄</span>
            Movimentações
          </button>

        </nav>

        <button className="item-menu sair" onClick={onSair}>
          <span>⏻</span>
          Sair
        </button>

      </aside>

      <section className="conteudo">

        <div className="cabecalho">

          <h2>
            Olá, {usuario?.nome || "bem-vinda"}!
          </h2>

          <p>
            Seja bem-vindo(a) ao seu painel do CyberGuard.
          </p>

          <p>
            Perfil: {isAdmin ? "Administrador" : "Funcionário"}
          </p>

        </div>

        <div className="cards">

          <div className="menu-card">
            <div className="icone-card">+</div>
            <h3>Criar estoque</h3>
            <button onClick={onEstoque}>Criar agora</button>
          </div>

          <div className="menu-card">
            <div className="icone-card">▥</div>
            <h3>Produtos</h3>
            <button onClick={onProdutos}>Ver produtos</button>
          </div>

          <div className="menu-card">
            <div className="icone-card">▣</div>
            <h3>Fornecedores</h3>
            <button onClick={onFornecedores}>Ver fornecedores</button>
          </div>

          <div className="menu-card">
            <div className="icone-card">📁</div>
            <h3>Categorias</h3>
            <button onClick={onCategoria}>Ver categorias</button>
          </div>

          {/* CARD DE USUÁRIOS SOMENTE PARA ADMINISTRADOR */}
          {isAdmin && (
            <div className="menu-card">
              <div className="icone-card">👥</div>
              <h3>Usuários</h3>
              <button onClick={onUsuario}>Ver usuários</button>
            </div>
          )}

          <div className="menu-card">
            <div className="icone-card">🔄</div>
            <h3>Movimentações</h3>
            <button onClick={onMovimentacao}>Ver movimentações</button>
          </div>

        </div>

      </section>

    </main>
  );
}

export default Menu;
