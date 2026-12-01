
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const produtoFornecedor = sequelize.define('ProdutoFornecedor', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    produtoId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    fornecedorId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }

}, {
    tableName: 'produto_fornecedor',
    timestamps: false
});

module.exports = produtoFornecedor;
