import { session } from "../state/session.js";

let onUnauthorized = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export async function apiRequest(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth && session.getToken()) headers.Authorization = `Bearer ${session.getToken()}`;

  const options =
    body !== undefined ? { method, headers, body: JSON.stringify(body) } : { method, headers };

  let res;
  try {
    res = await fetch(`/api${path}`, options);
  } catch {
    throw new Error("Não foi possível conectar à API. Verifique se o servidor está rodando.");
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message = data?.error ?? `Erro HTTP ${res.status}`;
    if (res.status === 401 && auth) {
      session.clear();
      onUnauthorized?.(message);
    }
    throw new Error(message);
  }
  return data;
}
