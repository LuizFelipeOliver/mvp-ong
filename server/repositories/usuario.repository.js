import { getPool, queryOne } from "../db/pool.js";

export const usuarioRepository = {
  findByEmail(email, db = getPool()) {
    return queryOne(
      "SELECT id_usuario, nome, email, senha_hash, perfil, ativo FROM usuario WHERE email = ? LIMIT 1",
      [email],
      db,
    );
  },

  findById(id, db = getPool()) {
    return queryOne(
      "SELECT id_usuario, nome, email, perfil, ativo, data_cadastro FROM usuario WHERE id_usuario = ? LIMIT 1",
      [id],
      db,
    );
  },
};
