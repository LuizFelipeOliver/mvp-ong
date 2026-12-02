export function getConfig() {
  return {
    port: Number(process.env.PORT ?? 3001),
    db: {
      host: process.env.DB_HOST ?? "127.0.0.1",
      port: Number(process.env.DB_PORT ?? 3306),
      user: process.env.DB_USER ?? "root",
      password: process.env.DB_PASSWORD ?? "",
      database: process.env.DB_NAME ?? "mvp_ong",
    },
    jwt: {
      secret: process.env.JWT_SECRET ?? "dev-secret-change-me",
      expiresIn: process.env.JWT_EXPIRES_IN ?? "8h",
    },
  };
}
