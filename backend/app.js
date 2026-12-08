
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const session = require("express-session");
const SQLiteStore = require("connect-sqlite3")(session);

const passport = require("./config/passport");

const produtoRouter = require("./routers/produtoRouter");
const fornecedorRouter = require("./routers/fornecedorRouter");
const estoqueRouter = require("./routers/estoqueRouter");
const categoriaRouter = require("./routers/categoriaRouter");
const usuarioRouter = require("./routers/usuarioRouter");
const movimentacaoRouter = require("./routers/movimentacaoRouter");

const sequelize = require("./config/db");
require("./associacoes");

const app = express();

// Permitir comunicação com o React
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json());

// Configuração da sessão
app.use(session({
    name: "cyberguard.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: new SQLiteStore({
        db: "sessoes.sqlite",
        dir: "./"
    }),
    cookie: {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: "lax",
        secure: false
    }
}));

// Inicializar Passport
app.use(passport.initialize());
app.use(passport.session());

// Rotas
app.use("/produtos", produtoRouter);
app.use("/fornecedor", fornecedorRouter);
app.use("/estoque", estoqueRouter);
app.use("/categoria", categoriaRouter);
app.use("/usuario", usuarioRouter);
app.use("/movimentacao", movimentacaoRouter);

// Inicializar servidor
async function iniciarServidor() {
    try {
        await sequelize.authenticate();
        console.log("Banco conectado com sucesso!");

        await sequelize.sync();
        console.log("Tabelas sincronizadas!");

        app.listen(3000, () => {
            console.log("Servidor rodando na porta 3000!");
        });

    } catch (erro) {
        console.error("Erro ao conectar ou sincronizar o banco:", erro);
    }
}

iniciarServidor();
