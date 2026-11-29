import { criarCrudService, request } from './api';
import type { NovoUsuario, Usuario } from '../models/Usuario';

export const usuarioService = {
  ...criarCrudService<Usuario, NovoUsuario>('usuarios'),
  buscarPorEmail: (email: string) =>
    request<Usuario[]>(`/usuarios?email=${encodeURIComponent(email)}`),
  autenticar: async (email: string, senha: string): Promise<Usuario | null> => {
    const encontrados = await request<Usuario[]>(
      `/usuarios?email=${encodeURIComponent(email)}&senha=${encodeURIComponent(senha)}&ativo=true`
    );
    return encontrados[0] ?? null;
  },
};
