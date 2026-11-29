import { criarCrudService, request } from './api';
import type { MembroBanca, NovoMembroBanca } from '../models/MembroBanca';

export const membroBancaService = {
  ...criarCrudService<MembroBanca, NovoMembroBanca>('membrosBanca'),
  listarPorBancaId: (bancaId: number) =>
    request<MembroBanca[]>(`/membrosBanca?bancaId=${bancaId}`),
  listarPorProfessorId: (professorId: number) =>
    request<MembroBanca[]>(`/membrosBanca?professorId=${professorId}`),
};
