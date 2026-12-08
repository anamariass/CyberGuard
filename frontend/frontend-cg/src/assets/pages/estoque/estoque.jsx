
import { useState, useEffect } from "react";
import api from "../../../api";

function Estoque({ onVoltar }) {
  const [estoque, setEstoque] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editando, setEditando] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const usuario = JSON.parse(localStorage.getItem("usuario") || "null");
  const isAdmin = usuario?.tipo === "administrador";

  const [formulario, setFormulario] = useState({
    id: "",
    nome: "",
    categoria: "",
    quantidade: "",
    preco_unitario: ""
  });

  // CARREGAR ESTOQUE
  async function carregarEstoque() {
    try {
      setErro("");
      const resposta = await api.get("/estoque/listar");
      setEstoque(Array.isArray(resposta.data) ? resposta.data : []);
    } catch (erro) {
      console.error("Erro ao carregar estoque:", erro);
      setErro(
        erro.response?.data?.mensagem ||
        "Não foi possível carregar o estoque."
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarEstoque();
  }, []);

  // ALTERAR CAMPOS
  function handleChange(e) {
    const { name, value } = e.target;

    setFormulario({
      ...formulario,
      [name]: value
    });
  }

  // LIMPAR FORMULÁRIO
  function limparFormulario() {
    setFormulario({
      id: "",
      nome: "",
      categoria: "",
      quantidade: "",
      preco_unitario: ""
    });

    setEditando(false);
  }

  // ABRIR CADASTRO
  function abrirCadastro() {
    limparFormulario();
    setMostrarFormulario(true);
  }

  // EDITAR PRODUTO
  function editarProduto(produto) {
    setFormulario({
      id: produto.id,
      nome: produto.nome,
      categoria: produto.categoria,
      quantidade: produto.quantidade,
      preco_unitario: produto.preco_unitario
    });

    setEditando(true);
    setMostrarFormulario(true);
  }

  // CADASTRAR OU ATUALIZAR
  async function salvarProduto(e) {
    e.preventDefault();

    try {
      const dados = {
        nome: formulario.nome,
        categoria: formulario.categoria,
        quantidade: Number(formulario.quantidade),
        preco_unitario: Number(formulario.preco_unitario)
      };

      if (editando) {
        await api.put(
          `/estoque/atualizar/${formulario.id}`,
          dados
        );

        alert("Produto atualizado com sucesso!");
      } else {
        await api.post("/estoque/cadastrar", {
          id: Number(formulario.id),
          ...dados
        });

        alert("Produto cadastrado com sucesso!");
      }

      limparFormulario();
      setMostrarFormulario(false);
      await carregarEstoque();

    } catch (erro) {
      console.error("Erro ao salvar produto:", erro);

      alert(
        erro.response?.data?.mensagem ||
        "Não foi possível salvar o produto."
      );
    }
  }

  // EXCLUIR PRODUTO
  async function excluirProduto(id) {
    if (!isAdmin) return;

    const confirmar = window.confirm(
      "Deseja realmente excluir este produto?"
    );

    if (!confirmar) return;

    try {
      await api.delete(`/estoque/excluir/${id}`);

      alert("Produto excluído com sucesso!");
      await carregarEstoque();

    } catch (erro) {
      console.error("Erro ao excluir produto:", erro);

      alert(
        erro.response?.data?.mensagem ||
        "Não foi possível excluir o produto."
      );
    }
  }

  return (
    <main className="container py-4">

      {/* CABEÇALHO */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h1 className="fw-bold mb-1">Controle de Estoque</h1>
          <p className="text-muted mb-0">
            Consulte e gerencie os produtos cadastrados.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={onVoltar}
        >
          ← Voltar ao menu
        </button>
      </div>

      {/* CADASTRO */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <h2 className="h5 fw-bold mb-1">Gerenciamento de estoque</h2>
            <p className="text-muted mb-0">
              Cadastre e acompanhe os produtos.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={abrirCadastro}
          >
            + Cadastrar produto
          </button>
        </div>
      </div>

      {/* FORMULÁRIO */}
      {mostrarFormulario && (
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <h2 className="h5 fw-bold mb-4">
              {editando ? "Editar produto" : "Cadastrar produto"}
            </h2>

            <form onSubmit={salvarProduto}>
              <div className="row g-3">

                <div className="col-md-2">
                  <label className="form-label">ID</label>
                  <input
                    type="number"
                    name="id"
                    className="form-control"
                    value={formulario.id}
                    onChange={handleChange}
                    disabled={editando}
                    required
                  />
                </div>

                <div className="col-md-5">
                  <label className="form-label">Nome do produto</label>
                  <input
                    type="text"
                    name="nome"
                    className="form-control"
                    value={formulario.nome}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-5">
                  <label className="form-label">Categoria</label>
                  <input
                    type="text"
                    name="categoria"
                    className="form-control"
                    value={formulario.categoria}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Quantidade</label>
                  <input
                    type="number"
                    min="0"
                    name="quantidade"
                    className="form-control"
                    value={formulario.quantidade}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Preço unitário (R$)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="preco_unitario"
                    className="form-control"
                    value={formulario.preco_unitario}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              <div className="d-flex gap-2 mt-4">
                <button type="submit" className="btn btn-primary">
                  {editando ? "Salvar alterações" : "Cadastrar produto"}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    limparFormulario();
                    setMostrarFormulario(false);
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ERRO */}
      {erro && (
        <div className="alert alert-danger">
          {erro}
          <button
            type="button"
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={carregarEstoque}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* LISTAGEM */}
      <section>
        <h2 className="h4 fw-bold mb-3">Produtos em estoque</h2>

        {carregando ? (
          <div className="text-center py-4">
            <div className="spinner-border text-primary" role="status" />
            <p className="text-muted mt-2">Carregando estoque...</p>
          </div>
        ) : estoque.length === 0 ? (
          <div className="card shadow-sm border-0">
            <div className="card-body text-center py-5">
              <h5>Nenhum produto encontrado</h5>
              <p className="text-muted mb-0">
                Ainda não existem produtos cadastrados no estoque.
              </p>
            </div>
          </div>
        ) : (
          <div className="row g-3">
            {estoque.map((produto) => (
              <div className="col-12 col-md-6 col-xl-4" key={produto.id}>
                <div className="card h-100 shadow-sm border-0">
                  <div className="card-body">
                    <h3 className="h5 fw-bold mb-3">
                      {produto.nome}
                    </h3>

                    <p className="mb-2">
                      <strong>ID:</strong> {produto.id}
                    </p>

                    <p className="mb-2">
                      <strong>Categoria:</strong> {produto.categoria}
                    </p>

                    <p className="mb-2">
                      <strong>Quantidade:</strong> {produto.quantidade}
                    </p>

                    <p className="mb-0">
                      <strong>Preço unitário:</strong>{" "}
                      {Number(produto.preco_unitario).toLocaleString(
                        "pt-BR",
                        {
                          style: "currency",
                          currency: "BRL"
                        }
                      )}
                    </p>
                  </div>

                  <div className="card-footer bg-white d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm flex-fill"
                      onClick={() => editarProduto(produto)}
                    >
                      Editar
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm flex-fill"
                        onClick={() => excluirProduto(produto.id)}
                      >
                        Excluir
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </main>
  );
}

export default Estoque;
