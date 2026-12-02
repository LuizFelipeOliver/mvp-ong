import { authService } from "../services/auth.service.js";

export const authController = {
  async login(request, response) {
    const result = await authService.login(request.body ?? {});
    response.json(result);
  },

  async me(request, response) {
    const usuario = await authService.getProfile(request.user.id);
    response.json({ usuario });
  },
};
