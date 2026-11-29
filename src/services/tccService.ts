import { request } from './api';
import type { Tcc, NovoTcc } from '../models/Tcc';

export const tccService = {
  listar: () => request<Tcc[]>('/tccs'),
  buscarPorId: (id: number) => request<Tcc>(`/tccs/${id}`),
  buscarPorAlunoId: (alunoId: number) => request<Tcc[]>(`/tccs?alunoId=${alunoId}`),
  criar: (dados: NovoTcc) =>
    request<Tcc>('/tccs', {
      method: 'POST',
      body: JSON.stringify({ ...dados, status: 'EM_ANDAMENTO', criadoEm: new Date().toISOString() }),
    }),
  atualizarStatus: (id: number, status: Tcc['status']) =>
    request<Tcc>(`/tccs/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};
