
const express = require('express');
const router = express.Router();

const Produto = require('../models/produto');

console.log("produtoRoutes carregado!");

// CADASTRAR PRODUTO
router.post("/cadastrar", async (req, res) => {
  try {
    const produto = await Produto.create({
      nome: req.body.nome,
      descricao: req.body.descricao,
      categoriaId: req.body.categoriaId,
      quantidade: req.body.quantidade,
      preco: req.body.preco,
      dataentrada: req.body.dataentrada
    });

    res.status(201).json(produto);

  } catch (erro) {
    console.error("Erro ao cadastrar produto:", erro);
    res.status(500).json({ erro: erro.message });
  }
});

// LISTAR PRODUTOS
router.get("/listar", async (req, res) => {
  try {
    const produtos = await Produto.findAll();

    res.status(200).json(produtos);

  } catch (erro) {
    console.error("Erro ao listar produtos:", erro);
    res.status(500).json({ erro: erro.message });
  }
});

// BUSCAR PRODUTO POR ID
router.get("/:id", async (req, res) => {
  try {
    const dados = await Produto.findByPk(req.params.id);

    if (!dados) {
      return res.status(404).json({
        mensagem: "Produto não encontrado."
      });
    }

    res.status(200).json(dados);

  } catch (erro) {
    console.error("Erro ao buscar produto:", erro);
    res.status(500).json({ erro: erro.message });
  }
});

// ATUALIZAR PRODUTO
router.put("/atualizar/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [linhasAfetadas] = await Produto.update({
      nome: req.body.nome,
      descricao: req.body.descricao,
      categoriaId: req.body.categoriaId,
      quantidade: req.body.quantidade,
      preco: req.body.preco,
      dataentrada: req.body.dataentrada
    }, {
      where: { id: id }
    });

    if (linhasAfetadas === 0) {
      return res.status(404).json({
        mensagem: "Produto não encontrado!"
      });
    }

    res.json({
      mensagem: "Produto atualizado com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao atualizar:", erro);
    res.status(500).json({ erro: erro.message });
  }
});

// EXCLUIR PRODUTO
router.delete("/excluir/:id", async (req, res) => {
  try {
    const linhasAfetadas = await Produto.destroy({
      where: { id: req.params.id }
    });

    if (linhasAfetadas === 0) {
      return res.status(404).json({
        mensagem: "Produto não encontrado!"
      });
    }

    res.status(200).json({
      mensagem: "Produto excluído com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao excluir produto:", erro);
    res.status(500).json({ erro: erro.message });
  }
});

module.exports = router;
    