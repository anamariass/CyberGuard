
const express = require("express");
const estoque = require("../models/estoque");
const Produto = require("../models/produto");
const Categoria = require("../models/categoria");
const include = [{ model: Produto, as: "produto", include: [{ model: Categoria, as: "categoria" }] }];
function apresentar(registro) {
    const item = registro.toJSON();
    return { ...item, nome: item.produto?.nome ?? item.nome,
        categoria: item.produto ? (item.produto.categoria?.nome ?? "Sem categoria") : item.categoria,
        preco_unitario: item.produto?.preco ?? item.preco_unitario };
}
const quantidadeValida = q => Number.isInteger(q) && q >= 0;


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
            const produtos = (await estoque.findAll({ include })).map(apresentar);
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
            const produto = await estoque.findByPk(id, { include });

            if (!produto) {
                return res.status(404).json({
                    mensagem: "Produto não encontrado."
                });
            }

            res.json(apresentar(produto));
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
            const { id, produtoId, quantidade } = req.body;
            if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(produtoId) || produtoId <= 0 || !quantidadeValida(quantidade)) {
                return res.status(400).json({ mensagem: "Informe ID, produto e quantidade válidos." });
            }
            const origem = await Produto.findByPk(produtoId, { include: [{ model: Categoria, as: "categoria" }] });
            if (!origem) return res.status(404).json({ mensagem: "Produto não encontrado." });
            if (await estoque.findOne({ where: { produtoId } })) return res.status(409).json({ mensagem: "Produto já possui estoque." });
            const produto = await estoque.create({ id, produtoId, quantidade, nome: origem.nome,
                categoria: origem.categoria?.nome ?? "Sem categoria", preco_unitario: origem.preco });

            res.status(201).json({
                mensagem: "Produto cadastrado.",
                produto
            });
        } catch (erro) {
            console.error(erro);
            if (erro.name === "SequelizeUniqueConstraintError") return res.status(409).json({ mensagem: "ID ou produto já cadastrado." });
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

            const { quantidade } = req.body;
            if (!quantidadeValida(quantidade)) return res.status(400).json({ mensagem: "Quantidade inválida." });

            const produto = await estoque.findByPk(id);

            if (!produto) {
                return res.status(404).json({
                    mensagem: "Produto não encontrado."
                });
            }

            await produto.update({ quantidade });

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

            const { quantidade } = req.body;
            if (!quantidadeValida(quantidade)) return res.status(400).json({ mensagem: "Quantidade inválida." });

            const produto = await estoque.findByPk(id);

            if (!produto) {
                return res.status(404).json({
                    mensagem: "Produto não encontrado."
                });
            }

            await produto.update({ quantidade });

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
