
const { DataTypes } = require('sequelize');
const sequelize = require('./config/db');

async function migrar() {
    const queryInterface = sequelize.getQueryInterface();

    try {
        await sequelize.authenticate();

        const colunas = await queryInterface.describeTable('estoque');

        if (!colunas.produtoId) {
            await queryInterface.addColumn('estoque', 'produtoId', {
                type: DataTypes.INTEGER,
                allowNull: true,
                references: {
                    model: 'Produtos',
                    key: 'id'
                }
            });

            console.log('Coluna produtoId criada!');
        }

        await sequelize.query(`
            UPDATE estoque
            SET produtoId = (
                SELECT id FROM Produtos
                WHERE nome = 'Teclado'
                LIMIT 1
            )
            WHERE id = 1 AND nome = 'Teclado'
        `);

        console.log('Estoque relacionado ao produto Teclado!');

    } catch (erro) {
        console.error('Erro:', erro);
    } finally {
        await sequelize.close();
    }
}

migrar();
