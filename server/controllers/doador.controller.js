import { doadorService } from "../services/doador.service.js";

export const doadorController = {
  async list(request, response) {
    const doadores = await doadorService.list(String(request.query.q ?? ""));
    response.json(doadores);
  },

  async getById(request, response) {
    const doador = await doadorService.getById(request.params.id);
    response.json(doador);
  },

  async create(request, response) {
    const doador = await doadorService.create(request.body ?? {});
    response.status(201).json(doador);
  },

  async update(request, response) {
    const doador = await doadorService.update(request.params.id, request.body ?? {});
    response.json(doador);
  },

  async remove(request, response) {
    await doadorService.remove(request.params.id);
    response.status(204).send();
  },
};
