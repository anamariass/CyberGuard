
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const bcrypt = require("bcrypt");

const Usuario = require("../models/usuario");

// Estratégia de autenticação
passport.use(
    new LocalStrategy(
        {
            usernameField: "email",
            passwordField: "senha"
        },
        async (email, senha, done) => {
            try {
                const usuario = await Usuario.findOne({
                    where: { email }
                });

                if (!usuario) {
                    return done(null, false, {
                        message: "Email ou senha incorretos."
                    });
                }

                const senhaCorreta = await bcrypt.compare(
                    senha,
                    usuario.senha
                );

                if (!senhaCorreta) {
                    return done(null, false, {
                        message: "Email ou senha incorretos."
                    });
                }

                return done(null, usuario);

            } catch (erro) {
                return done(erro);
            }
        }
    )
);

// Guardar somente o ID na sessão
passport.serializeUser((usuario, done) => {
    done(null, usuario.id);
});

// Recuperar o usuário pelo ID
passport.deserializeUser(async (id, done) => {
    try {
        const usuario = await Usuario.findByPk(id);

        if (!usuario) {
            return done(null, false);
        }

        return done(null, usuario);

    } catch (erro) {
        return done(erro);
    }
});

module.exports = passport;
