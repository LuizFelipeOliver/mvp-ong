import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getConfig } from "../config/env.js";
import { AppError } from "../middlewares/error-handler.js";
import { usuarioRepository } from "../repositories/usuario.repository.js";

export const authService = {
  async login({ email, senha }) {
    const cleanEmail = String(email ?? "")
      .trim()
      .toLowerCase();
    const password = String(senha ?? "");
    if (!cleanEmail || !password) {
      throw new AppError("Informe e-mail e senha.", 400, "VALIDATION_ERROR");
    }

    const user = await usuarioRepository.findByEmail(cleanEmail);
    if (!user || !user.ativo || !(await bcrypt.compare(password, user.senha_hash))) {
      throw new AppError("E-mail ou senha inválidos.", 401, "INVALID_CREDENTIALS");
    }

    const { jwt: jwtConfig } = getConfig();
    const usuario = {
      id_usuario: user.id_usuario,
      nome: user.nome,
      email: user.email,
      perfil: user.perfil,
    };
    const token = jwt.sign({ sub: usuario.id_usuario, ...usuario }, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn,
    });

    return { token, usuario };
  },

  async getProfile(userId) {
    const usuario = await usuarioRepository.findById(userId);
    if (!usuario || !usuario.ativo) {
      throw new AppError("Usuário não encontrado.", 404, "NOT_FOUND");
    }
    return usuario;
  },
};
