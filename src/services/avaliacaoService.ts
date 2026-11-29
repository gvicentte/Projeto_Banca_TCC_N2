import { criarCrudService, request } from './api';
import type { Avaliacao, NovaAvaliacao } from '../models/Avaliacao';

export const avaliacaoService = {
  ...criarCrudService<Avaliacao, NovaAvaliacao>('avaliacoes'),
  listarPorMembroBancaId: (membroBancaId: number) =>
    request<Avaliacao[]>(`/avaliacoes?membroBancaId=${membroBancaId}`),
};
