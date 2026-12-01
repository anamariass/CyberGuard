
const { DataTypes } = require('sequelize');
const sequelize = require('./config/db');

const queryInterface = sequelize.getQueryInterface();

async function migrar() {
    try {
        console.log('Iniciando migração...');

        await sequelize.authenticate();

        const tabelas = await queryInterface.showAllTables();

        // Criar tabela de categorias
        if (!tabelas.includes('categorias')) {
            await queryInterface.createTable('categorias', {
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
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false
                },
                updatedAt: {
                    type: DataTypes.DATE,
                    allowNull: false
                }
            });

            console.log('Tabela categorias criada!');
        }

        // Adicionar categoriaId em Produtos
        const colunas = await queryInterface.describeTable('Produtos');

        if (!colunas.categoriaId) {
            await queryInterface.addColumn('Produtos', 'categoriaId', {
                type: DataTypes.INTEGER,
                allowNull: true,
                references: {
                    model: 'categorias',
                    key: 'id'
                }
            });

            console.log('Coluna categoriaId criada!');
        }

        // Cadastrar categorias
        const agora = new Date();

        await sequelize.query(`
            INSERT OR IGNORE INTO categorias
            (nome, descricao, createdAt, updatedAt)
            VALUES
            ('impressão', 'Materiais de impressão', :agora, :agora),
            ('Informática', 'Equipamentos de informática', :agora, :agora)
        `, {
            replacements: { agora }
        });

        // Relacionar Resma de folha à categoria
        await sequelize.query(`
            UPDATE Produtos
            SET categoriaId = (
                SELECT id FROM categorias
                WHERE nome = 'impressão'
            )
            WHERE categoria = 'impressão'
        `);

        console.log('Categorias cadastradas e produto relacionado!');

    } catch (erro) {
        console.error('Erro durante a migração:', erro);
    } finally {
        await sequelize.close();
    }
}

migrar();
