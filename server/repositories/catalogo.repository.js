import { getPool, queryOne } from "../db/pool.js";

const SELECT_ITEM = `
  SELECT i.id_item, i.id_categoria, c.nome AS categoria_nome,
         i.nome, i.unidade_medida, i.valor_estimado, i.estoque_atual
  FROM item i
  INNER JOIN categoria c ON c.id_categoria = i.id_categoria`;

export const catalogoRepository = {
  async findAllCategorias(db = getPool()) {
    const [rows] = await db.execute(
      "SELECT id_categoria, nome, descricao FROM categoria ORDER BY nome ASC",
    );
    return rows;
  },

  async createCategoria({ nome, descricao }, db = getPool()) {
    const [res] = await db.execute("INSERT INTO categoria (nome, descricao) VALUES (?, ?)", [
      nome,
      descricao,
    ]);
    return queryOne(
      "SELECT id_categoria, nome, descricao FROM categoria WHERE id_categoria = ?",
      [res.insertId],
      db,
    );
  },

  async findAllItens(db = getPool()) {
    const [rows] = await db.execute(`${SELECT_ITEM} ORDER BY c.nome ASC, i.nome ASC`);
    return rows;
  },

  async createItem(
    { id_categoria, nome, unidade_medida, valor_estimado, estoque_atual },
    db = getPool(),
  ) {
    const [res] = await db.execute(
      "INSERT INTO item (id_categoria, nome, unidade_medida, valor_estimado, estoque_atual) VALUES (?, ?, ?, ?, ?)",
      [id_categoria, nome, unidade_medida, valor_estimado, estoque_atual],
    );
    return queryOne(`${SELECT_ITEM} WHERE i.id_item = ?`, [res.insertId], db);
  },

  async updateItemEstoque(idItem, delta, db = getPool()) {
    await db.execute(
      "UPDATE item SET estoque_atual = GREATEST(0, estoque_atual + ?) WHERE id_item = ?",
      [delta, idItem],
    );
  },

  async findAllCampanhas(db = getPool()) {
    const [rows] = await db.execute(
      `SELECT id_campanha, titulo, descricao, meta_financeira, data_inicio, data_fim, ativa, data_criacao
       FROM campanha ORDER BY ativa DESC, data_inicio DESC`,
    );
    return rows;
  },

  async createCampanha(
    { titulo, descricao, meta_financeira, data_inicio, data_fim, ativa },
    db = getPool(),
  ) {
    const [res] = await db.execute(
      `INSERT INTO campanha (titulo, descricao, meta_financeira, data_inicio, data_fim, ativa)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [titulo, descricao, meta_financeira, data_inicio, data_fim, ativa],
    );
    return queryOne(
      `SELECT id_campanha, titulo, descricao, meta_financeira, data_inicio, data_fim, ativa, data_criacao
       FROM campanha WHERE id_campanha = ?`,
      [res.insertId],
      db,
    );
  },
};
