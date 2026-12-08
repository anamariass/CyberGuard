 
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');


const categoria = sequelize.define('Categoria', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    nome: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },

    descricao: {
        type: DataTypes.STRING,
        allowNull: true
    }

}, {
    tableName: 'categorias',
    timestamps: true
});

module.exports = categoria;
