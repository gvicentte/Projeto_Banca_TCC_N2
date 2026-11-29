import { request } from './api';
import type { ArquivoTcc } from '../models/ArquivoTcc';

export const arquivoService = {
  listarPorTccId: (tccId: number) => request<ArquivoTcc[]>(`/arquivos?tccId=${tccId}`),
  criar: (dados: Omit<ArquivoTcc, 'id'>) =>
    request<ArquivoTcc>('/arquivos', { method: 'POST', body: JSON.stringify(dados) }),
  atualizarStatus: (id: number, status: ArquivoTcc['status'], observacao?: string) =>
    request<ArquivoTcc>(`/arquivos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, observacao }),
    }),
};
