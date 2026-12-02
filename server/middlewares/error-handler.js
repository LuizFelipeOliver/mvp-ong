export class AppError extends Error {
  constructor(message, statusCode = 400, code = "BAD_REQUEST") {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

const MYSQL_ERRORS = {
  ER_DUP_ENTRY: [409, "DUPLICATE_ENTRY", "Já existe um registro com os mesmos dados únicos."],
  ER_NO_REFERENCED_ROW_2: [400, "INVALID_REFERENCE", "Registro relacionado não encontrado."],
  ER_ROW_IS_REFERENCED_2: [
    409,
    "RESOURCE_IN_USE",
    "Registro em uso por outros dados; não pode ser excluído.",
  ],
  ER_CHECK_CONSTRAINT_VIOLATED: [
    400,
    "VALIDATION_ERROR",
    "Os dados violam uma regra de validação.",
  ],
  ER_TRUNCATED_WRONG_VALUE: [400, "VALIDATION_ERROR", "Formato de dado inválido."],
  ER_DATA_TOO_LONG: [400, "VALIDATION_ERROR", "Um dos campos excede o tamanho máximo permitido."],
};

export function errorHandler(error, _req, res, _next) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ error: error.message, code: error.code });
  }

  if (error?.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ error: "JSON inválido no corpo da requisição.", code: "INVALID_JSON" });
  }

  const mapped = MYSQL_ERRORS[error?.code];
  if (mapped) {
    const [status, code, message] = mapped;
    return res.status(status).json({ error: message, code });
  }

  console.error(error);
  return res.status(500).json({ error: "Erro interno no servidor.", code: "INTERNAL_ERROR" });
}
