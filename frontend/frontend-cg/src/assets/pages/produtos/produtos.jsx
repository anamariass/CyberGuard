
import { useState, useRef, useEffect } from "react";
import api from "../../../api";
import "./produto.css";

const trash = "/lixeiraProduto.svg";
const edit = "/editProduto.svg";

function Produtos({ onVoltar }) {
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [produtoEditando, setProdutoEditando] = useState(null);

  const inputNomeRef = useRef();
  const inputDescricaoRef = useRef();
  const inputCategoriaRef = useRef();
  const inputQuantidadeRef = useRef();
  const inputPrecoRef = useRef();
  const inputDataEntradaRef = useRef();

  async function getProdutos() {
    try {
      const resposta = await api.get("/produtos/listar");
      setProdutos(resposta.data);
    } catch (erro) {
      console.error("ERRO AO BUSCAR PRODUTOS:", erro);
    }
  }

  async function getCategorias() {
    try {
      const resposta = await api.get("/categoria/listar");
      setCategorias(resposta.data);
    } catch (erro) {
      console.error("ERRO AO BUSCAR CATEGORIAS:", erro);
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
  }

  async function createProdutos() {
    try {
      const resposta = await api.post("/produtos/cadastrar", {
        nome: inputNomeRef.current.value,
        descricao: inputDescricaoRef.current.value,
        categoriaId: Number(inputCategoriaRef.current.value),
        quantidade: Number(inputQuantidadeRef.current.value),
        preco: Number(inputPrecoRef.current.value),
        dataentrada: inputDataEntradaRef.current.value,
      });

      console.log("Produto cadastrado:", resposta.data);

      await getProdutos();
      limparFormulario();

    } catch (erro) {
      console.error("ERRO AO CADASTRAR:", erro);
    }
  }

  async function deleteProdutos(id) {
    if (!window.confirm("Deseja excluir este produto?")) return;

    try {
      await api.delete(`/produtos/excluir/${id}`);
      await getProdutos();
    } catch (erro) {
      console.error("ERRO AO EXCLUIR:", erro);
    }
  }

  async function editProdutos() {
    try {
      await api.put(`/produtos/atualizar/${produtoEditando}`, {
        nome: inputNomeRef.current.value,
        descricao: inputDescricaoRef.current.value,
        categoriaId: Number(inputCategoriaRef.current.value),
        quantidade: Number(inputQuantidadeRef.current.value),
        preco: Number(inputPrecoRef.current.value),
        dataentrada: inputDataEntradaRef.current.value,
      });

      await getProdutos();
      limparFormulario();

    } catch (erro) {
      console.error("ERRO AO EDITAR:", erro);
    }
  }

  function selecionarProduto(produto) {
    inputNomeRef.current.value = produto.nome;
    inputDescricaoRef.current.value = produto.descricao || "";
    inputCategoriaRef.current.value = produto.categoriaId || "";
    inputQuantidadeRef.current.value = produto.quantidade;
    inputPrecoRef.current.value = produto.preco;

    inputDataEntradaRef.current.value = produto.dataentrada
      ? produto.dataentrada.split("T")[0]
      : "";

    setProdutoEditando(produto.id);
  }

  useEffect(() => {
    getProdutos();
    getCategorias();
  }, []);

  return (
    <div className="container">

      <button
        className="produto-voltar"
        onClick={onVoltar}
      >
        ← Voltar ao menu
      </button>

      <form
        onSubmit={(e) => {
          e.preventDefault();

          if (produtoEditando !== null) {
            editProdutos();
          } else {
            createProdutos();
          }
        }}
      >
        <h1>Cadastro de Produtos</h1>

        <label htmlFor="nome" className="sr-only">
          Nome do produto
        </label>

        <input
          id="nome"
          placeholder="Nome"
          name="nome"
          type="text"
          ref={inputNomeRef}
          required
        />

        <label htmlFor="descricao" className="sr-only">
          Descrição do produto
        </label>

        <input
          id="descricao"
          placeholder="Descrição"
          name="descricao"
          type="text"
          ref={inputDescricaoRef}
        />

        <label htmlFor="categoria" className="sr-only">
          Categoria do produto
        </label>

        <select
          id="categoria"
          name="categoriaId"
          ref={inputCategoriaRef}
          required
          defaultValue=""
        >
          <option value="" disabled>
            Selecione uma categoria
          </option>

          {categorias.map((categoria) => (
            <option
              key={categoria.id}
              value={categoria.id}
            >
              {categoria.nome}
            </option>
          ))}
        </select>

        <label htmlFor="quantidade" className="sr-only">
          Quantidade do produto
        </label>

        <input
          id="quantidade"
          placeholder="Quantidade"
          name="quantidade"
          type="number"
          min="0"
          ref={inputQuantidadeRef}
          required
        />

        <label htmlFor="preco" className="sr-only">
          Preço do produto
        </label>

        <input
          id="preco"
          placeholder="Preço"
          name="preco"
          type="number"
          min="0"
          step="0.01"
          ref={inputPrecoRef}
          required
        />

        <label htmlFor="dataEntrada" className="sr-only">
          Data de entrada do produto
        </label>

        <input
          id="dataEntrada"
          name="dataEntrada"
          type="date"
          ref={inputDataEntradaRef}
        />

        <button type="submit">
          {produtoEditando !== null ? "Salvar alterações" : "Cadastrar"}
        </button>

        {produtoEditando !== null && (
          <button type="button" onClick={limparFormulario}>
            Cancelar edição
          </button>
        )}
      </form>

      {produtos.map((produto) => (
        <div key={produto.id} className="card">

          <div>
            <p>
              Nome: <span>{produto.nome}</span>
            </p>

            <p>
              Descrição: <span>{produto.descricao}</span>
            </p>

            <p>
              Quantidade: <span>{produto.quantidade}</span>
            </p>

            <p>
              Preço: <span>{produto.preco}</span>
            </p>

            <p>
              Data de entrada:{" "}
              {produto.dataentrada
                ? new Date(produto.dataentrada).toLocaleDateString(
                    "pt-BR",
                    { timeZone: "UTC" }
                  )
                : "Não informada"}
            </p>

          </div>

          <div className="card-buttons">

            <button
              type="button"
              onClick={() => deleteProdutos(produto.id)}
            >
              <img src={trash} alt="Excluir produto" />
            </button>

            <button
              type="button"
              onClick={() => selecionarProduto(produto)}
            >
              <img
                src={edit}
                alt="Editar produto"
                style={{
                  width: "25px",
                  height: "25px",
                  objectFit: "contain",
                }}
              />
            </button>

          </div>
        </div>
      ))}

    </div>
  );
}

export default Produtos;
