
const express = require("express");
const router = express.Router();

const Produto = require("../models/produto");
const Estoque = require("../models/estoque");
const include = [{ model: Estoque, as: "estoque", attributes: ["id", "quantidade"] }];
function apresentar(registro) {
    const produto = registro.toJSON();
    return { ...produto, quantidade: produto.estoque?.quantidade ?? produto.quantidade };
}

const {
    verificarToken,
    autorizar
} = require("../middlewares/autorizacao");

console.log("produtoRouter carregado!");

// CADASTRAR PRODUTO - ADMINISTRADOR E FUNCIONÁRIO
router.post(
    "/cadastrar",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const produto = await Produto.create({
                nome: req.body.nome,
                descricao: req.body.descricao,
                categoriaId: req.body.categoriaId,
                quantidade: req.body.quantidade,
                preco: req.body.preco,
                dataentrada: req.body.dataentrada
            });

            return res.status(201).json({
                mensagem: "Produto cadastrado com sucesso!",
                produto
            });

        } catch (erro) {
            console.error("Erro ao cadastrar produto:", erro);

            return res.status(500).json({
                mensagem: "Erro ao cadastrar produto.",
                erro: erro.message
            });
        }
    }
);

// LISTAR PRODUTOS - ADMINISTRADOR E FUNCIONÁRIO
router.get(
    "/listar",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const produtos = (await Produto.findAll({ include })).map(apresentar);

            return res.status(200).json(produtos);

        } catch (erro) {
            console.error("Erro ao listar produtos:", erro);

            return res.status(500).json({
                mensagem: "Erro ao listar produtos.",
                erro: erro.message
            });
        }
    }
);

// BUSCAR PRODUTO POR ID - ADMINISTRADOR E FUNCIONÁRIO
router.get(
    "/:id",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const produto = await Produto.findByPk(req.params.id, { include });

            if (!produto) {
                return res.status(404).json({
                    mensagem: "Produto não encontrado."
                });
            }

            return res.status(200).json(apresentar(produto));

        } catch (erro) {
            console.error("Erro ao buscar produto:", erro);

            return res.status(500).json({
                mensagem: "Erro ao buscar produto.",
                erro: erro.message
            });
        }
    }
);

// ATUALIZAR PRODUTO - ADMINISTRADOR E FUNCIONÁRIO
router.put(
    "/atualizar/:id",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            const [linhasAfetadas] = await Produto.update({
                nome: req.body.nome,
                descricao: req.body.descricao,
                categoriaId: req.body.categoriaId,
                ...(await Estoque.findOne({ where: { produtoId: req.params.id } }) ? {} : { quantidade: req.body.quantidade }),
                preco: req.body.preco,
                dataentrada: req.body.dataentrada
            }, {
                where: { id: req.params.id }
            });

            if (linhasAfetadas === 0) {
                return res.status(404).json({
                    mensagem: "Produto não encontrado."
                });
            }

            return res.status(200).json({
                mensagem: "Produto atualizado com sucesso!"
            });

        } catch (erro) {
            console.error("Erro ao atualizar produto:", erro);

            return res.status(500).json({
                mensagem: "Erro ao atualizar produto.",
                erro: erro.message
            });
        }
    }
);

// EXCLUIR PRODUTO - ADMINISTRADOR E FUNCIONÁRIO
router.delete(
    "/excluir/:id",
    verificarToken,
    autorizar("administrador", "funcionario"),
    async (req, res) => {
        try {
            if (await Estoque.findOne({ where: { produtoId: req.params.id } })) return res.status(409).json({ mensagem: "Exclua o estoque vinculado antes de excluir o produto." });
            const linhasAfetadas = await Produto.destroy({
                where: { id: req.params.id }
            });

            if (linhasAfetadas === 0) {
                return res.status(404).json({
                    mensagem: "Produto não encontrado."
                });
            }

            return res.status(200).json({
                mensagem: "Produto excluído com sucesso!"
            });

        } catch (erro) {
            console.error("Erro ao excluir produto:", erro);

            return res.status(500).json({
                mensagem: "Erro ao excluir produto.",
                erro: erro.message
            });
        }
    }
);

module.exports = router;
