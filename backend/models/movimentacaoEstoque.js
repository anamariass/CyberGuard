
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const movimentacaoEstoque = sequelize.define('MovimentacaoEstoque', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    tipo: {
        type: DataTypes.STRING,
        allowNull: false
    },

    quantidade: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    data: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },

    descricao: {
        type: DataTypes.STRING,
        allowNull: true
    },

    produtoId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    usuarioId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }

}, {
    tableName: 'movimentacoes_estoque',
    timestamps: true
});

module.exports = movimentacaoEstoque;
