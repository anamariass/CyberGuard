
import { useState, useRef, useEffect } from "react";
import api from "../../../api";
import "./estoque.css";

const Trash = "/foto-lixeiraEstoque.jpg";
const Trashpng = "/lapisEstoque.png";

function Estoque({ onVoltar }) {
  const [users, setUsers] = useState([]);

  const usuario = JSON.parse(localStorage.getItem("usuario") || "null");
  const isAdmin = usuario?.tipo === "administrador";

  const inputId = useRef();
  const inputNome = useRef();
  const inputCategoria = useRef();
  const inputQuantidade = useRef();
  const inputPrecoUnitario = useRef();

  async function getUsers() {
    try {
      const usersFromApi = await api.get("estoque/listar");
      setUsers(usersFromApi.data);
    } catch (erro) {
      console.error("Erro ao buscar estoque:", erro);
      alert("Não foi possível carregar o estoque.");
    }
  }

  async function createUsers() {
    if (!isAdmin) return;

    try {
      await api.post("estoque/cadastrar", {
        id: inputId.current.value,
        nome: inputNome.current.value,
        categoria: inputCategoria.current.value,
        quantidade: inputQuantidade.current.value,
        preco_unitario: inputPrecoUnitario.current.value
      });

      alert("Produto cadastrado com sucesso!");
      getUsers();
    } catch (erro) {
      alert(erro.response?.data?.mensagem || "Erro ao cadastrar produto.");
    }
  }

  async function deleteUsers(id) {
    if (!isAdmin) return;

    const confirmar = window.confirm("Deseja realmente excluir este produto?");

    if (!confirmar) return;

    try {
      await api.delete(`estoque/excluir/${id}`);

      alert("Produto excluído com sucesso!");
      getUsers();
    } catch (erro) {
      alert(erro.response?.data?.mensagem || "Erro ao excluir produto.");
    }
  }

  async function atualizarUsers(id) {
    if (!isAdmin) return;

    try {
      await api.put(`estoque/atualizar/${id}`, {
        nome: inputNome.current.value,
        categoria: inputCategoria.current.value,
        quantidade: inputQuantidade.current.value,
        preco_unitario: inputPrecoUnitario.current.value
      });

      alert("Produto atualizado com sucesso!");
      getUsers();
    } catch (erro) {
      alert(erro.response?.data?.mensagem || "Erro ao atualizar produto.");
    }
  }

  function preencherFormulario(user) {
    if (!isAdmin) return;

    inputId.current.value = user.id;
    inputNome.current.value = user.nome;
    inputCategoria.current.value = user.categoria;
    inputQuantidade.current.value = user.quantidade;
    inputPrecoUnitario.current.value = user.preco_unitario;
  }

  useEffect(() => {
    getUsers();
  }, []);

  return (
    <div className="container">

      <button
        className="estoque-voltar"
        onClick={onVoltar}
      >
        ← Voltar ao menu
      </button>

      <h1>Estoque</h1>

      <p>
        Perfil: {isAdmin ? "Administrador" : "Funcionário"}
      </p>

      {isAdmin && (
        <form onSubmit={(e) => e.preventDefault()}>
          <h2>Cadastro de Estoque</h2>

          <input
            placeholder="ID"
            name="id"
            type="number"
            ref={inputId}
          />

          <input
            placeholder="Nome do Produto"
            name="nome"
            type="text"
            ref={inputNome}
          />

          <input
            placeholder="Categoria"
            name="categoria"
            type="text"
            ref={inputCategoria}
          />

          <input
            placeholder="Quantidade"
            name="quantidade"
            type="number"
            ref={inputQuantidade}
          />

          <input
            placeholder="Preço Unitário"
            name="preco_unitario"
            type="number"
            step="0.01"
            ref={inputPrecoUnitario}
          />

          <button type="button" onClick={createUsers}>
            Cadastrar
          </button>

          <button
            type="button"
            onClick={() => atualizarUsers(inputId.current.value)}
          >
            Atualizar
          </button>
        </form>
      )}

      {!isAdmin && (
        <p>Você pode visualizar o estoque, mas não pode realizar alterações.</p>
      )}

      {users.map(user => (
        <div key={user.id} className="card">
          <div>
            <p>ID: <span>{user.id}</span></p>
            <p>Nome: <span>{user.nome}</span></p>
            <p>Categoria: <span>{user.categoria}</span></p>
            <p>Quantidade: <span>{user.quantidade}</span></p>
            <p>Preço unitário: <span>{user.preco_unitario}</span></p>
          </div>

          {isAdmin && (
            <>
              <button onClick={() => deleteUsers(user.id)}>
                <img src={Trash} alt="Lixeira" />
              </button>

              <button
                onClick={() => preencherFormulario(user)}
                className="atualizar-button"
              >
                <img src={Trashpng} alt="Lápis" />
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default Estoque;
