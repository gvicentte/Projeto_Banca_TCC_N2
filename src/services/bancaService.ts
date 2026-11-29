import { criarCrudService, request } from './api';
import type { Banca, NovaBanca } from '../models/Banca';

export const bancaService = {
  ...criarCrudService<Banca, NovaBanca>('bancas'),
  listarPorTccId: (tccId: number) => request<Banca[]>(`/bancas?tccId=${tccId}`),
  listarPorSalaId: (salaId: number) => request<Banca[]>(`/bancas?salaId=${salaId}`),
};
