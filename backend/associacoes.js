
const Produto = require('./models/produto');
const Fornecedor = require('./models/fornecedor');
const Estoque = require('./models/estoque');
const Categoria = require('./models/categoria');
const Usuario = require('./models/usuario');
const MovimentacaoEstoque = require('./models/movimentacaoEstoque');
const ProdutoFornecedor = require('./models/produtoFornecedor');

// 1-1: Produto e Estoque
Produto.hasOne(Estoque, {
    foreignKey: 'produtoId',
    as: 'estoque'
});

Estoque.belongsTo(Produto, {
    foreignKey: 'produtoId',
    as: 'produto'
});

// 1-N: Categoria e Produto
Categoria.hasMany(Produto, {
    foreignKey: 'categoriaId',
    as: 'produtos'
});

Produto.belongsTo(Categoria, {
    foreignKey: 'categoriaId',
    as: 'categoria'
});

// N-N: Produto e Fornecedor
Produto.belongsToMany(Fornecedor, {
    through: ProdutoFornecedor,
    foreignKey: 'produtoId',
    otherKey: 'fornecedorId',
    as: 'fornecedores'
});

Fornecedor.belongsToMany(Produto, {
    through: ProdutoFornecedor,
    foreignKey: 'fornecedorId',
    otherKey: 'produtoId',
    as: 'produtos'
});

// 1-N: Produto e MovimentacaoEstoque
Produto.hasMany(MovimentacaoEstoque, {
    foreignKey: 'produtoId',
    as: 'movimentacoes'
});

MovimentacaoEstoque.belongsTo(Produto, {
    foreignKey: 'produtoId',
    as: 'produto'
});

// 1-N: Usuario e MovimentacaoEstoque
Usuario.hasMany(MovimentacaoEstoque, {
    foreignKey: 'usuarioId',
    as: 'movimentacoes'
});

MovimentacaoEstoque.belongsTo(Usuario, {
    foreignKey: 'usuarioId',
    as: 'usuario'
});

module.exports = {
    Produto,
    Fornecedor,
    Estoque,
    Categoria,
    Usuario,
    MovimentacaoEstoque,
    ProdutoFornecedor
};
