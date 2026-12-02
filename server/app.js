import express from "express";
import { errorHandler } from "./middlewares/error-handler.js";
import apiRoutes from "./routes/index.js";

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use("/api", apiRoutes);

  app.use("/api", (_request, response) => {
    response.status(404).json({
      error: "Rota não encontrada.",
      code: "NOT_FOUND",
    });
  });

  app.use(errorHandler);

  return app;
}
