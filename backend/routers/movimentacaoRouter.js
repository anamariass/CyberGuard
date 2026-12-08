
const express = require("express");
const router = express.Router();

const MovimentacaoEstoque = require("../models/movimentacaoEstoque");
const Produto = require("../models/produto");
const Usuario = require("../models/usuario");

const {
    verificarToken,
    autorizar
} = require("../middlewares/autorizacao");

// CADASTRAR MOVIMENTAÇÃO
router.post(
    "/cadastrar",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const {
                tipo,
                quantidade,
                data,
                descricao,
                produtoId,
                usuarioId
            } = req.body;

            const movimentacao = await MovimentacaoEstoque.create({
                tipo,
                quantidade,
                data: data || new Date(),
                descricao,
                produtoId,
                usuarioId
            });

            res.status(201).json({
                mensagem: "Movimentação cadastrada com sucesso!",
                movimentacao
            });

        } catch (erro) {
            console.error("Erro ao cadastrar movimentação:", erro);

            res.status(500).json({
                mensagem: "Erro ao cadastrar movimentação.",
                erro: erro.message
            });
        }
    }
);

// LISTAR MOVIMENTAÇÕES
router.get(
    "/listar",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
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

            res.status(500).json({
                mensagem: "Erro ao buscar movimentações.",
                erro: erro.message
            });
        }
    }
);

// BUSCAR MOVIMENTAÇÃO POR ID
router.get(
    "/:id",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const movimentacao = await MovimentacaoEstoque.findByPk(
                req.params.id,
                {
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
                    ]
                }
            );

            if (!movimentacao) {
                return res.status(404).json({
                    mensagem: "Movimentação não encontrada."
                });
            }

            res.json(movimentacao);

        } catch (erro) {
            console.error("Erro ao buscar movimentação:", erro);

            res.status(500).json({
                mensagem: "Erro ao buscar movimentação.",
                erro: erro.message
            });
        }
    }
);

// ATUALIZAR MOVIMENTAÇÃO
router.put(
    "/atualizar/:id",
    verificarToken,
    autorizar("administrador"),
    async (req, res) => {
        try {
            const movimentacao = await MovimentacaoEstoque.findByPk(
                req.params.id
            );

            if (!movimentacao) {
                return res.status(404).json({
                    mensagem: "Movimentação não encontrada."
                });
            }

            await movimentacao.update({
                tipo: req.body.tipo,
                quantidade: req.body.quantidade,
                data: req.body.data,
                descricao: req.body.descricao,
                produtoId: req.body.produtoId,
                usuarioId: req.body.usuarioId
            });

            res.json({
                mensagem: "Movimentação atualizada com sucesso!"
            });

        } catch (erro) {
            console.error("Erro ao atualizar movimentação:", erro);

            res.status(500).json({
                mensagem: "Erro ao atualizar movimentação.",
                erro: erro.message
            });
        }
    }
);

// EXCLUIR MOVIMENTAÇÃO
router.delete(
    "/excluir/:id",
    verificarToken,
    autorizar("administrador"),
    async (req, res) => {
        try {
            const movimentacao = await MovimentacaoEstoque.findByPk(
                req.params.id
            );

            if (!movimentacao) {
                return res.status(404).json({
                    mensagem: "Movimentação não encontrada."
                });
            }

            await movimentacao.destroy();

            res.json({
                mensagem: "Movimentação excluída com sucesso!"
            });

        } catch (erro) {
            console.error("Erro ao excluir movimentação:", erro);

            res.status(500).json({
                mensagem: "Erro ao excluir movimentação.",
                erro: erro.message
            });
        }
    }
);

module.exports = router;
