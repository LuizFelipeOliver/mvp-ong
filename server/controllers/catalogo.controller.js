import { catalogoService } from "../services/catalogo.service.js";

export const catalogoController = {
  async listCategorias(_request, response) {
    const categorias = await catalogoService.listCategorias();
    response.json(categorias);
  },

  async createCategoria(request, response) {
    const categoria = await catalogoService.createCategoria(request.body ?? {});
    response.status(201).json(categoria);
  },

  async listItens(_request, response) {
    const itens = await catalogoService.listItens();
    response.json(itens);
  },

  async createItem(request, response) {
    const item = await catalogoService.createItem(request.body ?? {});
    response.status(201).json(item);
  },

  async listCampanhas(_request, response) {
    const campanhas = await catalogoService.listCampanhas();
    response.json(campanhas);
  },

  async createCampanha(request, response) {
    const campanha = await catalogoService.createCampanha(request.body ?? {});
    response.status(201).json(campanha);
  },
};
