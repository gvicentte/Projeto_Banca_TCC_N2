import { criarCrudService, request } from './api';
import type { ArquivoTcc, NovoArquivoTcc } from '../models/ArquivoTcc';

const crud = criarCrudService<ArquivoTcc, NovoArquivoTcc>('arquivos');

export const arquivoService = {
  ...crud,
  listarPorTccId: (tccId: number) =>
    request<ArquivoTcc[]>(`/arquivos?tccId=${tccId}&_sort=versao&_order=desc`),
  atualizarStatus: (id: number, status: ArquivoTcc['status'], observacao?: string) =>
    crud.atualizar(id, { status, observacao }),
};
