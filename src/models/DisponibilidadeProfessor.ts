export interface DisponibilidadeProfessor {
  id: number;
  professorId: number;
  inicio: string;
  fim: string;
}

export type NovaDisponibilidade = Omit<DisponibilidadeProfessor, 'id'>;

export function paraIsoLocal(data: Date): string {
  const doisDigitos = (n: number) => String(n).padStart(2, '0');
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}T${doisDigitos(
    data.getHours()
  )}:${doisDigitos(data.getMinutes())}:00`;
}

export function horariosLivresEmComum(
  professorIds: number[],
  disponibilidades: DisponibilidadeProfessor[],
  duracaoMinutos: number,
  janela: { inicio: string; fim: string },
  passoMinutos = 60
): string[] {
  if (professorIds.length === 0) return [];
  const duracao = duracaoMinutos * 60000;
  const passo = passoMinutos * 60000;
  const doProfessor = (id: number) => disponibilidades.filter((d) => d.professorId === id);

  const cobre = (id: number, inicio: number) =>
    doProfessor(id).some(
      (d) => new Date(d.inicio).getTime() <= inicio && inicio + duracao <= new Date(d.fim).getTime()
    );

  const horarios = new Set<string>();
  doProfessor(professorIds[0]).forEach((d) => {
    const fim = new Date(d.fim).getTime();
    for (let inicio = new Date(d.inicio).getTime(); inicio + duracao <= fim; inicio += passo) {
      const iso = paraIsoLocal(new Date(inicio));
      const dia = iso.slice(0, 10);
      if (dia < janela.inicio || dia > janela.fim) continue;
      if (professorIds.every((id) => cobre(id, inicio))) horarios.add(iso);
    }
  });

  return Array.from(horarios).sort();
}
