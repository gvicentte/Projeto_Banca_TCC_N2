export type ModalidadeBanca = 'PRESENCIAL' | 'REMOTA' | 'HIBRIDA';
export type StatusBanca = 'SOLICITADA' | 'CONFIRMADA' | 'REALIZADA' | 'CANCELADA' | 'REAGENDADA';
export type ResultadoBanca = 'APROVADO' | 'APROVADO_COM_RESSALVAS' | 'REPROVADO';

export interface Banca {
  id: number;
  tccId: number;
  salaId: number | null; // nulo quando a banca é remota
  arquivoAvaliadoId: number;
  dataHoraInicio: string; // ISO 8601, ex.: "2026-11-25T10:00:00"
  duracaoMinutos: number;
  modalidade: ModalidadeBanca;
  linkRemoto?: string;
  status: StatusBanca;
  notaFinal?: number | null;
  resultado?: ResultadoBanca | null;
  prazoCorrecoes?: string | null;
  criadoEm?: string;
}

export type NovaBanca = Omit<Banca, 'id' | 'notaFinal' | 'resultado'>;
