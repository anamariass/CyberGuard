
import { useEffect, useState } from "react";
import api from "../../../api";
import "./usuario.css";

function Usuario({ onVoltar }) {
  const [usuarios, setUsuarios] = useState([]);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const usuarioLogado = JSON.parse(
    localStorage.getItem("usuario") || "null"
  );

  const isAdmin = usuarioLogado?.tipo === "administrador";

  const [dados, setDados] = useState({
    nome: "",
    email: "",
    senha: "",
    tipo: "funcionario"
  });

  async function getUsuarios() {
    try {
      const resposta = await api.get("/usuario/listar");
      setUsuarios(resposta.data);
    } catch (erro) {
      console.error("Erro ao buscar usuários:", erro);
      alert("Não foi possível carregar os usuários.");
    }
  }

  function limparFormulario() {
    setDados({
      nome: "",
      email: "",
      senha: "",
      tipo: "funcionario"
    });

    setUsuarioEditando(null);
    setMostrarFormulario(false);
  }

  function alterarCampo(event) {
    const { name, value } = event.target;

    setDados({
      ...dados,
      [name]: value
    });
  }

  function abrirCadastro() {
    limparFormulario();
    setMostrarFormulario(true);
  }

  function editarUsuario(usuario) {
    setDados({
      nome: usuario.nome,
      email: usuario.email,
      senha: "",
      tipo: usuario.tipo
    });

    setUsuarioEditando(usuario.id);
    setMostrarFormulario(true);
  }

  async function salvarUsuario(event) {
    event.preventDefault();

    if (!isAdmin) return;

    try {
      const usuario = {
        nome: dados.nome,
        email: dados.email,
        tipo: dados.tipo
      };

      if (dados.senha) {
        usuario.senha = dados.senha;
      }

      if (usuarioEditando !== null) {
        await api.put(
          `/usuario/atualizar/${usuarioEditando}`,
          usuario
        );

        alert("Usuário atualizado com sucesso!");
      } else {
        usuario.senha = dados.senha;

        await api.post("/usuario/cadastrar", usuario);

        alert("Usuário cadastrado com sucesso!");
      }

      await getUsuarios();
      limparFormulario();

    } catch (erro) {
      console.error("Erro ao salvar usuário:", erro);

      alert(
        erro.response?.data?.mensagem ||
        "Não foi possível salvar o usuário."
      );
    }
  }

  async function excluirUsuario(id) {
    if (!isAdmin) return;

    if (!window.confirm("Deseja excluir este usuário?")) return;

    try {
      await api.delete(`/usuario/excluir/${id}`);

      alert("Usuário excluído com sucesso!");

      await getUsuarios();

    } catch (erro) {
      console.error("Erro ao excluir usuário:", erro);

      alert(
        erro.response?.data?.mensagem ||
        "Não foi possível excluir o usuário."
      );
    }
  }

  useEffect(() => {
    getUsuarios();
  }, []);

  return (
    <main className="container py-4 usuario-container">

      {/* CABEÇALHO */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h1 className="fw-bold mb-1">Usuários</h1>
          <p className="text-muted mb-0">
            Gerencie os usuários cadastrados no sistema.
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

      {/* ÁREA DE CADASTRO */}
      {isAdmin && (
        <div className="card shadow-sm mb-4">
          <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <h2 className="h5 fw-bold mb-1">
                Gerenciamento de usuários
              </h2>
              <p className="text-muted mb-0">
                Cadastre e gerencie os acessos ao sistema.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={abrirCadastro}
            >
              + Cadastrar usuário
            </button>
          </div>
        </div>
      )}

      {/* FORMULÁRIO */}
      {isAdmin && mostrarFormulario && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <h2 className="h5 fw-bold mb-4">
              {usuarioEditando !== null
                ? "Editar usuário"
                : "Cadastrar usuário"}
            </h2>

            <form onSubmit={salvarUsuario}>
              <div className="row g-3">

                <div className="col-md-6">
                  <label className="form-label">Nome</label>
                  <input
                    type="text"
                    className="form-control"
                    name="nome"
                    value={dados.nome}
                    onChange={alterarCampo}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">E-mail</label>
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={dados.email}
                    onChange={alterarCampo}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    {usuarioEditando !== null
                      ? "Nova senha (opcional)"
                      : "Senha"}
                  </label>

                  <input
                    type="password"
                    className="form-control"
                    name="senha"
                    value={dados.senha}
                    onChange={alterarCampo}
                    required={usuarioEditando === null}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Tipo de usuário
                  </label>

                  <select
                    className="form-select"
                    name="tipo"
                    value={dados.tipo}
                    onChange={alterarCampo}
                  >
                    <option value="funcionario">Funcionário</option>
                    <option value="administrador">Administrador</option>
                  </select>
                </div>

              </div>

              <div className="d-flex gap-2 flex-wrap mt-4">
                <button type="submit" className="btn btn-primary">
                  {usuarioEditando !== null
                    ? "Salvar alterações"
                    : "Cadastrar usuário"}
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

      {/* LISTAGEM */}
      <section>
        <div className="mb-3">
          <h2 className="h4 fw-bold mb-0">
            Usuários cadastrados
          </h2>
        </div>

        {usuarios.length === 0 ? (
          <div className="card shadow-sm">
            <div className="card-body text-center text-muted">
              Nenhum usuário cadastrado.
            </div>
          </div>
        ) : (
          <div className="row g-3">
            {usuarios.map((usuario) => (
              <div
                className="col-12 col-md-6 col-xl-4"
                key={usuario.id}
              >
                <div className="card h-100 shadow-sm">
                  <div className="card-body">
                    <h3 className="h5 fw-bold mb-3">
                      {usuario.nome}
                    </h3>

                    <p className="mb-2">
                      <strong>E-mail:</strong> {usuario.email}
                    </p>

                    <p className="mb-0">
                      <strong>Tipo:</strong>{" "}
                      {usuario.tipo === "administrador"
                        ? "Administrador"
                        : "Funcionário"}
                    </p>
                  </div>

                  {isAdmin && (
                    <div className="card-footer bg-white d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm flex-fill"
                        onClick={() => editarUsuario(usuario)}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm flex-fill"
                        onClick={() => excluirUsuario(usuario.id)}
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
      </section>

    </main>
  );
}

export default Usuario;
