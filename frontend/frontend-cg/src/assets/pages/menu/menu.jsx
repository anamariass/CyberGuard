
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
  const isAdmin = usuario?.tipo === "administrador";

  const cards = [
    {
      titulo: "Criar estoque",
      icone: "📦",
      botao: "Criar agora",
      acao: onEstoque
    },
    {
      titulo: "Produtos",
      icone: "🖥️",
      botao: "Ver produtos",
      acao: onProdutos
    },
    {
      titulo: "Fornecedores",
      icone: "🚛",
      botao: "Ver fornecedores",
      acao: onFornecedores
    },
    {
      titulo: "Categorias",
      icone: "📁",
      botao: "Ver categorias",
      acao: onCategoria
    },
    {
      titulo: "Usuários",
      icone: "👥",
      botao: "Ver usuários",
      acao: onUsuario,
      admin: true
    },
    {
      titulo: "Movimentações",
      icone: "🔄",
      botao: "Ver movimentações",
      acao: onMovimentacao
    }
  ];

  return (
    <main className="dashboard">

      {/* MENU LATERAL */}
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

        {/* INFORMAÇÕES DO USUÁRIO E SAIR */}
        <div className="usuario-resumo">
          <div className="avatar-usuario">
            {usuario?.nome?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div>
            <strong>{usuario?.nome || "Usuário"}</strong>
            <span>{isAdmin ? "Administrador" : "Funcionário"}</span>
          </div>
        </div>

        <button className="item-menu sair" onClick={onSair}>
          <span>⏻</span>
          Sair da conta
        </button>

      </aside>

      {/* CONTEÚDO PRINCIPAL */}
      <section className="conteudo">

        <header className="cabecalho">

          <div>
            <p className="subtitulo">PAINEL DE CONTROLE</p>

            <h2>
              Olá, {usuario?.nome || "bem-vinda"}!
            </h2>

            <p>
              Seja bem-vindo(a) ao seu painel do CyberGuard.
            </p>

            <p>
              Perfil: {isAdmin ? "Administrador" : " Funcionário"}
            </p>
          </div>

         

        </header>

        {/* TÍTULO DOS CARDS */}
        <div className="titulo-secao">
          <h3>Acesso rápido</h3>
          <p>Escolha uma opção para continuar.</p>
        </div>

        {/* CARDS */}
        <div className="cards">

          {cards
            .filter(card => !card.admin || isAdmin)
            .map(card => (
              <div className="menu-card" key={card.titulo}>

                <div className="icone-card">
                  {card.icone}
                </div>

                <h3>{card.titulo}</h3>

                <button onClick={card.acao}>
                  {card.botao}
                </button>

              </div>
            ))}

        </div>

      </section>

    </main>
  );
}

export default Menu;
