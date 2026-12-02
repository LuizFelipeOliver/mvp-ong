const KEY = "mvp_ong_session";

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
};

export const session = {
  getToken: () => read()?.token ?? null,
  getUser: () => read()?.usuario ?? null,
  isAuthenticated: () => Boolean(read()?.token),
  save: (data) =>
    localStorage.setItem(KEY, JSON.stringify({ token: data.token, usuario: data.usuario })),
  clear: () => localStorage.removeItem(KEY),
};
