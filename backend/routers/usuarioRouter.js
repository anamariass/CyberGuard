
const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const passport = require("../config/passport");

const Usuario = require("../models/usuario");

// CADASTRAR USUÁRIO
router.post("/cadastrar", async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

        if (!nome || !email || !senha) {
            return res.status(400).json({
                mensagem: "Preencha nome, email e senha."
            });
        }

        const usuarioExistente = await Usuario.findOne({
            where: { email }
        });

        if (usuarioExistente) {
            return res.status(409).json({
                mensagem: "Este email já está cadastrado."
            });
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        const usuario = await Usuario.create({
            nome,
            email,
            senha: senhaHash,
            tipo: "funcionario"
        });

        return res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso!",
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                tipo: usuario.tipo
            }
        });

    } catch (erro) {
        return res.status(500).json({
            mensagem: "Erro ao cadastrar usuário."
        });
    }
});

// LOGIN COM PASSPORT
router.post("/login", (req, res, next) => {
    passport.authenticate("local", (erro, usuario, info) => {
        if (erro) {
            return next(erro);
        }

        if (!usuario) {
            return res.status(401).json({
                mensagem: info?.message || "Email ou senha incorretos."
            });
        }

        req.logIn(usuario, (erroLogin) => {
            if (erroLogin) {
                return next(erroLogin);
            }

            return res.json({
                mensagem: "Login realizado com sucesso!",
                usuario: {
                    id: usuario.id,
                    nome: usuario.nome,
                    email: usuario.email,
                    tipo: usuario.tipo
                }
            });
        });
    })(req, res, next);
});

// RECUPERAR USUÁRIO DA SESSÃO
router.get("/me", (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({
            mensagem: "Usuário não autenticado."
        });
    }

    return res.json({
        usuario: {
            id: req.user.id,
            nome: req.user.nome,
            email: req.user.email,
            tipo: req.user.tipo
        }
    });
});

// LOGOUT
router.post("/logout", (req, res, next) => {
    req.logout((erro) => {
        if (erro) {
            return next(erro);
        }

        req.session.destroy((erroSessao) => {
            if (erroSessao) {
                return next(erroSessao);
            }

            res.clearCookie("cyberguard.sid");

            return res.json({
                mensagem: "Logout realizado com sucesso!"
            });
        });
    });
});

module.exports = router;
