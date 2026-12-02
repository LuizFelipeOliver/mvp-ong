import { AppError } from "../middlewares/error-handler.js";
import { doadorRepository } from "../repositories/doador.repository.js";
import { optionalText, parseId, requireEmail, requireText } from "../utils/validate.js";

function validateDoador(body) {
  return {
    nome: requireText(body?.nome, "Nome", { max: 150 }),
    email: requireEmail(body?.email),
    telefone: optionalText(body?.telefone, "Telefone", 20),
  };
}

export const doadorService = {
  list(search) {
    return doadorRepository.findAll(search);
  },

  async getById(rawId) {
    const doador = await doadorRepository.findById(parseId(rawId, "ID de doador"));
    if (!doador) throw new AppError("Doador não encontrado.", 404, "NOT_FOUND");
    return doador;
  },

  create(payload) {
    return doadorRepository.create(validateDoador(payload));
  },

  async update(rawId, payload) {
    const updated = await doadorRepository.update(
      parseId(rawId, "ID de doador"),
      validateDoador(payload),
    );
    if (!updated) throw new AppError("Doador não encontrado.", 404, "NOT_FOUND");
    return updated;
  },

  async remove(rawId) {
    if (!(await doadorRepository.remove(parseId(rawId, "ID de doador")))) {
      throw new AppError("Doador não encontrado.", 404, "NOT_FOUND");
    }
  },
};
