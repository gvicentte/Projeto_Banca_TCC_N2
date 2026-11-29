import { criarCrudService, request } from './api';
import type { NovaNotificacao, Notificacao } from '../models/Notificacao';

const crud = criarCrudService<Notificacao, NovaNotificacao>('notificacoes');

export const notificacaoService = {
  ...crud,
  listarPorUsuarioId: (usuarioId: number) =>
    request<Notificacao[]>(`/notificacoes?usuarioId=${usuarioId}&_sort=enviadaEm&_order=desc`),
  marcarComoLida: (id: number) => crud.atualizar(id, { lida: true }),
};
