import { getPool } from "../db/pool.js";

const SELECT_DOACAO = `
  SELECT d.id_doacao, d.id_doador, dr.nome AS doador_nome,
         d.id_campanha, c.titulo AS campanha_titulo,
         d.data_doacao, d.valor_financeiro, d.status_doacao,
         d.observacao, d.data_registro
  FROM doacao d
  INNER JOIN doador dr ON dr.id_doador = d.id_doador
  LEFT JOIN campanha c ON c.id_campanha = d.id_campanha`;

async function attachItens(doacoes, db) {
  if (doacoes.length === 0) return [];
  const ids = doacoes.map((d) => d.id_doacao);
  const [rows] = await db.execute(
    `SELECT di.id_doacao, di.id_item, i.nome, i.unidade_medida, di.quantidade
     FROM doacao_item di
     INNER JOIN item i ON i.id_item = di.id_item
     WHERE di.id_doacao IN (${ids.map(() => "?").join(", ")})
     ORDER BY i.nome ASC`,
    ids,
  );

  const byDoacao = new Map();
  for (const { id_doacao, ...item } of rows) {
    (byDoacao.get(id_doacao) ?? byDoacao.set(id_doacao, []).get(id_doacao)).push(item);
  }
  return doacoes.map((d) => ({ ...d, itens: byDoacao.get(d.id_doacao) ?? [] }));
}

export const doacaoRepository = {
  async findAll(db = getPool()) {
    const [rows] = await db.execute(
      `${SELECT_DOACAO} ORDER BY d.data_doacao DESC, d.id_doacao DESC`,
    );
    return attachItens(rows, db);
  },

  async findById(id, db = getPool()) {
    const [rows] = await db.execute(`${SELECT_DOACAO} WHERE d.id_doacao = ? LIMIT 1`, [id]);
    return rows.length ? (await attachItens(rows, db))[0] : null;
  },

  async create(
    { id_doador, id_campanha, data_doacao, valor_financeiro, status_doacao, observacao },
    db = getPool(),
  ) {
    const [res] = await db.execute(
      `INSERT INTO doacao (id_doador, id_campanha, data_doacao, valor_financeiro, status_doacao, observacao)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id_doador, id_campanha, data_doacao, valor_financeiro, status_doacao, observacao],
    );
    return res.insertId;
  },

  async addItem({ id_doacao, id_item, quantidade }, db = getPool()) {
    await db.execute("INSERT INTO doacao_item (id_doacao, id_item, quantidade) VALUES (?, ?, ?)", [
      id_doacao,
      id_item,
      quantidade,
    ]);
  },

  async updateStatus(id, status, db = getPool()) {
    const [res] = await db.execute("UPDATE doacao SET status_doacao = ? WHERE id_doacao = ?", [
      status,
      id,
    ]);
    return res.affectedRows > 0;
  },

  async remove(id, db = getPool()) {
    const [res] = await db.execute("DELETE FROM doacao WHERE id_doacao = ?", [id]);
    return res.affectedRows > 0;
  },
};
