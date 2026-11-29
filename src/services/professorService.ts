import { criarCrudService, request } from './api';
import type { NovoProfessor, Professor } from '../models/Professor';

export const professorService = {
  ...criarCrudService<Professor, NovoProfessor>('professores'),
  buscarPorUsuarioId: async (usuarioId: number): Promise<Professor | null> => {
    const encontrados = await request<Professor[]>(`/professores?usuarioId=${usuarioId}`);
    return encontrados[0] ?? null;
  },
};
