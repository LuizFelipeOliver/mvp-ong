import { AppError } from "../middlewares/error-handler.js";

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseId(value, label = "ID") {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`${label} inválido.`, 400, "INVALID_ID");
  }
  return id;
}

export function requireText(value, label, { min = 2, max = 150 } = {}) {
  const text = String(value ?? "").trim();
  if (text.length < min || text.length > max) {
    throw new AppError(
      `${label} deve ter entre ${min} e ${max} caracteres.`,
      400,
      "VALIDATION_ERROR",
    );
  }
  return text;
}

export function optionalText(value, label, max = 255) {
  const text = String(value ?? "").trim();
  if (!text) return null;
  if (text.length > max) {
    throw new AppError(`${label} deve ter no máximo ${max} caracteres.`, 400, "VALIDATION_ERROR");
  }
  return text;
}

export function requireEmail(value) {
  const email = String(value ?? "")
    .trim()
    .toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 100) {
    throw new AppError("Informe um e-mail válido.", 400, "VALIDATION_ERROR");
  }
  return email;
}

export function nonNegativeNumber(value, label, { integer = false } = {}) {
  const num = Number(value ?? 0);
  const valid = integer ? Number.isInteger(num) : Number.isFinite(num);
  if (!valid || num < 0) {
    throw new AppError(
      `${label} deve ser um valor ${integer ? "inteiro " : ""}não negativo.`,
      400,
      "VALIDATION_ERROR",
    );
  }
  return num;
}

export function parseDate(value, label, { required = true } = {}) {
  const text = String(value ?? "").trim();
  if (!text) {
    if (required)
      throw new AppError(`${label} é obrigatória (AAAA-MM-DD).`, 400, "VALIDATION_ERROR");
    return null;
  }
  const match = DATE_RE.exec(text);
  if (!match) {
    throw new AppError(`${label} deve estar no formato AAAA-MM-DD.`, 400, "VALIDATION_ERROR");
  }
  const [, y, m, d] = match.map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() + 1 !== m || date.getUTCDate() !== d) {
    throw new AppError(`${label} inválida.`, 400, "VALIDATION_ERROR");
  }
  return text;
}
