
const express = require("express");
const estoque = require("../models/estoque");

const {
    verificarToken,
    autorizar
} = require("../middlewares/autorizacao");

const router = express.Router();

// LISTAR ESTOQUE
router.get(
    "/listar",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const produtos = await estoque.findAll();
            res.json(produtos);
        } catch (erro) {
            console.error(erro);
            res.status(500).json({
                mensagem: "Erro ao listar o estoque."
            });
        }
    }
);

// CONSULTAR PRODUTO
router.get(
    "/consultar/:id",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const { id } = req.params;
            const produto = await estoque.findByPk(id);

            if (!produto) {
                return res.status(404).json({
                    mensagem: "Produto não encontrado."
                });
            }

            res.json(produto);
        } catch (erro) {
            console.error(erro);
            res.status(500).json({
                mensagem: "Erro ao consultar o produto."
            });
        }
    }
);

// CADASTRAR PRODUTO
router.post(
    "/cadastrar",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const {
                id,
                nome,
                categoria,
                quantidade,
                preco_unitario
            } = req.body;

            const produto = await estoque.create({
                id,
                nome,
                categoria,
                quantidade,
                preco_unitario
            });

            res.status(201).json({
                mensagem: "Produto cadastrado.",
                produto
            });
        } catch (erro) {
            console.error(erro);
            res.status(500).json({
                mensagem: "Erro ao cadastrar o produto."
            });
        }
    }
);

// ATUALIZAR PRODUTO
router.put(
    "/atualizar/:id",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const { id } = req.params;

            const {
                nome,
                categoria,
                quantidade,
                preco_unitario
            } = req.body;

            const produto = await estoque.findByPk(id);

            if (!produto) {
                return res.status(404).json({
                    mensagem: "Produto não encontrado."
                });
            }

            await produto.update({
                nome,
                categoria,
                quantidade,
                preco_unitario
            });

            res.json({
                mensagem: "Produto atualizado com sucesso!",
                produto
            });
        } catch (erro) {
            console.error(erro);
            res.status(500).json({
                mensagem: "Erro ao atualizar o produto."
            });
        }
    }
);

// ALTERAR PRODUTO
router.patch(
    "/alterar/:id",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const { id } = req.params;

            const {
                nome,
                categoria,
                quantidade,
                preco_unitario
            } = req.body;

            const produto = await estoque.findByPk(id);

            if (!produto) {
                return res.status(404).json({
                    mensagem: "Produto não encontrado."
                });
            }

            const campos = {};

            if (nome !== undefined) campos.nome = nome;
            if (categoria !== undefined) campos.categoria = categoria;
            if (quantidade !== undefined) campos.quantidade = quantidade;
            if (preco_unitario !== undefined) {
                campos.preco_unitario = preco_unitario;
            }

            if (Object.keys(campos).length === 0) {
                return res.status(400).json({
                    mensagem: "Nenhum campo foi enviado para atualização."
                });
            }

            await produto.update(campos);

            res.json({
                mensagem: "Produto atualizado com sucesso!",
                produto
            });
        } catch (erro) {
            console.error(erro);
            res.status(500).json({
                mensagem: "Erro ao alterar o produto."
            });
        }
    }
);

// EXCLUIR PRODUTO
router.delete(
    "/excluir/:id",
    verificarToken,
    autorizar("administrador"),
    async (req, res) => {
        try {
            const { id } = req.params;
            const produto = await estoque.findByPk(id);

            if (!produto) {
                return res.status(404).json({
                    mensagem: "Produto não encontrado."
                });
            }

            await produto.destroy();

            res.json({
                mensagem: "Produto excluído!"
            });
        } catch (erro) {
            console.error(erro);
            res.status(500).json({
                mensagem: "Erro ao excluir o produto."
            });
        }
    }
);

module.exports = router;
