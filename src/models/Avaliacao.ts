export interface Avaliacao {
  id: number;
  membroBancaId: number;
  nota: number;
  parecer: string;
  registradaEm: string;
}

export function calcularNotaFinal(avaliacoes: Avaliacao[]): number {
  if (avaliacoes.length === 0) return 0;
  const soma = avaliacoes.reduce((acc, curr) => acc + curr.nota, 0);
  return Number((soma / avaliacoes.length).toFixed(2));
}
