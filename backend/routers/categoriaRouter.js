
const express = require('express');
const Categoria = require('../models/categoria');
const { verificarToken, autorizar } = require("../middlewares/autorizacao");

const router = express.Router();

// CADASTRAR
router.post(
    "/cadastrar",
    verificarToken,
    autorizar("administrador"),
    async (req, res) => {
        try {
            const categoria = await Categoria.create({
                nome: req.body.nome,
                descricao: req.body.descricao
            });

            res.status(201).json(categoria);

        } catch (erro) {
            console.error("Erro ao cadastrar categoria:", erro);

            if (erro.name === "SequelizeUniqueConstraintError") {
                return res.status(400).json({
                    mensagem: "Já existe uma categoria com esse nome!"
                });
            }

            res.status(500).json({
                mensagem: "Erro ao cadastrar categoria."
            });
        }
    }
);

// LISTAR
router.get(
    "/listar",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const categorias = await Categoria.findAll();
            res.json(categorias);

        } catch (erro) {
            console.error("Erro ao listar categorias:", erro);

            res.status(500).json({
                mensagem: "Erro ao buscar categorias."
            });
        }
    }
);

// BUSCAR POR ID
router.get(
    "/:id",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const categoria = await Categoria.findByPk(req.params.id);

            if (!categoria) {
                return res.status(404).json({
                    mensagem: "Categoria não encontrada."
                });
            }

            res.json(categoria);

        } catch (erro) {
            console.error("Erro ao buscar categoria:", erro);

            res.status(500).json({
                mensagem: "Erro ao buscar categoria."
            });
        }
    }
);

// EDITAR
router.put(
    "/atualizar/:id",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const categoria = await Categoria.findByPk(req.params.id);

            if (!categoria) {
                return res.status(404).json({
                    mensagem: "Categoria não encontrada."
                });
            }

            await categoria.update({
                nome: req.body.nome,
                descricao: req.body.descricao
            });

            res.json({
                mensagem: "Categoria atualizada com sucesso!",
                categoria
            });

        } catch (erro) {
            console.error("Erro ao atualizar categoria:", erro);

            if (erro.name === "SequelizeUniqueConstraintError") {
                return res.status(400).json({
                    mensagem: "Já existe uma categoria com esse nome!"
                });
            }

            res.status(500).json({
                mensagem: "Erro ao atualizar categoria."
            });
        }
    }
);

// EXCLUIR
router.delete(
    "/excluir/:id",
    verificarToken,
    autorizar("administrador"),
    async (req, res) => {
        try {
            const categoria = await Categoria.findByPk(req.params.id);

            if (!categoria) {
                return res.status(404).json({
                    mensagem: "Categoria não encontrada."
                });
            }

            await categoria.destroy();

            res.json({
                mensagem: "Categoria excluída com sucesso!"
            });

        } catch (erro) {
            console.error("Erro ao excluir categoria:", erro);

            res.status(500).json({
                mensagem: "Erro ao excluir categoria."
            });
        }
    }
);

module.exports = router;
