
const jwt = require("jsonwebtoken");

// VERIFICAR SE O USUÁRIO ESTÁ AUTENTICADO
function verificarToken(req, res, next) {
    const autorizacao = req.headers.authorization;

    if (!autorizacao || !autorizacao.startsWith("Bearer ")) {
        return res.status(401).json({
            mensagem: "Acesso negado. Faça login."
        });
    }

    const token = autorizacao.split(" ")[1];

    try {
        const dados = jwt.verify(token, process.env.JWT_SECRET);

        req.usuario = dados;

        next();

    } catch (erro) {
        return res.status(401).json({
            mensagem: "Token inválido ou expirado."
        });
    }
}

// VERIFICAR O TIPO DE USUÁRIO
function autorizar(...tiposPermitidos) {
    return (req, res, next) => {

        if (!req.usuario || !tiposPermitidos.includes(req.usuario.tipo)) {
            return res.status(403).json({
                mensagem: "Você não tem permissão para acessar esta área."
            });
        }

        next();
    };
}

module.exports = {
    verificarToken,
    autorizar
};
