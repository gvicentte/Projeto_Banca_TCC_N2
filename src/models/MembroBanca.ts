export type PapelMembroBanca = 'PRESIDENTE' | 'AVALIADOR' | 'SUPLENTE';
export type StatusConviteMembro = 'PENDENTE' | 'ACEITO' | 'RECUSADO';

export interface MembroBanca {
  id: number;
  bancaId: number;
  professorId: number;
  papel: PapelMembroBanca;
  statusConvite: StatusConviteMembro;
  respondidoEm?: string | null;
}

export type NovoMembroBanca = Omit<MembroBanca, 'id'>;
