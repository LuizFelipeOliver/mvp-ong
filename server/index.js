import { createApp } from "./app.js";
import { getConfig } from "./config/env.js";
import { closePool } from "./db/pool.js";

const app = createApp();
const { port } = getConfig();

export const server = app.listen(port, "127.0.0.1", () => {
  console.log(`API disponível em http://127.0.0.1:${server.address().port}`);
});

server.on("close", () => {
  void closePool();
});
