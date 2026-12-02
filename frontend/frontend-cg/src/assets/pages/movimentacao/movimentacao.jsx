
import { useEffect, useRef, useState } from "react";
import api from "../../../api";
import "./movimentacao.css";

function Movimentacao({ onVoltar }) {
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [editando, setEditando] = useState(null);

  const tipoRef = useRef();
  const quantidadeRef = useRef();
  const dataRef = useRef();
  const descricaoRef = useRef();
  const produtoRef = useRef();
  const usuarioRef = useRef();

  async function carregarDados() {
    try {
      const [mov, prod, usu] = await Promise.all([
        api.get("/movimentacao/listar"),
        api.get("/produtos/listar"),
        api.get("/usuario/listar")
      ]);

      setMovimentacoes(mov.data);
      setProdutos(prod.data);
      setUsuarios(usu.data);

    } catch (erro) {
      console.error("Erro ao carregar dados:", erro);
    }
  }

  function limparFormulario() {
    tipoRef.current.value = "entrada";
    quantidadeRef.current.value = "";
    dataRef.current.value = "";
    descricaoRef.current.value = "";
    produtoRef.current.value = "";
    usuarioRef.current.value = "";
    setEditando(null);
  }

  async function salvarMovimentacao(event) {
    event.preventDefault();

    const dados = {
      tipo: tipoRef.current.value,
      quantidade: Number(quantidadeRef.current.value),
      data: dataRef.current.value,
      descricao: descricaoRef.current.value,
      produtoId: Number(produtoRef.current.value),
      usuarioId: Number(usuarioRef.current.value)
    };

    try {
      if (editando !== null) {
        await api.put(`/movimentacao/atualizar/${editando}`, dados);
      } else {
        await api.post("/movimentacao/cadastrar", dados);
      }

      await carregarDados();
      limparFormulario();

    } catch (erro) {
      console.error("Erro ao salvar movimentação:", erro);
    }
  }

  function selecionarMovimentacao(mov) {
    tipoRef.current.value = mov.tipo;
    quantidadeRef.current.value = mov.quantidade;
    dataRef.current.value = mov.data
      ? mov.data.split("T")[0]
      : "";
    descricaoRef.current.value = mov.descricao || "";
    produtoRef.current.value = mov.produtoId;
    usuarioRef.current.value = mov.usuarioId;

    setEditando(mov.id);
  }

  async function excluirMovimentacao(id) {
    if (!window.confirm("Deseja excluir esta movimentação?")) return;

    try {
      await api.delete(`/movimentacao/excluir/${id}`);
      await carregarDados();
    } catch (erro) {
      console.error("Erro ao excluir movimentação:", erro);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  return (
    <main className="movimentacao-container">

      <button type="button" onClick={onVoltar}>
        ← Voltar ao menu
      </button>

      <form onSubmit={salvarMovimentacao}>
        <h1>Movimentações de Estoque</h1>

        <label>Tipo de movimentação</label>
        <select ref={tipoRef} defaultValue="entrada">
          <option value="entrada">Entrada</option>
          <option value="saida">Saída</option>
        </select>

        <label>Produto</label>
        <select ref={produtoRef} required defaultValue="">
          <option value="" disabled>Selecione um produto</option>
          {produtos.map((produto) => (
            <option key={produto.id} value={produto.id}>
              {produto.nome}
            </option>
          ))}
        </select>

        <label>Quantidade</label>
        <input
          type="number"
          min="1"
          ref={quantidadeRef}
          required
        />

        <label>Data</label>
        <input type="date" ref={dataRef} required />

        <label>Descrição</label>
        <input type="text" ref={descricaoRef} />

        <label>Usuário responsável</label>
        <select ref={usuarioRef} required defaultValue="">
          <option value="" disabled>Selecione um usuário</option>
          {usuarios.map((usuario) => (
            <option key={usuario.id} value={usuario.id}>
              {usuario.nome}
            </option>
          ))}
        </select>

        <button type="submit">
          {editando !== null ? "Salvar alterações" : "Registrar movimentação"}
        </button>

        {editando !== null && (
          <button type="button" onClick={limparFormulario}>
            Cancelar edição
          </button>
        )}
      </form>

      <section>
        <h2>Histórico de movimentações</h2>

        {movimentacoes.map((mov) => (
          <article className="movimentacao-card" key={mov.id}>
            <div>
              <p>Tipo: {mov.tipo}</p>
              <p>Produto: {mov.produto?.nome || "Não identificado"}</p>
              <p>Quantidade: {mov.quantidade}</p>
              <p>Data: {mov.data
                ? new Date(mov.data).toLocaleDateString("pt-BR")
                : "Não informada"}
              </p>
              <p>Descrição: {mov.descricao || "Sem descrição"}</p>
              <p>Responsável: {mov.usuario?.nome || "Não identificado"}</p>
            </div>

            <button
              type="button"
              onClick={() => selecionarMovimentacao(mov)}
            >
              Editar
            </button>

            <button
              type="button"
              onClick={() => excluirMovimentacao(mov.id)}
            >
              Excluir
            </button>
          </article>
        ))}
      </section>

    </main>
  );
}

export default Movimentacao;
