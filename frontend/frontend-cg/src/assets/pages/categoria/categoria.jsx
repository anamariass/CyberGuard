import { useEffect, useRef, useState } from "react";
import api from "../../../api";
import "./categoria.css";

function Categoria({ onVoltar }) {
  const [categorias, setCategorias] = useState([]);
  const [editId, setEditId] = useState(null);

  const nomeRef = useRef(null);
  const descricaoRef = useRef(null);

  async function getCategorias() {
    try {
      const resposta = await api.get("/categoria/listar");
      setCategorias(resposta.data);
    } catch (erro) {
      console.error("Erro ao buscar categorias:", erro);
    }
  }

  function limparFormulario() {
    nomeRef.current.value = "";
    descricaoRef.current.value = "";
    setEditId(null);
  }

  async function salvarCategoria(event) {
    event.preventDefault();

    const categoria = {
      nome: nomeRef.current.value.trim(),
      descricao: descricaoRef.current.value.trim()
    };

    try {
      if (editId !== null) {
        await api.put(`/categoria/atualizar/${editId}`, categoria);
      } else {
        await api.post("/categoria/cadastrar", categoria);
      }

      await getCategorias();
      limparFormulario();
    } catch (erro) {
      console.error("Erro ao salvar categoria:", erro);
    }
  }

  function editarCategoria(categoria) {
    nomeRef.current.value = categoria.nome;
    descricaoRef.current.value = categoria.descricao || "";
    setEditId(categoria.id);
  }

  async function excluirCategoria(id) {
    if (!window.confirm("Deseja excluir esta categoria?")) return;

    try {
      await api.delete(`/categoria/excluir/${id}`);
      await getCategorias();
    } catch (erro) {
      console.error("Erro ao excluir categoria:", erro);
    }
  }

  useEffect(() => {
    getCategorias();
  }, []);

  return (
    <main className="categoria-container">
      <button onClick={onVoltar}>← Voltar ao menu</button>

      <form onSubmit={salvarCategoria}>
        <h1>Cadastro de Categorias</h1>

        <input
          type="text"
          placeholder="Nome da categoria"
          ref={nomeRef}
          required
        />

        <input
          type="text"
          placeholder="Descrição"
          ref={descricaoRef}
        />

        <button type="submit">
          {editId !== null ? "Salvar alterações" : "Cadastrar categoria"}
        </button>

        {editId !== null && (
          <button type="button" onClick={limparFormulario}>
            Cancelar edição
          </button>
        )}
      </form>

      <section>
        <h2>Categorias cadastradas</h2>

        {categorias.map((categoria) => (
          <article className="categoria-card" key={categoria.id}>
            <div>
              <p>Nome: {categoria.nome}</p>
              <p>Descrição: {categoria.descricao || "Sem descrição"}</p>
            </div>

            <button type="button" onClick={() => editarCategoria(categoria)}>
              Editar
            </button>

            <button type="button" onClick={() => excluirCategoria(categoria.id)}>
              Excluir
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}

export default Categoria;
