import { withTransaction } from "../db/pool.js";
import { AppError } from "../middlewares/error-handler.js";
import { catalogoRepository } from "../repositories/catalogo.repository.js";
import { doacaoRepository } from "../repositories/doacao.repository.js";
import { nonNegativeNumber, optionalText, parseDate, parseId } from "../utils/validate.js";

const VALID_STATUS = new Set(["pendente", "recebida", "cancelada"]);

function normalizeItens(rawItens) {
  if (!Array.isArray(rawItens)) return [];
  const grouped = new Map();

  for (const entry of rawItens) {
    const id_item = parseId(entry?.id_item, "Item da doação");
    const quantidade = Number(entry?.quantidade);
    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      throw new AppError(
        "Quantidade de cada item deve ser um inteiro maior que zero.",
        400,
        "VALIDATION_ERROR",
      );
    }
    grouped.set(id_item, (grouped.get(id_item) ?? 0) + quantidade);
  }

  return Array.from(grouped, ([id_item, quantidade]) => ({ id_item, quantidade }));
}

async function adjustEstoque(itens, factor, conn) {
  for (const { id_item, quantidade } of itens) {
    await catalogoRepository.updateItemEstoque(id_item, quantidade * factor, conn);
  }
}

export const doacaoService = {
  list: () => doacaoRepository.findAll(),

  async getById(rawId) {
    const doacao = await doacaoRepository.findById(parseId(rawId, "ID de doação"));
    if (!doacao) throw new AppError("Doação não encontrada.", 404, "NOT_FOUND");
    return doacao;
  },

  create(body) {
    const id_doador = parseId(body?.id_doador, "Doador");
    const id_campanha = body?.id_campanha ? parseId(body.id_campanha, "Campanha") : null;
    const data_doacao = parseDate(body?.data_doacao, "Data da doação");
    const valor_financeiro = nonNegativeNumber(body?.valor_financeiro, "Valor financeiro");
    const status_doacao = String(body?.status_doacao ?? "recebida").trim();
    const observacao = optionalText(body?.observacao, "Observação", 255);
    const itens = normalizeItens(body?.itens);

    if (!VALID_STATUS.has(status_doacao)) {
      throw new AppError("Status da doação inválido.", 400, "VALIDATION_ERROR");
    }
    if (itens.length === 0 && valor_financeiro === 0) {
      throw new AppError(
        "Informe ao menos um item ou um valor financeiro maior que zero.",
        400,
        "VALIDATION_ERROR",
      );
    }

    return withTransaction(async (conn) => {
      const id_doacao = await doacaoRepository.create(
        { id_doador, id_campanha, data_doacao, valor_financeiro, status_doacao, observacao },
        conn,
      );
      for (const item of itens) {
        await doacaoRepository.addItem({ id_doacao, ...item }, conn);
      }
      if (status_doacao === "recebida") {
        await adjustEstoque(itens, 1, conn);
      }
      return doacaoRepository.findById(id_doacao, conn);
    });
  },

  updateStatus(rawId, rawStatus) {
    const id = parseId(rawId, "ID de doação");
    const nextStatus = String(rawStatus ?? "").trim();
    if (!VALID_STATUS.has(nextStatus)) {
      throw new AppError(
        "Status inválido. Use pendente, recebida ou cancelada.",
        400,
        "VALIDATION_ERROR",
      );
    }

    return withTransaction(async (conn) => {
      const current = await doacaoRepository.findById(id, conn);
      if (!current) throw new AppError("Doação não encontrada.", 404, "NOT_FOUND");

      if (current.status_doacao !== nextStatus) {
        await doacaoRepository.updateStatus(id, nextStatus, conn);
        const factor =
          (nextStatus === "recebida" ? 1 : 0) - (current.status_doacao === "recebida" ? 1 : 0);
        if (factor !== 0) await adjustEstoque(current.itens, factor, conn);
      }
      return doacaoRepository.findById(id, conn);
    });
  },

  remove(rawId) {
    const id = parseId(rawId, "ID de doação");
    return withTransaction(async (conn) => {
      const current = await doacaoRepository.findById(id, conn);
      if (!current) throw new AppError("Doação não encontrada.", 404, "NOT_FOUND");
      if (current.status_doacao === "recebida") await adjustEstoque(current.itens, -1, conn);
      await doacaoRepository.remove(id, conn);
    });
  },
};
