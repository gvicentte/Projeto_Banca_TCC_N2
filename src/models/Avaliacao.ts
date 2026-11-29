import type { ResultadoBanca } from './Banca';
import type { MembroBanca } from './MembroBanca';

export interface Avaliacao {
  id: number;
  membroBancaId: number;
  nota: number;
  parecer: string;
  exigirCorrecoes: boolean;
  registradaEm: string;
}

export type NovaAvaliacao = Omit<Avaliacao, 'id'>;

export interface ResultadoCalculado {
  notaFinal: number;
  resultado: ResultadoBanca;
}

export const NOTA_MINIMA_APROVACAO = 6;

export function calcularNotaFinal(avaliacoes: Avaliacao[]): number {
  if (avaliacoes.length === 0) return 0;
  const soma = avaliacoes.reduce((acc, curr) => acc + curr.nota, 0);
  return Number((soma / avaliacoes.length).toFixed(2));
}

export function definirResultado(notaFinal: number, algumExigiuCorrecoes: boolean): ResultadoBanca {
  if (notaFinal < NOTA_MINIMA_APROVACAO) return 'REPROVADO';
  if (algumExigiuCorrecoes) return 'APROVADO_COM_RESSALVAS';
  return 'APROVADO';
}

export function membrosTitulares(membros: MembroBanca[]): MembroBanca[] {
  return membros.filter((m) => m.papel !== 'SUPLENTE');
}

export function calcularResultado(
  membros: MembroBanca[],
  avaliacoes: Avaliacao[]
): ResultadoCalculado | null {
  const titulares = membrosTitulares(membros);
  const avaliacoesTitulares = avaliacoes.filter((a) => titulares.some((t) => t.id === a.membroBancaId));
  const avaliados = new Set(avaliacoesTitulares.map((a) => a.membroBancaId));
  if (titulares.length === 0 || avaliados.size < titulares.length) return null;

  const notaFinal = calcularNotaFinal(avaliacoesTitulares);
  return {
    notaFinal,
    resultado: definirResultado(notaFinal, avaliacoesTitulares.some((a) => a.exigirCorrecoes)),
  };
}
