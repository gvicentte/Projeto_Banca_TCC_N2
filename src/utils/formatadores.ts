import type { BadgeVariant } from '../components/Badge';
import type { StatusArquivoTcc } from '../models/ArquivoTcc';
import type { ResultadoBanca, StatusBanca } from '../models/Banca';
import type { StatusTcc } from '../models/Tcc';

export function formatarTamanho(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

export function formatarDataHora(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.slice(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
}

export const varianteStatusArquivo: Record<StatusArquivoTcc, BadgeVariant> = {
  PENDENTE: 'warning',
  APROVADO_ORIENTADOR: 'aprovado',
  REJEITADO: 'rejeitado',
  PUBLICADO: 'info',
};

export const varianteStatusBanca: Record<StatusBanca, BadgeVariant> = {
  SOLICITADA: 'solicitada',
  REAGENDADA: 'warning',
  CONFIRMADA: 'confirmada',
  REALIZADA: 'realizada',
  CANCELADA: 'cancelada',
};

export const varianteResultado: Record<ResultadoBanca, BadgeVariant> = {
  APROVADO: 'aprovado',
  APROVADO_COM_RESSALVAS: 'warning',
  REPROVADO: 'rejeitado',
};

export const varianteStatusTcc: Record<StatusTcc, BadgeVariant> = {
  EM_ANDAMENTO: 'warning',
  APTO_BANCA: 'apto-banca',
  AGENDADO: 'confirmada',
  APROVADO: 'aprovado',
  APROVADO_COM_RESSALVAS: 'aprovado',
  REPROVADO: 'rejeitado',
  CONCLUIDO: 'realizada',
};
