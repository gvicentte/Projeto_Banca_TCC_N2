import { criarCrudService, request } from './api';
import type { NovoTcc, Tcc } from '../models/Tcc';

const crud = criarCrudService<Tcc, NovoTcc>('tccs');

export const tccService = {
  ...crud,
  criar: (dados: NovoTcc) =>
    request<Tcc>('/tccs', {
      method: 'POST',
      body: JSON.stringify({ ...dados, status: 'EM_ANDAMENTO', criadoEm: new Date().toISOString() }),
    }),
  buscarPorAlunoId: (alunoId: number) => request<Tcc[]>(`/tccs?alunoId=${alunoId}`),
  listarPorOrientadorId: (orientadorId: number) =>
    request<Tcc[]>(`/tccs?orientadorId=${orientadorId}`),
  atualizarStatus: (id: number, status: Tcc['status']) => crud.atualizar(id, { status }),
};
