const express = require('express');
const Categoria = require('../models/categoria');

const router = express.Router();

// CADASTRAR
router.post('/cadastrar', async (req, res) => {
    try {
        const categoria = await Categoria.create({
            nome: req.body.nome,
            descricao: req.body.descricao
        });

        res.status(201).json(categoria);
    } catch (erro) {
        res.status(500).json({ erro: erro.message });
    }
});

// LISTAR
router.get('/listar', async (req, res) => {
    try {
        const categorias = await Categoria.findAll();
        res.json(categorias);
    } catch (erro) {
        res.status(500).json({ erro: erro.message });
    }
});

// BUSCAR POR ID
router.get('/:id', async (req, res) => {
    try {
        const categoria = await Categoria.findByPk(req.params.id);

        if (!categoria) {
            return res.status(404).json({ mensagem: 'Categoria não encontrada' });
        }

        res.json(categoria);
    } catch (erro) {
        res.status(500).json({ erro: erro.message });
    }
});

// EDITAR
router.put('/atualizar/:id', async (req, res) => {
    try {
        const categoria = await Categoria.findByPk(req.params.id);

        if (!categoria) {
            return res.status(404).json({ mensagem: 'Categoria não encontrada' });
        }

        await categoria.update({
            nome: req.body.nome,
            descricao: req.body.descricao
        });

        res.json(categoria);
    } catch (erro) {
        res.status(500).json({ erro: erro.message });
    }
});

// EXCLUIR
router.delete('/excluir/:id', async (req, res) => {
    try {
        const categoria = await Categoria.findByPk(req.params.id);

        if (!categoria) {
            return res.status(404).json({ mensagem: 'Categoria não encontrada' });
        }

        await categoria.destroy();

        res.json({ mensagem: 'Categoria excluída com sucesso' });
    } catch (erro) {
        res.status(500).json({ erro: erro.message });
    }
});

module.exports = router;