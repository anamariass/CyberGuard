const sequelize = require('./config/db');

async function migrar() {
    try {
        await sequelize.authenticate();

        const [categorias] = await sequelize.query(`
            SELECT id FROM categorias
            WHERE nome = 'Informática'
        `);

        if (categorias.length === 0) {
            throw new Error('Categoria Informática não encontrada!');
        }

        const [produtos] = await sequelize.query(`
            SELECT id FROM Produtos
            WHERE nome = 'Teclado'
        `);

        if (produtos.length === 0) {
            await sequelize.query(`
                INSERT INTO Produtos
                (nome, descricao, quantidade, preco, dataentrada,
                 categoria, categoriaId, createdAt, updatedAt)
                VALUES
                ('Teclado', 'Teclado', 10, 80, NULL,
                 'Informática', :categoriaId, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
            `, {
                replacements: { categoriaId: categorias[0].id }
            });

            console.log('Teclado cadastrado em Produtos!');
        } else {
            console.log('Teclado já cadastrado. Nenhum duplicado criado.');
        }

    } catch (erro) {
        console.error('Erro:', erro);
    } finally {
        await sequelize.close();
    }
}

migrar();
