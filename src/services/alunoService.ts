import { criarCrudService, request } from './api';
import type { Aluno, NovoAluno } from '../models/Aluno';

export const alunoService = {
  ...criarCrudService<Aluno, NovoAluno>('alunos'),
  buscarPorUsuarioId: async (usuarioId: number): Promise<Aluno | null> => {
    const encontrados = await request<Aluno[]>(`/alunos?usuarioId=${usuarioId}`);
    return encontrados[0] ?? null;
  },
};
