export type ModalidadeBanca = 'PRESENCIAL' | 'REMOTA' | 'HIBRIDA';
export type StatusBanca = 'SOLICITADA' | 'CONFIRMADA' | 'REALIZADA' | 'CANCELADA' | 'REAGENDADA';
export type ResultadoBanca = 'APROVADO' | 'APROVADO_COM_RESSALVAS' | 'REPROVADO';

export interface Banca {
  id: number;
  tccId: number;
  salaId: number | null;
  arquivoAvaliadoId: number;
  dataHoraInicio: string;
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

export type HorarioBanca = Pick<Banca, 'salaId' | 'dataHoraInicio' | 'duracaoMinutos'> & { id?: number };

const STATUS_ATIVOS: StatusBanca[] = ['SOLICITADA', 'CONFIRMADA', 'REAGENDADA'];

export function bancaAtiva(banca: Pick<Banca, 'status'>): boolean {
  return STATUS_ATIVOS.includes(banca.status);
}

export function inicioDaBanca(banca: Pick<Banca, 'dataHoraInicio'>): number {
  return new Date(banca.dataHoraInicio).getTime();
}

export function fimDaBanca(banca: Pick<Banca, 'dataHoraInicio' | 'duracaoMinutos'>): number {
  return inicioDaBanca(banca) + banca.duracaoMinutos * 60000;
}

export function encontrarConflitoDeSala(horario: HorarioBanca, bancas: Banca[]): Banca | undefined {
  if (horario.salaId === null) return undefined;
  return bancas.find(
    (b) =>
      b.id !== horario.id &&
      b.salaId === horario.salaId &&
      bancaAtiva(b) &&
      inicioDaBanca(b) < fimDaBanca(horario) &&
      inicioDaBanca(horario) < fimDaBanca(b)
  );
}
