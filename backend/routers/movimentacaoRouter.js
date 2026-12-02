
const express = require("express");
const router = express.Router();

const MovimentacaoEstoque = require("../models/movimentacaoEstoque");
const Produto = require("../models/produto");
const Usuario = require("../models/usuario");

// CADASTRAR MOVIMENTAÇÃO
router.post("/cadastrar", async (req, res) => {
  try {
    const { tipo, quantidade, data, descricao, produtoId, usuarioId } = req.body;

    const movimentacao = await MovimentacaoEstoque.create({
      tipo,
      quantidade,
      data: data || new Date(),
      descricao,
      produtoId,
      usuarioId
    });

    res.status(201).json(movimentacao);

  } catch (erro) {
    console.error("Erro ao cadastrar movimentação:", erro);
    res.status(500).json({ erro: erro.message });
  }
});

// LISTAR MOVIMENTAÇÕES
router.get("/listar", async (req, res) => {
  try {
    const movimentacoes = await MovimentacaoEstoque.findAll({
      include: [
        {
          model: Produto,
          as: "produto",
          attributes: ["id", "nome"]
        },
        {
          model: Usuario,
          as: "usuario",
          attributes: ["id", "nome"]
        }
      ],
      order: [["id", "DESC"]]
    });

    res.json(movimentacoes);

  } catch (erro) {
    console.error("Erro ao listar movimentações:", erro);
    res.status(500).json({ erro: erro.message });
  }
});

// BUSCAR MOVIMENTAÇÃO POR ID
router.get("/:id", async (req, res) => {
  try {
    const movimentacao = await MovimentacaoEstoque.findByPk(req.params.id);

    if (!movimentacao) {
      return res.status(404).json({
        mensagem: "Movimentação não encontrada."
      });
    }

    res.json(movimentacao);

  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

// ATUALIZAR MOVIMENTAÇÃO
router.put("/atualizar/:id", async (req, res) => {
  try {
    const { tipo, quantidade, data, descricao, produtoId, usuarioId } = req.body;

    const [afetados] = await MovimentacaoEstoque.update(
      { tipo, quantidade, data, descricao, produtoId, usuarioId },
      { where: { id: req.params.id } }
    );

    if (afetados === 0) {
      return res.status(404).json({
        mensagem: "Movimentação não encontrada."
      });
    }

    res.json({ mensagem: "Movimentação atualizada com sucesso!" });

  } catch (erro) {
    console.error("Erro ao atualizar movimentação:", erro);
    res.status(500).json({ erro: erro.message });
  }
});

// EXCLUIR MOVIMENTAÇÃO
router.delete("/excluir/:id", async (req, res) => {
  try {
    const afetados = await MovimentacaoEstoque.destroy({
      where: { id: req.params.id }
    });

    if (afetados === 0) {
      return res.status(404).json({
        mensagem: "Movimentação não encontrada."
      });
    }

    res.json({ mensagem: "Movimentação excluída com sucesso!" });

  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

module.exports = router;
