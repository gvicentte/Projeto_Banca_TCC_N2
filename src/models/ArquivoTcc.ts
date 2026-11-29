export type TipoArquivoTcc = 'PRE_BANCA' | 'VERSAO_CORRIGIDA' | 'VERSAO_FINAL';
export type StatusArquivoTcc = 'PENDENTE' | 'APROVADO_ORIENTADOR' | 'REJEITADO' | 'PUBLICADO';

export interface ArquivoTcc {
  id: number;
  tccId: number;
  enviadoPor: number;
  tipo: TipoArquivoTcc;
  versao: number;
  nomeOriginal: string;
  caminhoStorage: string;
  mimeType: string;
  tamanhoBytes: number;
  hashSha256?: string;
  enviadoEm: string;
  status: StatusArquivoTcc;
  observacao?: string;
}

export type NovoArquivoTcc = Omit<ArquivoTcc, 'id'>;
