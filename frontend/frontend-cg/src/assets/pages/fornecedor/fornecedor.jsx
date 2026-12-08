
import { useEffect, useState } from "react";
import api from "../../../api";

function Fornecedor({ onVoltar }) {
  const [fornecedores, setFornecedores] = useState([]);
  const [editId, setEditId] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const usuario = JSON.parse(localStorage.getItem("usuario") || "null");
  const isAdmin = usuario?.tipo === "administrador";

  const [dados, setDados] = useState({
    nome: "",
    cnpj: "",
    telefone: "",
    email: "",
    endereco: ""
  });

  function alterarCampo(event) {
    const { name, value } = event.target;

    setDados({
      ...dados,
      [name]: value
    });
  }

  async function carregarFornecedores() {
    try {
      const resposta = await api.get("/fornecedor/listar");
      setFornecedores(resposta.data);
    } catch (erro) {
      console.error("Erro ao buscar fornecedores:", erro);
      alert(
        erro.response?.data?.mensagem ||
        "Não foi possível carregar os fornecedores."
      );
    } finally {
      setCarregando(false);
    }
  }

  function limparFormulario() {
    setDados({
      nome: "",
      cnpj: "",
      telefone: "",
      email: "",
      endereco: ""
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

  function selecionarFornecedor(fornecedor) {
    setDados({
      nome: fornecedor.nome || "",
      cnpj: fornecedor.cnpj || "",
      telefone: fornecedor.telefone || "",
      email: fornecedor.email || "",
      endereco: fornecedor.endereco || ""
    });

    setEditId(fornecedor.id);
    setMostrarFormulario(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function salvarFornecedor(event) {
    event.preventDefault();

    if (!isAdmin) return;

    try {
      if (editId !== null) {
        await api.put(`/fornecedor/atualizar/${editId}`, dados);
        alert("Fornecedor atualizado com sucesso!");
      } else {
        await api.post("/fornecedor/cadastrar", dados);
        alert("Fornecedor cadastrado com sucesso!");
      }

      fecharFormulario();
      await carregarFornecedores();

    } catch (erro) {
      console.error("Erro ao salvar fornecedor:", erro);
      alert(
        erro.response?.data?.mensagem ||
        "Não foi possível salvar o fornecedor."
      );
    }
  }

  async function excluirFornecedor(id, nome) {
    if (!isAdmin) return;

    if (!window.confirm(`Deseja realmente excluir o fornecedor ${nome}?`)) {
      return;
    }

    try {
      await api.delete(`/fornecedor/excluir/${id}`);
      alert("Fornecedor excluído com sucesso!");
      await carregarFornecedores();

    } catch (erro) {
      console.error("Erro ao excluir fornecedor:", erro);
      alert(
        erro.response?.data?.mensagem ||
        "Não foi possível excluir o fornecedor."
      );
    }
  }

  useEffect(() => {
    carregarFornecedores();
  }, []);

  return (
    <main className="container py-4">

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h1 className="fw-bold mb-1">Fornecedores</h1>
          <p className="text-muted mb-0">
            Gerenciamento dos fornecedores cadastrados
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
          Fornecedores cadastrados
        </h2>

        {isAdmin && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={abrirCadastro}
          >
            + Cadastrar fornecedor
          </button>
        )}
      </div>

      {mostrarFormulario && isAdmin && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">

            <h3 className="h5 fw-bold mb-3">
              {editId !== null ? "Editar fornecedor" : "Cadastrar fornecedor"}
            </h3>

            <form onSubmit={salvarFornecedor}>
              <div className="row g-3">

                <div className="col-md-6">
                  <label className="form-label">Nome</label>
                  <input
                    type="text"
                    name="nome"
                    className="form-control"
                    placeholder="Nome do fornecedor"
                    value={dados.nome}
                    onChange={alterarCampo}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">CNPJ</label>
                  <input
                    type="text"
                    name="cnpj"
                    className="form-control"
                    placeholder="Digite o CNPJ"
                    value={dados.cnpj}
                    onChange={alterarCampo}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Telefone</label>
                  <input
                    type="tel"
                    name="telefone"
                    className="form-control"
                    placeholder="Digite o telefone"
                    value={dados.telefone}
                    onChange={alterarCampo}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">E-mail</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="Digite o e-mail"
                    value={dados.email}
                    onChange={alterarCampo}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Endereço</label>
                  <input
                    type="text"
                    name="endereco"
                    className="form-control"
                    placeholder="Digite o endereço"
                    value={dados.endereco}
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
        <p className="text-muted">Carregando fornecedores...</p>
      ) : fornecedores.length === 0 ? (
        <div className="alert alert-info">
          Nenhum fornecedor cadastrado.
        </div>
      ) : (
        <div className="row g-3">
          {fornecedores.map((fornecedor) => (
            <div className="col-12 col-md-6 col-xl-4" key={fornecedor.id}>
              <div className="card h-100 shadow-sm">

                <div className="card-body">
                  <h5 className="card-title fw-bold">
                    {fornecedor.nome}
                  </h5>

                  <hr />

                  <p className="mb-2">
                    <strong>CNPJ:</strong> {fornecedor.cnpj}
                  </p>

                  <p className="mb-2">
                    <strong>Telefone:</strong>{" "}
                    {fornecedor.telefone || "Não informado"}
                  </p>

                  <p className="mb-2">
                    <strong>E-mail:</strong>{" "}
                    {fornecedor.email || "Não informado"}
                  </p>

                  <p className="mb-0">
                    <strong>Endereço:</strong>{" "}
                    {fornecedor.endereco || "Não informado"}
                  </p>
                </div>

                {isAdmin && (
                  <div className="card-footer bg-white d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm flex-fill"
                      onClick={() => selecionarFornecedor(fornecedor)}
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm flex-fill"
                      onClick={() =>
                        excluirFornecedor(fornecedor.id, fornecedor.nome)
                      }
                    >
                      Excluir
                    </button>
                  </div>
                )}

              </div>
            </div>
          ))}
        </div>
      )}

    </main>
  );
}

export default Fornecedor;
