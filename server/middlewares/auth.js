import jwt from "jsonwebtoken";
import { getConfig } from "../config/env.js";
import { AppError } from "./error-handler.js";

export function requireAuth(req, _res, next) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : "";

  if (!token) {
    throw new AppError("Token de autenticação não informado.", 401, "UNAUTHORIZED");
  }

  try {
    const payload = jwt.verify(token, getConfig().jwt.secret);
    req.user = {
      id: payload.sub,
      nome: payload.nome,
      email: payload.email,
      perfil: payload.perfil,
    };
    next();
  } catch (error) {
    const expired = error.name === "TokenExpiredError";
    throw new AppError(
      expired ? "Sessão expirada. Faça login novamente." : "Token inválido.",
      401,
      expired ? "TOKEN_EXPIRED" : "INVALID_TOKEN",
    );
  }
}
