import { doacaoService } from "../services/doacao.service.js";

export const doacaoController = {
  async list(_request, response) {
    const doacoes = await doacaoService.list();
    response.json(doacoes);
  },

  async getById(request, response) {
    const doacao = await doacaoService.getById(request.params.id);
    response.json(doacao);
  },

  async create(request, response) {
    const doacao = await doacaoService.create(request.body ?? {});
    response.status(201).json(doacao);
  },

  async updateStatus(request, response) {
    const doacao = await doacaoService.updateStatus(request.params.id, request.body?.status_doacao);
    response.json(doacao);
  },

  async remove(request, response) {
    await doacaoService.remove(request.params.id);
    response.status(204).send();
  },
};
