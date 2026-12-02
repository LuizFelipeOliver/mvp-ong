export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export const formatCurrency = (value) =>
  Number(value ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function formatDate(dateString) {
  if (!dateString) return "—";
  const [y, m, d] = String(dateString).slice(0, 10).split("-");
  return y && m && d ? `${d}/${m}/${y}` : String(dateString);
}

export function todayIso() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

export function showFeedback(container, type, text) {
  const box = container.querySelector("#feedback");
  if (box) box.innerHTML = text ? `<div class="alert ${type}">${escapeHtml(text)}</div>` : "";
}

export function selectOptions(items, valueKey, labelFn, placeholder) {
  const head = placeholder ? `<option value="">${escapeHtml(placeholder)}</option>` : "";
  return (
    head +
    items
      .map((item) => `<option value="${item[valueKey]}">${escapeHtml(labelFn(item))}</option>`)
      .join("")
  );
}
