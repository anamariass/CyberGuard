// VERIFICAR SE O USUÁRIO ESTÁ AUTENTICADO
function verificarToken(req, res, next) {
    if (req.isAuthenticated && req.isAuthenticated()) {
        req.usuario = req.user;
        return next();
    }

    return res.status(401).json({
        mensagem: "Acesso negado. Faça login."
    });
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