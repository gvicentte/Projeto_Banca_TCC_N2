import { useCallback, useEffect, useState } from 'react';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import CalendarioBanca from '../components/CalendarioBanca';
import Icon from '../components/Icon';
import Input from '../components/Input';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';
import Select from '../components/Select';
import Table, { type Column } from '../components/Table';
import { useAuth } from '../context/AuthContext';
import {
  bancaAtiva,
  encontrarConflitoDeSala,
  type Banca,
  type StatusBanca,
} from '../models/Banca';
import type { MembroBanca } from '../models/MembroBanca';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';
import type { Sala } from '../models/Sala';
import type { Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { bancaService } from '../services/bancaService';
import { membroBancaService } from '../services/membroBancaService';
import { notificacaoService } from '../services/notificacaoService';
import { periodoService } from '../services/periodoService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import {
  formatarData,
  formatarDataHora,
  varianteResultado,
  varianteStatusBanca,
} from '../utils/formatadores';

interface MembroComNome extends MembroBanca {
  nome: string;
  usuarioId: number;
}

interface LinhaAgenda {
  id: number;
  banca: Banca;
  tcc: Tcc | null;
  alunoNome: string;
  alunoUsuarioId: number | null;
  sala: Sala | null;
  membros: MembroComNome[];
  conflito: Banca | null;
}

type FiltroStatus = StatusBanca | 'TODOS';

const opcoesFiltro: { value: FiltroStatus; label: string }[] = [
  { value: 'TODOS', label: 'Todos os status' },
  { value: 'SOLICITADA', label: 'Solicitada' },
  { value: 'REAGENDADA', label: 'Reagendada' },
  { value: 'CONFIRMADA', label: 'Confirmada' },
  { value: 'REALIZADA', label: 'Realizada' },
  { value: 'CANCELADA', label: 'Cancelada' },
];

function nomeDaSala(sala: Sala | null): string {
  return sala ? `${sala.bloco} – ${sala.nome}` : 'Remota';
}

export default function AgendaBancas() {
  const { user } = useAuth();
  const ehCoordenador = user?.perfil === 'COORDENADOR';

  const [linhas, setLinhas] = useState<LinhaAgenda[]>([]);
  const [bancas, setBancas] = useState<Banca[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const [periodo, setPeriodo] = useState<PeriodoLetivo | null>(null);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>('TODOS');
  const [modoExibicao, setModoExibicao] = useState<'lista' | 'calendario'>('lista');
  const [carregando, setCarregando] = useState(true);
  const [processando, setProcessando] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  const [detalhes, setDetalhes] = useState<LinhaAgenda | null>(null);
  const [ataModal, setAtaModal] = useState<LinhaAgenda | null>(null);
  const [cancelando, setCancelando] = useState<LinhaAgenda | null>(null);
  const [reagendando, setReagendando] = useState<LinhaAgenda | null>(null);
  const [novaData, setNovaData] = useState('');
  const [novaHora, setNovaHora] = useState('');
  const [novaSala, setNovaSala] = useState('');
  const [erroReagendamento, setErroReagendamento] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const [listaBancas, tccs, alunos, usuarios, listaSalas, membros, professores, periodos] =
        await Promise.all([
          bancaService.listar({ _sort: 'dataHoraInicio', _order: 'asc' }),
          tccService.listar(),
          alunoService.listar(),
          usuarioService.listar(),
          salaService.listar(),
          membroBancaService.listar(),
          professorService.listar(),
          periodoService.listar(),
        ]);

      setBancas(listaBancas);
      setSalas(listaSalas);
      setPeriodo(periodos[periodos.length - 1] ?? null);

      setLinhas(
        listaBancas.map((b) => {
          const tcc = tccs.find((t) => t.id === b.tccId) ?? null;
          const aluno = alunos.find((a) => a.id === tcc?.alunoId);
          const usuarioAluno = usuarios.find((u) => u.id === aluno?.usuarioId);
          const membrosDaBanca = membros
            .filter((m) => m.bancaId === b.id)
            .map((m) => {
              const professor = professores.find((p) => p.id === m.professorId);
              const usuario = usuarios.find((u) => u.id === professor?.usuarioId);
              return { ...m, nome: usuario?.nome ?? '—', usuarioId: usuario?.id ?? 0 };
            });
          return {
            id: b.id,
            banca: b,
            tcc,
            alunoNome: usuarioAluno?.nome ?? '—',
            alunoUsuarioId: usuarioAluno?.id ?? null,
            sala: listaSalas.find((s) => s.id === b.salaId) ?? null,
            membros: membrosDaBanca,
            conflito: bancaAtiva(b) ? encontrarConflitoDeSala(b, listaBancas) ?? null : null,
          };
        })
      );
    } catch {
      setMensagem({ tipo: 'danger', texto: 'Não foi possível carregar as bancas. Verifique se a API está rodando.' });
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const notificar = async (linha: LinhaAgenda, tipo: 'AGENDAMENTO' | 'LEMBRETE', texto: string) => {
    const destinatarios = [
      linha.alunoUsuarioId,
      ...linha.membros.map((m) => m.usuarioId),
    ].filter((id): id is number => Boolean(id));
    const enviadaEm = new Date().toISOString();
    for (const usuarioId of destinatarios) {
      await notificacaoService.criar({ usuarioId, bancaId: linha.banca.id, tipo, mensagem: texto, lida: false, enviadaEm });
    }
  };

  const executar = async (acao: () => Promise<void>, sucesso: string) => {
    setProcessando(true);
    setMensagem(null);
    try {
      await acao();
      setMensagem({ tipo: 'success', texto: sucesso });
      await carregar();
    } catch {
      setMensagem({ tipo: 'danger', texto: 'Não foi possível concluir a ação. Tente novamente.' });
    } finally {
      setProcessando(false);
    }
  };

  const confirmar = (linha: LinhaAgenda) =>
    executar(async () => {
      await bancaService.atualizar(linha.banca.id, { status: 'CONFIRMADA' });
      if (linha.tcc) await tccService.atualizarStatus(linha.tcc.id, 'AGENDADO');
      await notificar(
        linha,
        'AGENDAMENTO',
        `Banca de ${linha.alunoNome} confirmada para ${formatarDataHora(linha.banca.dataHoraInicio)} (${nomeDaSala(
          linha.sala
        )}).`
      );
    }, `Banca de ${linha.alunoNome} confirmada.`);

  const cancelar = async () => {
    if (!cancelando) return;
    const linha = cancelando;
    setCancelando(null);
    await executar(async () => {
      await bancaService.atualizar(linha.banca.id, { status: 'CANCELADA' });
      if (linha.tcc && linha.tcc.status === 'AGENDADO') {
        await tccService.atualizarStatus(linha.tcc.id, 'APTO_BANCA');
      }
      await notificar(
        linha,
        'AGENDAMENTO',
        `A banca de ${linha.alunoNome} marcada para ${formatarDataHora(linha.banca.dataHoraInicio)} foi cancelada.`
      );
    }, `Banca de ${linha.alunoNome} cancelada.`);
  };

  const abrirReagendamento = (linha: LinhaAgenda) => {
    setReagendando(linha);
    setNovaData(linha.banca.dataHoraInicio.slice(0, 10));
    setNovaHora(linha.banca.dataHoraInicio.slice(11, 16));
    setNovaSala(linha.banca.salaId ? String(linha.banca.salaId) : '');
    setErroReagendamento(null);
  };

  const salvarReagendamento = async () => {
    if (!reagendando) return;
    const linha = reagendando;
    if (!novaData || !novaHora) {
      setErroReagendamento('Informe a nova data e o novo horário.');
      return;
    }
    const usaSala = linha.banca.modalidade !== 'REMOTA';
    if (usaSala && !novaSala) {
      setErroReagendamento('Selecione a sala.');
      return;
    }
    const dataHoraInicio = `${novaData}T${novaHora}:00`;
    const salaId = usaSala ? Number(novaSala) : null;
    const conflito = encontrarConflitoDeSala(
      { id: linha.banca.id, salaId, dataHoraInicio, duracaoMinutos: linha.banca.duracaoMinutos },
      bancas
    );
    if (conflito) {
      setErroReagendamento(
        `Sala ocupada: já existe uma banca às ${formatarDataHora(conflito.dataHoraInicio)} nesse intervalo.`
      );
      return;
    }

    setReagendando(null);
    await executar(async () => {
      await bancaService.atualizar(linha.banca.id, { dataHoraInicio, salaId, status: 'REAGENDADA' });
      await notificar(
        linha,
        'AGENDAMENTO',
        `A banca de ${linha.alunoNome} foi reagendada para ${formatarDataHora(dataHoraInicio)}.`
      );
    }, `Banca de ${linha.alunoNome} reagendada para ${formatarDataHora(dataHoraInicio)}.`);
  };

  const exportarCsv = () => {
    const cabecalho = 'Data,Aluno,Titulo,Sala,Membros,Status';
    const corpo = linhas.map((l) =>
      [
        formatarDataHora(l.banca.dataHoraInicio),
        l.alunoNome,
        l.tcc?.titulo ?? '',
        nomeDaSala(l.sala),
        l.membros.map((m) => `${m.nome} (${m.papel})`).join('; '),
        l.banca.status,
      ]
        .map((campo) => `"${campo.replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[cabecalho, ...corpo].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agenda_bancas_${periodo?.descricao ?? 'periodo'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const termo = busca.trim().toLowerCase();
  const filtradas = linhas.filter((l) => {
    const casaBusca =
      !termo || l.alunoNome.toLowerCase().includes(termo) || (l.tcc?.titulo ?? '').toLowerCase().includes(termo);
    const casaStatus = filtroStatus === 'TODOS' || l.banca.status === filtroStatus;
    return casaBusca && casaStatus;
  });

  const contar = (...status: StatusBanca[]) => linhas.filter((l) => status.includes(l.banca.status)).length;
  const metricas = [
    { rotulo: 'Aguardando confirmação', valor: contar('SOLICITADA', 'REAGENDADA'), classe: 'metric-card-destaque' },
    { rotulo: 'Confirmadas', valor: contar('CONFIRMADA'), classe: '' },
    { rotulo: 'Realizadas', valor: contar('REALIZADA'), classe: '' },
    {
      rotulo: 'Conflitos de sala',
      valor: linhas.filter((l) => l.conflito).length,
      classe: linhas.some((l) => l.conflito) ? 'metric-card-alerta' : '',
    },
  ];

  const colunas: Column<LinhaAgenda>[] = [
    {
      header: 'Data / hora',
      render: (l) => <span className="small fw-semibold">{formatarDataHora(l.banca.dataHoraInicio)}</span>,
    },
    { header: 'Aluno', render: (l) => <span className="small fw-medium">{l.alunoNome}</span> },
    {
      header: 'Título',
      render: (l) => (
        <span className="small text-secondary d-inline-block" style={{ maxWidth: '260px' }}>
          {l.tcc?.titulo ?? '—'}
        </span>
      ),
    },
    {
      header: 'Sala',
      render: (l) => (
        <span className="small">
          {nomeDaSala(l.sala)}
          {l.conflito && (
            <div className="status-linha status-erro">
              <Icon name="exclamation-triangle" />
              Sala ocupada
            </div>
          )}
        </span>
      ),
    },
    {
      header: 'Membros',
      render: (l) => {
        const titulares = l.membros.filter((m) => m.papel !== 'SUPLENTE');
        const aceitos = titulares.filter((m) => m.statusConvite === 'ACEITO').length;
        return (
          <span className="small text-secondary">
            {titulares.length ? `${aceitos}/${titulares.length} aceitos` : '—'}
          </span>
        );
      },
    },
    {
      header: 'Status',
      render: (l) => <Badge variant={varianteStatusBanca[l.banca.status]}>{l.banca.status}</Badge>,
    },
  ];

  const acoes = (l: LinhaAgenda) => {
    const pendente = l.banca.status === 'SOLICITADA' || l.banca.status === 'REAGENDADA';
    const confirmada = l.banca.status === 'CONFIRMADA';
    return (
      <div className="d-flex flex-wrap gap-1">
        {ehCoordenador && pendente && (
          <Button
            variant="success"
            size="sm"
            disabled={processando || l.conflito !== null}
            title={l.conflito ? 'Reagende a banca para resolver o conflito de sala' : undefined}
            onClick={() => confirmar(l)}
          >
            Confirmar
          </Button>
        )}
        {ehCoordenador && (pendente || confirmada) && (
          <>
            <Button variant="outline-secondary" size="sm" disabled={processando} onClick={() => abrirReagendamento(l)}>
              Reagendar
            </Button>
            <Button variant="outline-danger" size="sm" disabled={processando} onClick={() => setCancelando(l)}>
              Cancelar
            </Button>
          </>
        )}
        {l.banca.status === 'REALIZADA' && (
          <Button variant="outline-secondary" size="sm" onClick={() => setAtaModal(l)}>
            Ata
          </Button>
        )}
        <Button variant="outline-primary" size="sm" onClick={() => setDetalhes(l)}>
          Detalhes
        </Button>
      </div>
    );
  };

  return (
    <div>
      <PageHeader
        eyebrow={ehCoordenador ? 'Coordenação' : 'Área do professor'}
        title="Agenda de bancas"
        subtitle={periodo ? `Período ${periodo.descricao} · confirme, reagende ou cancele as defesas.` : undefined}
      />

      <div className="row g-3 mb-4">
        {metricas.map((m) => (
          <div className="col-6 col-lg-3" key={m.rotulo}>
            <div className={`metric-card ${m.classe}`}>
              <span className="eyebrow">{m.rotulo}</span>
              <div className="metric-number">{String(m.valor).padStart(2, '0')}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <span className="eyebrow">{filtradas.length} banca(s)</span>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <div className="btn-group btn-group-sm" role="group" aria-label="Modo de visualização">
            <button
              type="button"
              className={`btn ${modoExibicao === 'lista' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setModoExibicao('lista')}
            >
              <Icon name="list-ul" className="me-1" />
              Lista
            </button>
            <button
              type="button"
              className={`btn ${modoExibicao === 'calendario' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setModoExibicao('calendario')}
            >
              <Icon name="calendar3" className="me-1" />
              Calendário
            </button>
          </div>
          <div className="input-group input-group-sm" style={{ width: '240px' }}>
            <span className="input-group-text bg-white border-end-0">
              <Icon name="search" />
            </span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Buscar aluno ou título"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <select
            className="form-select form-select-sm"
            style={{ width: '170px' }}
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value as FiltroStatus)}
            aria-label="Filtrar por status"
          >
            {opcoesFiltro.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <Button variant="outline-secondary" size="sm" onClick={exportarCsv} disabled={linhas.length === 0}>
            <Icon name="download" className="me-1" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {mensagem && (
        <Alert variant={mensagem.tipo} onClose={() => setMensagem(null)}>
          {mensagem.texto}
        </Alert>
      )}

      <div className="card">
        {carregando ? (
          <div className="d-flex justify-content-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Carregando...</span>
            </div>
          </div>
        ) : modoExibicao === 'lista' ? (
          <Table
            columns={colunas}
            data={filtradas}
            renderActions={acoes}
            rowClassName={(l) => (l.conflito ? 'table-danger' : '')}
          />
        ) : (
          <CalendarioBanca
            eventos={filtradas.map((l) => ({
              id: l.id,
              banca: l.banca,
              alunoNome: l.alunoNome,
              tituloTcc: l.tcc?.titulo ?? '—',
              local: nomeDaSala(l.sala),
              temConflito: l.conflito !== null,
            }))}
            onSelecionar={(id) => {
              const encontrada = filtradas.find((l) => l.id === id);
              if (encontrada) setDetalhes(encontrada);
            }}
          />
        )}
      </div>

      <Modal
        show={reagendando !== null}
        title={`Reagendar banca — ${reagendando?.alunoNome ?? ''}`}
        onClose={() => setReagendando(null)}
      >
        {erroReagendamento && <Alert variant="danger">{erroReagendamento}</Alert>}
        <div className="row">
          <div className="col-6">
            <Input
              label="Nova data"
              type="date"
              name="novaData"
              value={novaData}
              min={periodo?.inicioAgendamento}
              max={periodo?.fimAgendamento}
              onChange={(e) => setNovaData(e.target.value)}
            />
          </div>
          <div className="col-6">
            <Input
              label="Novo horário"
              type="time"
              name="novaHora"
              value={novaHora}
              onChange={(e) => setNovaHora(e.target.value)}
            />
          </div>
        </div>
        {reagendando?.banca.modalidade !== 'REMOTA' && (
          <Select
            label="Sala"
            name="novaSala"
            value={novaSala}
            onChange={(e) => setNovaSala(e.target.value)}
            options={salas.map((s) => ({ value: s.id, label: `${s.bloco} – ${s.nome} (${s.capacidade} lugares)` }))}
          />
        )}
        {periodo && (
          <p className="small text-muted">
            Janela de agendamento: {formatarData(periodo.inicioAgendamento)} a {formatarData(periodo.fimAgendamento)}.
          </p>
        )}
        <div className="d-flex justify-content-end gap-2">
          <Button variant="outline-secondary" onClick={() => setReagendando(null)}>
            Voltar
          </Button>
          <Button variant="primary" onClick={salvarReagendamento}>
            Salvar reagendamento
          </Button>
        </div>
      </Modal>

      <Modal show={cancelando !== null} title="Cancelar banca" onClose={() => setCancelando(null)}>
        <p>
          Cancelar a banca de <strong>{cancelando?.alunoNome}</strong> marcada para{' '}
          {cancelando && formatarDataHora(cancelando.banca.dataHoraInicio)}? O aluno e os membros serão notificados.
        </p>
        <div className="d-flex justify-content-end gap-2">
          <Button variant="outline-secondary" onClick={() => setCancelando(null)}>
            Voltar
          </Button>
          <Button variant="danger" onClick={cancelar}>
            Cancelar banca
          </Button>
        </div>
      </Modal>

      <Modal
        show={detalhes !== null}
        title={`Detalhes da banca — ${detalhes?.alunoNome ?? ''}`}
        onClose={() => setDetalhes(null)}
      >
        {detalhes && (
          <>
            <p className="fw-semibold mb-2">{detalhes.tcc?.titulo}</p>
            <ul className="list-unstyled small mb-3">
              <li>
                <strong>Data:</strong> {formatarDataHora(detalhes.banca.dataHoraInicio)} ·{' '}
                {detalhes.banca.duracaoMinutos} min
              </li>
              <li>
                <strong>Modalidade:</strong> {detalhes.banca.modalidade} · {nomeDaSala(detalhes.sala)}
              </li>
              {detalhes.banca.linkRemoto && (
                <li className="text-break">
                  <strong>Link:</strong> {detalhes.banca.linkRemoto}
                </li>
              )}
              <li>
                <strong>Status:</strong>{' '}
                <Badge variant={varianteStatusBanca[detalhes.banca.status]}>{detalhes.banca.status}</Badge>
              </li>
              {detalhes.banca.resultado && (
                <li className="mt-1">
                  <strong>Resultado:</strong>{' '}
                  <Badge variant={varianteResultado[detalhes.banca.resultado]}>{detalhes.banca.resultado}</Badge>{' '}
                  · nota final {detalhes.banca.notaFinal?.toFixed(2).replace('.', ',')}
                </li>
              )}
              {detalhes.banca.prazoCorrecoes && (
                <li>
                  <strong>Prazo para correções:</strong> {formatarData(detalhes.banca.prazoCorrecoes)}
                </li>
              )}
            </ul>
            <div className="fw-semibold small mb-1">Membros</div>
            <ul className="small mb-3">
              {detalhes.membros.map((m) => (
                <li key={m.id}>
                  {m.nome} — {m.papel} · convite {m.statusConvite}
                </li>
              ))}
            </ul>
            <div className="d-flex justify-content-end gap-2">
              {detalhes.banca.status === 'REALIZADA' && (
                <Button
                  variant="outline-secondary"
                  onClick={() => {
                    const atual = detalhes;
                    setDetalhes(null);
                    setAtaModal(atual);
                  }}
                >
                  Gerar Ata
                </Button>
              )}
              <Button variant="primary" onClick={() => setDetalhes(null)}>
                Fechar
              </Button>
            </div>
          </>
        )}
      </Modal>

      <Modal
        show={ataModal !== null}
        title="Ata de Defesa de TCC"
        onClose={() => setAtaModal(null)}
      >
        {ataModal && (
          <div className="ata-imprimivel">
            <div className="text-center border-bottom pb-3 mb-3">
              <div className="eyebrow">Documento Oficial · Período {periodo?.descricao ?? '2026-2'}</div>
              <h5 className="fw-bold mb-0 mt-1">Ata de Avaliação de Banca de TCC</h5>
            </div>

            <p className="small mb-2">
              <strong>Discente:</strong> {ataModal.alunoNome}
            </p>
            <p className="small mb-2">
              <strong>Título do Trabalho:</strong> {ataModal.tcc?.titulo ?? '—'}
            </p>
            <p className="small mb-2">
              <strong>Data e Horário:</strong> {formatarDataHora(ataModal.banca.dataHoraInicio)} ·{' '}
              {ataModal.banca.duracaoMinutos} minutos
            </p>
            <p className="small mb-3">
              <strong>Modalidade / Local:</strong> {ataModal.banca.modalidade} · {nomeDaSala(ataModal.sala)}
            </p>

            <div className="fw-semibold small mb-1">Banca Examinadora</div>
            <ul className="small mb-3">
              {ataModal.membros
                .filter((m) => m.papel !== 'SUPLENTE')
                .map((m) => (
                  <li key={m.id}>
                    {m.nome} ({m.papel})
                  </li>
                ))}
            </ul>

            <div className="p-3 bg-light border rounded mb-4">
              <div className="d-flex justify-content-between align-items-center">
                <span className="small fw-semibold">Nota Final:</span>
                <span className="h5 fw-bold mb-0">
                  {ataModal.banca.notaFinal !== undefined && ataModal.banca.notaFinal !== null
                    ? ataModal.banca.notaFinal.toFixed(2).replace('.', ',')
                    : '—'}
                </span>
              </div>
              {ataModal.banca.resultado && (
                <div className="d-flex justify-content-between align-items-center mt-2">
                  <span className="small fw-semibold">Resultado:</span>
                  <Badge variant={varianteResultado[ataModal.banca.resultado]}>
                    {ataModal.banca.resultado}
                  </Badge>
                </div>
              )}
            </div>

            <div className="row g-4 pt-3 mt-2 text-center small">
              <div className="col-6">
                <div className="border-top border-dark pt-2">
                  <div className="fw-semibold">Coordenação do Curso</div>
                  <div className="text-muted">Assinatura do(a) Coordenador(a)</div>
                </div>
              </div>
              <div className="col-6">
                <div className="border-top border-dark pt-2">
                  <div className="fw-semibold">
                    {ataModal.membros.find((m) => m.papel === 'PRESIDENTE')?.nome ?? 'Presidente da Banca'}
                  </div>
                  <div className="text-muted">Assinatura do(a) Presidente</div>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 no-print">
              <Button variant="secondary" onClick={() => setAtaModal(null)}>
                Fechar
              </Button>
              <Button variant="primary" onClick={() => window.print()}>
                Imprimir / Salvar PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
