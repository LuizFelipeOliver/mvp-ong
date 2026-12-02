import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { catalogoController } from "../controllers/catalogo.controller.js";
import { doacaoController } from "../controllers/doacao.controller.js";
import { doadorController } from "../controllers/doador.controller.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

// Públicas
router.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});
router.post("/auth/login", authController.login);

// Protegidas (JWT)
router.get("/auth/me", requireAuth, authController.me);

router.get("/doadores", requireAuth, doadorController.list);
router.get("/doadores/:id", requireAuth, doadorController.getById);
router.post("/doadores", requireAuth, doadorController.create);
router.put("/doadores/:id", requireAuth, doadorController.update);
router.delete("/doadores/:id", requireAuth, doadorController.remove);

router.get("/categorias", requireAuth, catalogoController.listCategorias);
router.post("/categorias", requireAuth, catalogoController.createCategoria);
router.get("/itens", requireAuth, catalogoController.listItens);
router.post("/itens", requireAuth, catalogoController.createItem);
router.get("/campanhas", requireAuth, catalogoController.listCampanhas);
router.post("/campanhas", requireAuth, catalogoController.createCampanha);

router.get("/doacoes", requireAuth, doacaoController.list);
router.get("/doacoes/:id", requireAuth, doacaoController.getById);
router.post("/doacoes", requireAuth, doacaoController.create);
router.patch("/doacoes/:id/status", requireAuth, doacaoController.updateStatus);
router.delete("/doacoes/:id", requireAuth, doacaoController.remove);

export default router;
