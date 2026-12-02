import { getPool, queryOne } from "../db/pool.js";

export const doadorRepository = {
  async findAll(search = "", db = getPool()) {
    const term = search.trim();
    const sql = term
      ? "SELECT id_doador, nome, email, telefone, data_cadastro FROM doador WHERE nome LIKE ? OR email LIKE ? ORDER BY nome ASC"
      : "SELECT id_doador, nome, email, telefone, data_cadastro FROM doador ORDER BY nome ASC";
    const [rows] = await db.execute(sql, term ? [`%${term}%`, `%${term}%`] : []);
    return rows;
  },

  findById(id, db = getPool()) {
    return queryOne(
      "SELECT id_doador, nome, email, telefone, data_cadastro FROM doador WHERE id_doador = ? LIMIT 1",
      [id],
      db,
    );
  },

  async create({ nome, email, telefone }, db = getPool()) {
    const [res] = await db.execute("INSERT INTO doador (nome, email, telefone) VALUES (?, ?, ?)", [
      nome,
      email,
      telefone,
    ]);
    return this.findById(res.insertId, db);
  },

  async update(id, { nome, email, telefone }, db = getPool()) {
    const [res] = await db.execute(
      "UPDATE doador SET nome = ?, email = ?, telefone = ? WHERE id_doador = ?",
      [nome, email, telefone, id],
    );
    return res.affectedRows > 0 ? this.findById(id, db) : null;
  },

  async remove(id, db = getPool()) {
    const [res] = await db.execute("DELETE FROM doador WHERE id_doador = ?", [id]);
    return res.affectedRows > 0;
  },
};
