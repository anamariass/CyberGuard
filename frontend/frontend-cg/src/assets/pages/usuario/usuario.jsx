
import { useEffect, useRef, useState } from "react";
import api from "../../../api";
import "./usuario.css";

function Usuario({ onVoltar }) {
  const [usuarios, setUsuarios] = useState([]);
  const [usuarioEditando, setUsuarioEditando] = useState(null);

  const nomeRef = useRef();
  const emailRef = useRef();
  const senhaRef = useRef();
  const tipoRef = useRef();

  async function getUsuarios() {
    try {
      const resposta = await api.get("/usuario/listar");
      setUsuarios(resposta.data);
    } catch (erro) {
      console.error("Erro ao buscar usuários:", erro);
    }
  }

  function limparFormulario() {
    nomeRef.current.value = "";
    emailRef.current.value = "";
    senhaRef.current.value = "";
    tipoRef.current.value = "funcionario";
    setUsuarioEditando(null);
  }

  async function salvarUsuario(event) {
    event.preventDefault();

    const dados = {
      nome: nomeRef.current.value,
      email: emailRef.current.value,
      senha: senhaRef.current.value,
      tipo: tipoRef.current.value
    };

    try {
      if (usuarioEditando !== null) {
        await api.put(`/usuario/atualizar/${usuarioEditando}`, dados);
      } else {
        await api.post("/usuario/cadastrar", dados);
      }

      await getUsuarios();
      limparFormulario();

    } catch (erro) {
      console.error("Erro ao salvar usuário:", erro);
    }
  }

  function editarUsuario(usuario) {
    nomeRef.current.value = usuario.nome;
    emailRef.current.value = usuario.email;
    senhaRef.current.value = "";
    tipoRef.current.value = usuario.tipo;
    setUsuarioEditando(usuario.id);
  }

  async function excluirUsuario(id) {
    if (!window.confirm("Deseja excluir este usuário?")) return;

    try {
      await api.delete(`/usuario/excluir/${id}`);
      await getUsuarios();
    } catch (erro) {
      console.error("Erro ao excluir usuário:", erro);
    }
  }

  useEffect(() => {
    getUsuarios();
  }, []);

  return (
    <main className="usuario-container">

      <button type="button" onClick={onVoltar}>
        ← Voltar ao menu
      </button>

      <form onSubmit={salvarUsuario}>
        <h1>Cadastro de Usuários</h1>

        <input
          type="text"
          placeholder="Nome"
          ref={nomeRef}
          required
        />

        <input
          type="email"
          placeholder="E-mail"
          ref={emailRef}
          required
        />

        <input
          type="password"
          placeholder={usuarioEditando !== null
            ? "Nova senha (opcional)"
            : "Senha"}
          ref={senhaRef}
          required={usuarioEditando === null}
        />

        <select ref={tipoRef} defaultValue="funcionario">
          <option value="funcionario">Funcionário</option>
          <option value="administrador">Administrador</option>
        </select>

        <button type="submit">
          {usuarioEditando !== null ? "Salvar alterações" : "Cadastrar usuário"}
        </button>

        {usuarioEditando !== null && (
          <button type="button" onClick={limparFormulario}>
            Cancelar edição
          </button>
        )}
      </form>

      <section>
        <h2>Usuários cadastrados</h2>

        {usuarios.map((usuario) => (
          <article className="usuario-card" key={usuario.id}>
            <div>
              <p>Nome: {usuario.nome}</p>
              <p>E-mail: {usuario.email}</p>
              <p>Tipo: {usuario.tipo}</p>
            </div>

            <button
              type="button"
              onClick={() => editarUsuario(usuario)}
            >
              Editar
            </button>

            <button
              type="button"
              onClick={() => excluirUsuario(usuario.id)}
            >
              Excluir
            </button>
          </article>
        ))}
      </section>

    </main>
  );
}

export default Usuario;
