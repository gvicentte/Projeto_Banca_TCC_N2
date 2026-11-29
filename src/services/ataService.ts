import { criarCrudService, request } from './api';
import type { AtaBanca, NovaAta } from '../models/AtaBanca';

export const ataService = {
  ...criarCrudService<AtaBanca, NovaAta>('atas'),
  listarPorBancaId: (bancaId: number) => request<AtaBanca[]>(`/atas?bancaId=${bancaId}`),
};
