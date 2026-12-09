
import { useState, useRef, useEffect } from "react";
import api from "../../../api";

function Produtos({ onVoltar }) {
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [produtoEditando, setProdutoEditando] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const usuario = JSON.parse(localStorage.getItem("usuario") || "null");

  const inputNomeRef = useRef(null);
  const inputDescricaoRef = useRef(null);
  const inputCategoriaRef = useRef(null);
  const inputQuantidadeRef = useRef(null);
  const inputPrecoRef = useRef(null);
  const inputDataEntradaRef = useRef(null);

  async function getProdutos() {
    try {
      const resposta = await api.get("/produtos/listar");
      setProdutos(resposta.data);
    } catch (erro) {
      console.error("Erro ao buscar produtos:", erro);
      alert(erro.response?.data?.mensagem || "Não foi possível carregar os produtos.");
    } finally {
      setCarregando(false);
    }
  }

  async function getCategorias() {
    try {
      const resposta = await api.get("/categoria/listar");
      setCategorias(resposta.data);
    } catch (erro) {
      console.error("Erro ao buscar categorias:", erro);
    }
  }

  function limparFormulario() {
    inputNomeRef.current.value = "";
    inputDescricaoRef.current.value = "";
    inputCategoriaRef.current.value = "";
    inputQuantidadeRef.current.value = "";
    inputPrecoRef.current.value = "";
    inputDataEntradaRef.current.value = "";

    setProdutoEditando(null);
    setMostrarFormulario(false);
  }

  function abrirCadastro() {
    setProdutoEditando(null);
    setMostrarFormulario(true);
  }

  function selecionarProduto(produto) {
    setProdutoEditando(produto.id);
    setMostrarFormulario(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    if (!mostrarFormulario || produtoEditando === null) return;
    const produto = produtos.find(p => p.id === produtoEditando);
    if (!produto || !inputNomeRef.current) return;
    inputNomeRef.current.value = produto.nome || "";
    inputDescricaoRef.current.value = produto.descricao || "";
    inputCategoriaRef.current.value = produto.categoriaId || "";
    inputQuantidadeRef.current.value = produto.quantidade ?? "";
    inputPrecoRef.current.value = produto.preco ?? "";
    inputDataEntradaRef.current.value = produto.dataentrada ? String(produto.dataentrada).split("T")[0] : "";
  }, [mostrarFormulario, produtoEditando, produtos, categorias]);

  async function salvarProduto(event) {
    event.preventDefault();

    const dados = {
      nome: inputNomeRef.current.value,
      descricao: inputDescricaoRef.current.value,
      categoriaId: Number(inputCategoriaRef.current.value),
      quantidade: Number(inputQuantidadeRef.current.value),
      preco: Number(inputPrecoRef.current.value),
      dataentrada: inputDataEntradaRef.current.value
    };

    try {
      if (produtoEditando !== null) {
        await api.put(
          `/produtos/atualizar/${produtoEditando}`,
          dados
        );

        alert("Produto atualizado com sucesso!");
      } else {
        await api.post("/produtos/cadastrar", dados);

        alert("Produto cadastrado com sucesso!");
      }

      limparFormulario();
      await getProdutos();

    } catch (erro) {
      console.error("Erro ao salvar produto:", erro);
      alert(erro.response?.data?.mensagem || "Não foi possível salvar o produto.");
    }
  }

  async function excluirProduto(id) {
    if (!window.confirm("Deseja realmente excluir este produto?")) {
      return;
    }

    try {
      await api.delete(`/produtos/excluir/${id}`);

      alert("Produto excluído com sucesso!");
      await getProdutos();

    } catch (erro) {
      console.error("Erro ao excluir produto:", erro);
      alert(erro.response?.data?.mensagem || "Não foi possível excluir o produto.");
    }
  }

  useEffect(() => {
    getProdutos();
    getCategorias();
  }, []);

  return (
    <div className="container py-4">

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h1 className="fw-bold mb-1">Produtos</h1>
          <p className="text-muted mb-0">
            Gerenciamento dos produtos cadastrados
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

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title fw-bold">
            {usuario?.nome || "Usuário"}
          </h5>
          <p className="text-muted mb-0">
            Perfil: {usuario?.tipo === "administrador" ? "Administrador" : "Funcionário"}
          </p>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h2 className="h4 fw-bold mb-0">Produtos cadastrados</h2>

        <button
          type="button"
          className="btn btn-primary"
          onClick={abrirCadastro}
        >
          + Cadastrar produto
        </button>
      </div>

      {mostrarFormulario && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <h3 className="h5 fw-bold mb-3">
              {produtoEditando !== null ? "Editar produto" : "Cadastrar produto"}
            </h3>

            <form onSubmit={salvarProduto}>
              <div className="row g-3">

                <div className="col-md-6">
                  <label className="form-label">Nome do produto</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Digite o nome"
                    ref={inputNomeRef}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Descrição</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Digite a descrição"
                    ref={inputDescricaoRef}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Categoria</label>
                  <select
                    className="form-select"
                    ref={inputCategoriaRef}
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>
                      Selecione uma categoria
                    </option>

                    {categorias.map((categoria) => (
                      <option key={categoria.id} value={categoria.id}>
                        {categoria.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Quantidade {produtos.find(p => p.id === produtoEditando)?.estoque ? "(gerenciada no Estoque)" : "(inicial)"}</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Digite a quantidade"
                    min="0"
                    ref={inputQuantidadeRef}
                    readOnly={!!produtos.find(p => p.id === produtoEditando)?.estoque}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Preço</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Digite o preço"
                    min="0"
                    step="0.01"
                    ref={inputPrecoRef}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Data de entrada</label>
                  <input
                    type="date"
                    className="form-control"
                    ref={inputDataEntradaRef}
                  />
                </div>

              </div>

              <div className="d-flex gap-2 mt-4 flex-wrap">
                <button type="submit" className="btn btn-primary">
                  {produtoEditando !== null ? "Salvar alterações" : "Cadastrar"}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={limparFormulario}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {carregando ? (
        <p className="text-muted">Carregando produtos...</p>
      ) : produtos.length === 0 ? (
        <div className="alert alert-info">
          Nenhum produto cadastrado.
        </div>
      ) : (
        <div className="row g-3">
          {produtos.map((produto) => (
            <div className="col-12 col-md-6 col-xl-4" key={produto.id}>
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title fw-bold">
                    {produto.nome}
                  </h5>

                  <p className="text-muted mb-3">
                    {produto.descricao || "Sem descrição"}
                  </p>

                  <hr />

                  <p className="mb-2">
                    <strong>Categoria:</strong>{" "}
                    {categorias.find(
                      (categoria) => Number(categoria.id) === Number(produto.categoriaId)
                    )?.nome || "Não informada"}
                  </p>

                  <p className="mb-2">
                    <strong>Quantidade:</strong> {produto.quantidade}
                  </p>

                  <p className="mb-2">
                    <strong>Preço:</strong>{" "}
                    {Number(produto.preco).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL"
                    })}
                  </p>

                  <p className="mb-0">
                    <strong>Data de entrada:</strong>{" "}
                    {produto.dataentrada
                      ? new Date(produto.dataentrada).toLocaleDateString(
                          "pt-BR",
                          { timeZone: "UTC" }
                        )
                      : "Não informada"}
                  </p>
                </div>

                <div className="card-footer bg-white d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm flex-fill"
                    onClick={() => selecionarProduto(produto)}
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm flex-fill"
                    onClick={() => excluirProduto(produto.id)}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default Produtos;
