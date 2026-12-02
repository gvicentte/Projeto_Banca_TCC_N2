import { useEffect, useMemo, useState } from 'react';
import Badge from './Badge';
import Button from './Button';
import Icon from './Icon';
import type { Banca, StatusBanca } from '../models/Banca';
import { varianteStatusBanca } from '../utils/formatadores';

export interface EventoCalendarioBanca {
  id: number;
  banca: Banca;
  alunoNome: string;
  tituloTcc: string;
  local: string;
  temConflito: boolean;
}

interface CalendarioBancaProps {
  eventos: EventoCalendarioBanca[];
  onSelecionar: (id: number) => void;
}

const HORAS_PADRAO = [8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20];
const NOMES_DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function inicioDaSemana(data: Date): Date {
  const copia = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  const dia = copia.getDay();
  const diferenca = dia === 0 ? -6 : 1 - dia;
  copia.setDate(copia.getDate() + diferenca);
  return copia;
}

function adicionarDias(data: Date, dias: number): Date {
  const copia = new Date(data);
  copia.setDate(copia.getDate() + dias);
  return copia;
}

function paraChaveIso(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function formatarDiaMes(data: Date): string {
  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function classeEvento(status: StatusBanca, temConflito: boolean): string {
  if (temConflito) return 'calendario-evento-conflito';
  switch (status) {
    case 'CONFIRMADA':
      return 'calendario-evento-confirmada';
    case 'REALIZADA':
      return 'calendario-evento-realizada';
    case 'CANCELADA':
      return 'calendario-evento-cancelada';
    case 'REAGENDADA':
    case 'SOLICITADA':
    default:
      return 'calendario-evento-solicitada';
  }
}

export default function CalendarioBanca({ eventos, onSelecionar }: CalendarioBancaProps) {
  const primeiraDataEvento = useMemo(() => {
    if (eventos.length === 0) return new Date();
    const ordenados = [...eventos].sort((a, b) =>
      a.banca.dataHoraInicio.localeCompare(b.banca.dataHoraInicio)
    );
    return new Date(ordenados[0].banca.dataHoraInicio);
  }, [eventos]);

  const [semanaBase, setSemanaBase] = useState<Date>(() => inicioDaSemana(primeiraDataEvento));

  useEffect(() => {
    setSemanaBase(inicioDaSemana(primeiraDataEvento));
  }, [primeiraDataEvento]);

  const diasDaSemana = useMemo(
    () =>
      NOMES_DIAS.map((rotulo, indice) => {
        const data = adicionarDias(semanaBase, indice);
        return {
          rotulo,
          data,
          chave: paraChaveIso(data),
          texto: formatarDiaMes(data),
        };
      }),
    [semanaBase]
  );

  const horasVisiveis = useMemo(() => {
    const conjunto = new Set<number>(HORAS_PADRAO);
    eventos.forEach((ev) => {
      const hora = Number(ev.banca.dataHoraInicio.slice(11, 13));
      if (!Number.isNaN(hora)) conjunto.add(hora);
    });
    return Array.from(conjunto).sort((a, b) => a - b);
  }, [eventos]);

  const hojeChave = paraChaveIso(new Date());
  const tituloSemana = `${diasDaSemana[0].texto} – ${diasDaSemana[diasDaSemana.length - 1].texto}/${semanaBase.getFullYear()}`;

  return (
    <div className="calendario-teams">
      <div className="calendario-topo">
        <div className="d-flex align-items-center gap-2">
          <Icon name="calendar3" className="text-danger" />
          <span className="fw-semibold">Semana de {tituloSemana}</span>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <div className="btn-group btn-group-sm" role="group" aria-label="Navegação de semana">
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => setSemanaBase((prev) => adicionarDias(prev, -7))}
            >
              <Icon name="chevron-left" /> Anterior
            </Button>
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => setSemanaBase(inicioDaSemana(new Date()))}
            >
              Hoje
            </Button>
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => setSemanaBase((prev) => adicionarDias(prev, 7))}
            >
              Próxima <Icon name="chevron-right" />
            </Button>
          </div>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered mb-0 calendario-grade">
          <thead>
            <tr>
              <th className="calendario-col-hora">Hora</th>
              {diasDaSemana.map((dia) => (
                <th
                  key={dia.chave}
                  className={dia.chave === hojeChave ? 'calendario-dia-hoje' : ''}
                >
                  <div className="calendario-dia-nome">{dia.rotulo}</div>
                  <div className="calendario-dia-data">{dia.texto}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {horasVisiveis.map((hora) => {
              const horaStr = `${String(hora).padStart(2, '0')}:00`;
              return (
                <tr key={hora}>
                  <td className="calendario-celula-hora">{horaStr}</td>
                  {diasDaSemana.map((dia) => {
                    const itens = eventos.filter((ev) => {
                      const dataItem = ev.banca.dataHoraInicio.slice(0, 10);
                      const horaItem = Number(ev.banca.dataHoraInicio.slice(11, 13));
                      return dataItem === dia.chave && horaItem === hora;
                    });

                    return (
                      <td
                        key={`${dia.chave}-${hora}`}
                        className={`calendario-slot ${dia.chave === hojeChave ? 'calendario-slot-hoje' : ''}`}
                      >
                        {itens.map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            className={`calendario-evento ${classeEvento(ev.banca.status, ev.temConflito)}`}
                            onClick={() => onSelecionar(ev.id)}
                          >
                            <div className="d-flex justify-content-between align-items-center gap-1 mb-1">
                              <span className="calendario-evento-hora">
                                {ev.banca.dataHoraInicio.slice(11, 16)} · {ev.banca.duracaoMinutos}m
                              </span>
                              <Badge variant={varianteStatusBanca[ev.banca.status]}>
                                {ev.banca.status}
                              </Badge>
                            </div>
                            <div className="calendario-evento-aluno text-truncate">{ev.alunoNome}</div>
                            <div className="calendario-evento-titulo text-truncate">{ev.tituloTcc}</div>
                            <div className="calendario-evento-rodape">
                              <span className="text-truncate">
                                <Icon name={ev.banca.salaId ? 'door-open' : 'camera-video'} className="me-1" />
                                {ev.local}
                              </span>
                              {ev.temConflito && (
                                <span className="text-danger fw-semibold">
                                  <Icon name="exclamation-triangle" /> Conflito
                                </span>
                              )}
                            </div>
                          </button>
                        ))}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
