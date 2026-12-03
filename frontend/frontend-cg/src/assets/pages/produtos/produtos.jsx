
import { useState, useRef, useEffect } from "react";
import api from "../../../api";
import "./produto.css";

const trash = "/lixeiraProduto.svg";
const edit = "/editProduto.svg";

function Produtos({ onVoltar }) {
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [produtoEditando, setProdutoEditando] = useState(null);

  // VERIFICAR SE O USUÁRIO É ADMINISTRADOR
  const usuario = JSON.parse(localStorage.getItem("usuario") || "null");
  const isAdmin = usuario?.tipo === "administrador";

  // PEGAR TOKEN PARA ENVIAR AO BACKEND
  function getAuthConfig() {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`
      }
    };
  }

  const inputNomeRef = useRef();
  const inputDescricaoRef = useRef();
  const inputCategoriaRef = useRef();
  const inputQuantidadeRef = useRef();
  const inputPrecoRef = useRef();
  const inputDataEntradaRef = useRef();

  // LISTAR PRODUTOS
  async function getProdutos() {
    try {
      const resposta = await api.get(
        "/produtos/listar",
        getAuthConfig()
      );

      setProdutos(resposta.data);

    } catch (erro) {
      console.error("ERRO AO BUSCAR PRODUTOS:", erro);
    }
  }

  // LISTAR CATEGORIAS
  async function getCategorias() {
    try {
      const resposta = await api.get(
        "/categoria/listar",
        getAuthConfig()
      );

      setCategorias(resposta.data);

    } catch (erro) {
      console.error("ERRO AO BUSCAR CATEGORIAS:", erro);
    }
  }

  // LIMPAR FORMULÁRIO
  function limparFormulario() {
    inputNomeRef.current.value = "";
    inputDescricaoRef.current.value = "";
    inputCategoriaRef.current.value = "";
    inputQuantidadeRef.current.value = "";
    inputPrecoRef.current.value = "";
    inputDataEntradaRef.current.value = "";

    setProdutoEditando(null);
  }

  // CADASTRAR PRODUTO
  async function createProdutos() {
    if (!isAdmin) return;

    try {
      const resposta = await api.post(
        "/produtos/cadastrar",
        {
          nome: inputNomeRef.current.value,
          descricao: inputDescricaoRef.current.value,
          categoriaId: Number(inputCategoriaRef.current.value),
          quantidade: Number(inputQuantidadeRef.current.value),
          preco: Number(inputPrecoRef.current.value),
          dataentrada: inputDataEntradaRef.current.value,
        },
        getAuthConfig()
      );

      console.log("Produto cadastrado:", resposta.data);

      await getProdutos();
      limparFormulario();

    } catch (erro) {
      console.error("ERRO AO CADASTRAR:", erro);
    }
  }

  // EXCLUIR PRODUTO
  async function deleteProdutos(id) {
    if (!isAdmin) return;

    if (!window.confirm("Deseja excluir este produto?")) return;

    try {
      await api.delete(
        `/produtos/excluir/${id}`,
        getAuthConfig()
      );

      await getProdutos();

    } catch (erro) {
      console.error("ERRO AO EXCLUIR:", erro);
    }
  }

  // EDITAR PRODUTO
  async function editProdutos() {
    if (!isAdmin) return;

    try {
      await api.put(
        `/produtos/atualizar/${produtoEditando}`,
        {
          nome: inputNomeRef.current.value,
          descricao: inputDescricaoRef.current.value,
          categoriaId: Number(inputCategoriaRef.current.value),
          quantidade: Number(inputQuantidadeRef.current.value),
          preco: Number(inputPrecoRef.current.value),
          dataentrada: inputDataEntradaRef.current.value,
        },
        getAuthConfig()
      );

      await getProdutos();
      limparFormulario();

    } catch (erro) {
      console.error("ERRO AO EDITAR:", erro);
    }
  }

  // SELECIONAR PRODUTO PARA EDIÇÃO
  function selecionarProduto(produto) {
    if (!isAdmin) return;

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

      <h1>
        {isAdmin ? "Painel do Administrador" : "Painel do Funcionário"}
      </h1>

      <p>
        Usuário: {usuario?.nome}
      </p>

      <p>
        Tipo de acesso: {isAdmin ? "Administrador" : "Funcionário"}
      </p>

      {/* FORMULÁRIO SOMENTE PARA ADMINISTRADOR */}
      {isAdmin && (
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
          <h2>Cadastro de Produtos</h2>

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
      )}

      {/* LISTAGEM DE PRODUTOS */}
      <h2>Produtos cadastrados</h2>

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

          {/* BOTÕES SOMENTE PARA ADMINISTRADOR */}
          {isAdmin && (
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
          )}

        </div>
      ))}

    </div>
  );
}

export default Produtos;
