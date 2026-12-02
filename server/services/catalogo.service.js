import { AppError } from "../middlewares/error-handler.js";
import { catalogoRepository } from "../repositories/catalogo.repository.js";
import {
  nonNegativeNumber,
  optionalText,
  parseDate,
  parseId,
  requireText,
} from "../utils/validate.js";

export const catalogoService = {
  listCategorias: () => catalogoRepository.findAllCategorias(),

  createCategoria(body) {
    return catalogoRepository.createCategoria({
      nome: requireText(body?.nome, "Nome da categoria", { max: 80 }),
      descricao: optionalText(body?.descricao, "Descrição", 255),
    });
  },

  listItens: () => catalogoRepository.findAllItens(),

  createItem(body) {
    return catalogoRepository.createItem({
      id_categoria: parseId(body?.id_categoria, "Categoria"),
      nome: requireText(body?.nome, "Nome do item", { max: 120 }),
      unidade_medida: optionalText(body?.unidade_medida, "Unidade de medida", 20) ?? "un",
      valor_estimado: nonNegativeNumber(body?.valor_estimado, "Valor estimado"),
      estoque_atual: nonNegativeNumber(body?.estoque_atual, "Estoque inicial", { integer: true }),
    });
  },

  listCampanhas: () => catalogoRepository.findAllCampanhas(),

  createCampanha(body) {
    const data_inicio = parseDate(body?.data_inicio, "Data de início");
    const data_fim = parseDate(body?.data_fim, "Data de fim", { required: false });
    if (data_fim && data_fim < data_inicio) {
      throw new AppError(
        "Data de fim deve ser igual ou posterior à data de início.",
        400,
        "VALIDATION_ERROR",
      );
    }

    return catalogoRepository.createCampanha({
      titulo: requireText(body?.titulo, "Título da campanha", { max: 150 }),
      descricao: requireText(body?.descricao, "Descrição da campanha", { max: 500 }),
      meta_financeira: nonNegativeNumber(body?.meta_financeira, "Meta financeira"),
      data_inicio,
      data_fim,
      ativa: body?.ativa === undefined ? true : Boolean(body.ativa),
    });
  },
};
