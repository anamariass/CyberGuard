
const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { promisify } = require("util");

const Usuario = require("../models/usuario");

const {
  verificarToken,
  autorizar
} = require("../middlewares/autorizacao");

const scrypt = promisify(crypto.scrypt);

console.log("usuarioRouter carregado!");

// CRIPTOGRAFAR SENHA
async function criptografarSenha(senha) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = await scrypt(senha, salt, 64);

  return `${salt}:${hash.toString("hex")}`;
}

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        mensagem: "Informe o email e a senha."
      });
    }

    const usuario = await Usuario.findOne({
      where: { email }
    });

    if (!usuario) {
      return res.status(401).json({
        mensagem: "Email ou senha incorretos."
      });
    }

    const [salt, hashSalvo] = usuario.senha.split(":");

    const hashDigitado = await scrypt(senha, salt, 64);
    const hashOriginal = Buffer.from(hashSalvo, "hex");

    if (
      hashOriginal.length !== hashDigitado.length ||
      !crypto.timingSafeEqual(hashOriginal, hashDigitado)
    ) {
      return res.status(401).json({
        mensagem: "Email ou senha incorretos."
      });
    }

    // GERAR TOKEN JWT
    const token = jwt.sign(
      {
        id: usuario.id,
        tipo: usuario.tipo
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "2h"
      }
    );

    return res.json({
      mensagem: "Login realizado com sucesso!",
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        tipo: usuario.tipo
      }
    });

  } catch (erro) {
    return res.status(500).json({
      erro: erro.message
    });
  }
});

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

    const senhaHash = await criptografarSenha(senha);

    const usuario = await Usuario.create({
      nome,
      email,
      senha: senhaHash,
      tipo: "funcionario"
    });

    return res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso!",
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      tipo: usuario.tipo
    });

  } catch (erro) {
    return res.status(500).json({
      erro: erro.message
    });
  }
});

// LISTAR USUÁRIOS - SOMENTE ADMINISTRADOR
router.get(
  "/listar",
  verificarToken,
  autorizar("administrador"),
  async (req, res) => {
    try {
      const usuarios = await Usuario.findAll({
        attributes: { exclude: ["senha"] }
      });

      return res.json(usuarios);

    } catch (erro) {
      return res.status(500).json({
        erro: erro.message
      });
    }
  }
);

// BUSCAR USUÁRIO - SOMENTE ADMINISTRADOR
router.get(
  "/:id",
  verificarToken,
  autorizar("administrador"),
  async (req, res) => {
    try {
      const usuario = await Usuario.findByPk(req.params.id, {
        attributes: { exclude: ["senha"] }
      });

      if (!usuario) {
        return res.status(404).json({
          mensagem: "Usuário não encontrado."
        });
      }

      return res.json(usuario);

    } catch (erro) {
      return res.status(500).json({
        erro: erro.message
      });
    }
  }
);

// ATUALIZAR USUÁRIO - SOMENTE ADMINISTRADOR
router.put(
  "/atualizar/:id",
  verificarToken,
  autorizar("administrador"),
  async (req, res) => {
    try {
      const { nome, email, senha, tipo } = req.body;

      const dados = { nome, email, tipo };

      if (senha) {
        dados.senha = await criptografarSenha(senha);
      }

      const [afetados] = await Usuario.update(dados, {
        where: { id: req.params.id }
      });

      if (afetados === 0) {
        return res.status(404).json({
          mensagem: "Usuário não encontrado."
        });
      }

      return res.json({
        mensagem: "Usuário atualizado com sucesso!"
      });

    } catch (erro) {
      return res.status(500).json({
        erro: erro.message
      });
    }
  }
);

// EXCLUIR USUÁRIO - SOMENTE ADMINISTRADOR
router.delete(
  "/excluir/:id",
  verificarToken,
  autorizar("administrador"),
  async (req, res) => {
    try {
      const afetados = await Usuario.destroy({
        where: { id: req.params.id }
      });

      if (afetados === 0) {
        return res.status(404).json({
          mensagem: "Usuário não encontrado."
        });
      }

      return res.json({
        mensagem: "Usuário excluído com sucesso!"
      });

    } catch (erro) {
      return res.status(500).json({
        erro: erro.message
      });
    }
  }
);

// MOSTRAR ROTAS REGISTRADAS
console.log(
  "ROTAS DE USUÁRIO:",
  router.stack
    .filter(r => r.route)
    .map(r => ({
      metodo: Object.keys(r.route.methods)[0],
      caminho: r.route.path
    }))
);

module.exports = router;
