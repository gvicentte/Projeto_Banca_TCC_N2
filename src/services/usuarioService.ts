import { request } from './api';
import type { Usuario } from '../models/Usuario';

export const usuarioService = {
  listar: () => request<Usuario[]>('/usuarios'),
  buscarPorId: (id: number) => request<Usuario>(`/usuarios/${id}`),
  buscarPorEmail: (email: string) => request<Usuario[]>(`/usuarios?email=${encodeURIComponent(email)}`),
  criar: (dados: Omit<Usuario, 'id'>) =>
    request<Usuario>('/usuarios', { method: 'POST', body: JSON.stringify(dados) }),
};
