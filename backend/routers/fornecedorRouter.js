
const express = require("express");
const router = express.Router();

const Fornecedor = require("../models/fornecedor");

const {
    verificarToken,
    autorizar
} = require("../middlewares/autorizacao");

console.log("fornecedorRouter carregado!");

// CADASTRAR FORNECEDOR - SOMENTE ADMINISTRADOR
router.post(
    "/cadastrar",
    verificarToken,
    autorizar("administrador"),
    async (req, res) => {
        try {
            const fornecedor = await Fornecedor.create({
                nome: req.body.nome,
                cnpj: req.body.cnpj,
                telefone: req.body.telefone,
                email: req.body.email,
                endereco: req.body.endereco
            });

            return res.status(201).json({
                mensagem: "Fornecedor cadastrado com sucesso!",
                fornecedor
            });

        } catch (erro) {
            console.error("Erro ao cadastrar fornecedor:", erro);

            return res.status(500).json({
                mensagem: "Erro ao cadastrar fornecedor.",
                erro: erro.message
            });
        }
    }
);

// LISTAR FORNECEDORES - ADMINISTRADOR E FUNCIONÁRIO
router.get(
    "/listar",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const fornecedores = await Fornecedor.findAll();

            return res.status(200).json(fornecedores);

        } catch (erro) {
            console.error("Erro ao listar fornecedores:", erro);

            return res.status(500).json({
                mensagem: "Erro ao listar fornecedores.",
                erro: erro.message
            });
        }
    }
);

// BUSCAR FORNECEDOR POR ID - ADMINISTRADOR E FUNCIONÁRIO
router.get(
    "/:id",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const fornecedor = await Fornecedor.findByPk(req.params.id);

            if (!fornecedor) {
                return res.status(404).json({
                    mensagem: "Fornecedor não encontrado."
                });
            }

            return res.status(200).json(fornecedor);

        } catch (erro) {
            console.error("Erro ao buscar fornecedor:", erro);

            return res.status(500).json({
                mensagem: "Erro ao buscar fornecedor.",
                erro: erro.message
            });
        }
    }
);

// ATUALIZAR FORNECEDOR - SOMENTE ADMINISTRADOR
router.put(
    "/atualizar/:id",
    verificarToken,
    autorizar("administrador"),
    async (req, res) => {
        try {
            const [linhasAfetadas] = await Fornecedor.update({
                nome: req.body.nome,
                cnpj: req.body.cnpj,
                telefone: req.body.telefone,
                email: req.body.email,
                endereco: req.body.endereco
            }, {
                where: { id: req.params.id }
            });

            if (linhasAfetadas === 0) {
                return res.status(404).json({
                    mensagem: "Fornecedor não encontrado."
                });
            }

            return res.status(200).json({
                mensagem: "Fornecedor atualizado com sucesso!"
            });

        } catch (erro) {
            console.error("Erro ao atualizar fornecedor:", erro);

            return res.status(500).json({
                mensagem: "Erro ao atualizar fornecedor.",
                erro: erro.message
            });
        }
    }
);

// EXCLUIR FORNECEDOR - SOMENTE ADMINISTRADOR
router.delete(
    "/excluir/:id",
    verificarToken,
    autorizar("administrador"),
    async (req, res) => {
        try {
            const linhasAfetadas = await Fornecedor.destroy({
                where: { id: req.params.id }
            });

            if (linhasAfetadas === 0) {
                return res.status(404).json({
                    mensagem: "Fornecedor não encontrado."
                });
            }

            return res.status(200).json({
                mensagem: "Fornecedor excluído com sucesso!"
            });

        } catch (erro) {
            console.error("Erro ao excluir fornecedor:", erro);

            return res.status(500).json({
                mensagem: "Erro ao excluir fornecedor.",
                erro: erro.message
            });
        }
    }
);

module.exports = router;
