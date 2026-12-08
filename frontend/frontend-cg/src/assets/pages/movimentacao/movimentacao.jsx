
import { useEffect, useState } from "react";
import api from "../../../api";

function Movimentacao({ onVoltar }) {
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);

  const [editando, setEditando] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const usuario = JSON.parse(localStorage.getItem("usuario") || "null");
  const isAdmin = usuario?.tipo === "administrador";

  const [dados, setDados] = useState({
    tipo: "entrada",
    quantidade: "",
    data: "",
    descricao: "",
    produtoId: "",
    usuarioId: ""
  });

  function alterarCampo(event) {
    const { name, value } = event.target;

    setDados({
      ...dados,
      [name]: value
    });
  }

  async function carregarDados() {
    try {
      const [mov, prod] = await Promise.all([
        api.get("/movimentacao/listar"),
        api.get("/produtos/listar")
      ]);

      setMovimentacoes(mov.data);
      setProdutos(prod.data);

      if (isAdmin) {
        try {
          const usu = await api.get("/usuario/listar");
          setUsuarios(usu.data);
        } catch (erro) {
          console.error("Erro ao buscar usuários:", erro);
          alert(
            erro.response?.data?.mensagem ||
            "Não foi possível carregar os usuários."
          );
        }
      }

    } catch (erro) {
      console.error("Erro ao carregar dados:", erro);
      alert(
        erro.response?.data?.mensagem ||
        "Não foi possível carregar as movimentações."
      );
    } finally {
      setCarregando(false);
    }
  }

  function limparFormulario() {
    setDados({
      tipo: "entrada",
      quantidade: "",
      data: "",
      descricao: "",
      produtoId: "",
      usuarioId: ""
    });

    setEditando(null);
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

  function selecionarMovimentacao(mov) {
    if (!isAdmin) return;

    setDados({
      tipo: mov.tipo || "entrada",
      quantidade: mov.quantidade || "",
      data: mov.data ? String(mov.data).split("T")[0] : "",
      descricao: mov.descricao || "",
      produtoId: String(mov.produtoId || mov.produto?.id || ""),
      usuarioId: String(mov.usuarioId || mov.usuario?.id || "")
    });

    setEditando(mov.id);
    setMostrarFormulario(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function salvarMovimentacao(event) {
    event.preventDefault();

    if (editando !== null && !isAdmin) return;

    const usuarioResponsavel = isAdmin
      ? Number(dados.usuarioId)
      : Number(usuario?.id);

    if (!usuarioResponsavel) {
      alert("Não foi possível identificar o usuário responsável.");
      return;
    }

    const movimentacao = {
      tipo: dados.tipo,
      quantidade: Number(dados.quantidade),
      data: dados.data,
      descricao: dados.descricao,
      produtoId: Number(dados.produtoId),
      usuarioId: usuarioResponsavel
    };

    try {
      if (editando !== null) {
        await api.put(
          `/movimentacao/atualizar/${editando}`,
          movimentacao
        );

        alert("Movimentação atualizada com sucesso!");
      } else {
        await api.post(
          "/movimentacao/cadastrar",
          movimentacao
        );

        alert("Movimentação registrada com sucesso!");
      }

      fecharFormulario();
      await carregarDados();

    } catch (erro) {
      console.error("Erro ao salvar movimentação:", erro);

      alert(
        erro.response?.data?.mensagem ||
        erro.response?.data?.erro ||
        "Não foi possível salvar a movimentação."
      );
    }
  }

  async function excluirMovimentacao(id) {
    if (!isAdmin) return;

    if (!window.confirm("Deseja excluir esta movimentação?")) {
      return;
    }

    try {
      await api.delete(`/movimentacao/excluir/${id}`);

      alert("Movimentação excluída com sucesso!");
      await carregarDados();

    } catch (erro) {
      console.error("Erro ao excluir movimentação:", erro);

      alert(
        erro.response?.data?.mensagem ||
        "Não foi possível excluir a movimentação."
      );
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  return (
    <main className="container py-4">

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h1 className="fw-bold mb-1">Movimentações de Estoque</h1>
          <p className="text-muted mb-0">
            Gerenciamento das entradas e saídas de produtos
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
          Histórico de movimentações
        </h2>

        <button
          type="button"
          className="btn btn-primary"
          onClick={abrirCadastro}
        >
          + Registrar movimentação
        </button>
      </div>

      {mostrarFormulario && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">

            <h3 className="h5 fw-bold mb-3">
              {editando !== null
                ? "Editar movimentação"
                : "Registrar movimentação"}
            </h3>

            <form onSubmit={salvarMovimentacao}>
              <div className="row g-3">

                <div className="col-md-6">
                  <label className="form-label">
                    Tipo de movimentação
                  </label>

                  <select
                    name="tipo"
                    className="form-select"
                    value={dados.tipo}
                    onChange={alterarCampo}
                    required
                  >
                    <option value="entrada">Entrada</option>
                    <option value="saida">Saída</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Produto</label>

                  <select
                    name="produtoId"
                    className="form-select"
                    value={dados.produtoId}
                    onChange={alterarCampo}
                    required
                  >
                    <option value="">Selecione um produto</option>

                    {produtos.map((produto) => (
                      <option key={produto.id} value={produto.id}>
                        {produto.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Quantidade</label>

                  <input
                    type="number"
                    name="quantidade"
                    className="form-control"
                    min="1"
                    value={dados.quantidade}
                    onChange={alterarCampo}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Data</label>

                  <input
                    type="date"
                    name="data"
                    className="form-control"
                    value={dados.data}
                    onChange={alterarCampo}
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Descrição</label>

                  <input
                    type="text"
                    name="descricao"
                    className="form-control"
                    placeholder="Descrição da movimentação"
                    value={dados.descricao}
                    onChange={alterarCampo}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">
                    Usuário responsável
                  </label>

                  {isAdmin ? (
                    <select
                      name="usuarioId"
                      className="form-select"
                      value={dados.usuarioId}
                      onChange={alterarCampo}
                      required
                    >
                      <option value="">Selecione um usuário</option>

                      {usuarios.map((usu) => (
                        <option key={usu.id} value={usu.id}>
                          {usu.nome}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      className="form-control"
                      value={usuario?.nome || "Usuário logado"}
                      disabled
                    />
                  )}
                </div>

              </div>

              <div className="d-flex gap-2 flex-wrap mt-4">
                <button type="submit" className="btn btn-primary">
                  {editando !== null
                    ? "Salvar alterações"
                    : "Registrar movimentação"}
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
        <p className="text-muted">Carregando movimentações...</p>
      ) : movimentacoes.length === 0 ? (
        <div className="alert alert-info">
          Nenhuma movimentação cadastrada.
        </div>
      ) : (
        <div className="row g-3">
          {movimentacoes.map((mov) => (
            <div className="col-12 col-md-6 col-xl-4" key={mov.id}>
              <div className="card h-100 shadow-sm">

                <div className="card-body">
                  <h5 className="card-title fw-bold">
                    {mov.tipo === "entrada" ? "Entrada" : "Saída"}
                  </h5>

                  <hr />

                  <p className="mb-2">
                    <strong>Produto:</strong>{" "}
                    {mov.produto?.nome || "Não identificado"}
                  </p>

                  <p className="mb-2">
                    <strong>Quantidade:</strong> {mov.quantidade}
                  </p>

                  <p className="mb-2">
                    <strong>Data:</strong>{" "}
                    {mov.data
                      ? new Date(mov.data).toLocaleDateString("pt-BR")
                      : "Não informada"}
                  </p>

                  <p className="mb-2">
                    <strong>Descrição:</strong>{" "}
                    {mov.descricao || "Sem descrição"}
                  </p>

                  <p className="mb-0">
                    <strong>Responsável:</strong>{" "}
                    {mov.usuario?.nome || "Não identificado"}
                  </p>
                </div>

                {isAdmin && (
                  <div className="card-footer bg-white d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm flex-fill"
                      onClick={() => selecionarMovimentacao(mov)}
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm flex-fill"
                      onClick={() => excluirMovimentacao(mov.id)}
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

export default Movimentacao;
