
import { useEffect, useState } from "react";
import api from "../../../api";

function Categoria({ onVoltar }) {
  const [categorias, setCategorias] = useState([]);
  const [editId, setEditId] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const usuario = JSON.parse(localStorage.getItem("usuario") || "null");
  const isAdmin = usuario?.tipo === "administrador";

  const [dados, setDados] = useState({
    nome: "",
    descricao: ""
  });

  function alterarCampo(event) {
    const { name, value } = event.target;

    setDados({
      ...dados,
      [name]: value
    });
  }

  async function getCategorias() {
    try {
      const resposta = await api.get("/categoria/listar");
      setCategorias(resposta.data);
    } catch (erro) {
      console.error("Erro ao buscar categorias:", erro);
      alert(
        erro.response?.data?.mensagem ||
        "Não foi possível carregar as categorias."
      );
    } finally {
      setCarregando(false);
    }
  }

  function limparFormulario() {
    setDados({
      nome: "",
      descricao: ""
    });

    setEditId(null);
  }

  function abrirCadastro() {
    limparFormulario();
    setMostrarFormulario(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function fecharFormulario() {
    limparFormulario();
    setMostrarFormulario(false);
  }

  function editarCategoria(categoria) {
    setDados({
      nome: categoria.nome || "",
      descricao: categoria.descricao || ""
    });

    setEditId(categoria.id);
    setMostrarFormulario(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function salvarCategoria(event) {
    event.preventDefault();

    console.log("Dados enviados:", dados);
    console.log("Usuário administrador:", isAdmin);

    if (editId === null && !isAdmin) {
        alert("Apenas administradores podem cadastrar categorias.");
        return;
    }

    try {
        if (editId !== null) {
            const resposta = await api.put(
                `/categoria/atualizar/${editId}`,
                dados
            );
            console.log("Resposta da edição:", resposta.data);
            alert("Categoria atualizada com sucesso!");
        } else {
            const resposta = await api.post(
                "/categoria/cadastrar",
                dados
            );
            console.log("Resposta do cadastro:", resposta.data);
            alert("Categoria cadastrada com sucesso!");
        }

        fecharFormulario();
        await getCategorias();

    } catch (erro) {
        console.error("ERRO COMPLETO:", erro.response || erro);

        alert(
            erro.response?.data?.mensagem ||
            erro.response?.data?.erro ||
            "Erro ao salvar categoria. Verifique o console."
        );
    }
}

  async function excluirCategoria(id, nome) {
    if (!isAdmin) return;

    if (!window.confirm(`Deseja excluir a categoria ${nome}?`)) {
      return;
    }

    try {
      await api.delete(`/categoria/excluir/${id}`);
      alert("Categoria excluída com sucesso!");
      await getCategorias();

    } catch (erro) {
      console.error("Erro ao excluir categoria:", erro);
      alert(
        erro.response?.data?.mensagem ||
        "Não foi possível excluir a categoria."
      );
    }
  }

  useEffect(() => {
    getCategorias();
  }, []);

  return (
    <main className="container py-4">

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h1 className="fw-bold mb-1">Categorias</h1>
          <p className="text-muted mb-0">
            Gerenciamento das categorias cadastradas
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
          <h5 className="fw-bold mb-1">
            {usuario?.nome || "Usuário"}
          </h5>

          <p className="text-muted mb-0">
            Perfil: {isAdmin ? "Administrador" : "Funcionário"}
          </p>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h2 className="h4 fw-bold mb-0">
          Categorias cadastradas
        </h2>

        {isAdmin && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={abrirCadastro}
          >
            + Cadastrar categoria
          </button>
        )}
      </div>

      {mostrarFormulario && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">

            <h3 className="h5 fw-bold mb-3">
              {editId !== null ? "Editar categoria" : "Cadastrar categoria"}
            </h3>

            <form onSubmit={salvarCategoria}>
              <div className="row g-3">

                <div className="col-md-6">
                  <label className="form-label">Nome</label>

                  <input
                    type="text"
                    name="nome"
                    className="form-control"
                    placeholder="Nome da categoria"
                    value={dados.nome}
                    onChange={alterarCampo}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Descrição</label>

                  <input
                    type="text"
                    name="descricao"
                    className="form-control"
                    placeholder="Descrição da categoria"
                    value={dados.descricao}
                    onChange={alterarCampo}
                  />
                </div>

              </div>

              <div className="d-flex gap-2 flex-wrap mt-4">
                <button type="submit" className="btn btn-primary">
                  {editId !== null ? "Salvar alterações" : "Cadastrar"}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={fecharFormulario}
                >
                  Cancelar
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {carregando ? (
        <p className="text-muted">Carregando categorias...</p>
      ) : categorias.length === 0 ? (
        <div className="alert alert-info">
          Nenhuma categoria cadastrada.
        </div>
      ) : (
        <div className="row g-3">
          {categorias.map((categoria) => (
            <div className="col-12 col-md-6 col-xl-4" key={categoria.id}>
              <div className="card h-100 shadow-sm">

                <div className="card-body">
                  <h5 className="card-title fw-bold">
                    {categoria.nome}
                  </h5>

                  <hr />

                  <p className="mb-0">
                    <strong>Descrição:</strong>{" "}
                    {categoria.descricao || "Sem descrição"}
                  </p>
                </div>

                <div className="card-footer bg-white d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm flex-fill"
                    onClick={() => editarCategoria(categoria)}
                  >
                    Editar
                  </button>

                  {isAdmin && (
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm flex-fill"
                      onClick={() =>
                        excluirCategoria(categoria.id, categoria.nome)
                      }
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

    </main>
  );
}

export default Categoria;
