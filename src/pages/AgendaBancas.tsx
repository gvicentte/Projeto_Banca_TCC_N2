import { useState, useEffect } from 'react';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Alert from '../components/Alert';
import type { Banca, StatusBanca } from '../models/Banca';
import { alunoService } from '../services/alunoService';
import { bancaService } from '../services/bancaService';
import { membroBancaService } from '../services/membroBancaService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';

interface ItemBanca {
  id: number;
  dataHoraFormatada: string;
  alunoNome: string;
  titulo: string;
  salaNome: string;
  membrosResumo: string;
  status: StatusBanca;
  temConflito?: boolean;
  mensagemConflito?: string;
}

export default function AgendaBancas() {
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('TODOS');
  const [bancas, setBancas] = useState<ItemBanca[]>([
    {
      id: 1,
      dataHoraFormatada: '25/11 10:00',
      alunoNome: 'Mariana Oliveira',
      titulo: 'Classificação de imagens de raio-X...',
      salaNome: 'C-204',
      membrosResumo: '1/3 aceitos',
      status: 'SOLICITADA',
      temConflito: false,
    },
    {
      id: 2,
      dataHoraFormatada: '25/11 14:00',
      alunoNome: 'Lívia Martins',
      titulo: 'Monitoramento da qualidade do ar com IoT',
      salaNome: 'C-204',
      membrosResumo: '3/3 aceitos',
      status: 'SOLICITADA',
      temConflito: true,
      mensagemConflito: 'Sala ocupada',
    },
    {
      id: 3,
      dataHoraFormatada: '26/11 08:00',
      alunoNome: 'Rafael Gomes',
      titulo: 'Recomendação de disciplinas optativas',
      salaNome: 'Remota',
      membrosResumo: '3/3 aceitos',
      status: 'CONFIRMADA',
      temConflito: false,
    },
    {
      id: 4,
      dataHoraFormatada: '21/11 16:00',
      alunoNome: 'Pedro Rocha',
      titulo: 'App móvel para controle de estoque',
      salaNome: 'B-110',
      membrosResumo: '3/3',
      status: 'REALIZADA',
      temConflito: false,
    },
    {
      id: 5,
      dataHoraFormatada: '19/11 10:00',
      alunoNome: 'Bianca Teles',
      titulo: 'Detecção de fraudes com grafos',
      salaNome: 'A-001',
      membrosResumo: '—',
      status: 'CANCELADA',
      temConflito: false,
    },
  ]);

  // Modais de ação (RF12)
  const [modalReagendar, setModalReagendar] = useState<ItemBanca | null>(null);
  const [novaData, setNovaData] = useState('2026-11-28T10:00');
  const [novaSala, setNovaSala] = useState('Bloco B - Sala 110');
  const [modalDetalhes, setModalDetalhes] = useState<ItemBanca | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const carregar = async () => {
      try {
        const [listaBancas, tccs, alunos, usuarios, salas, membros] = await Promise.all([
          bancaService.listar(),
          tccService.listar(),
          alunoService.listar(),
          usuarioService.listar(),
          salaService.listar(),
          membroBancaService.listar(),
        ]);

        const formatarData = (iso: string) =>
          new Date(iso).toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          });

        const fimDa = (b: Banca) =>
          new Date(b.dataHoraInicio).getTime() + b.duracaoMinutos * 60000;

        const ativa = (b: Banca) => b.status !== 'CANCELADA' && b.status !== 'REALIZADA';

        setBancas(
          listaBancas.map((b) => {
            const tcc = tccs.find((t) => t.id === b.tccId);
            const aluno = alunos.find((a) => a.id === tcc?.alunoId);
            const usuario = usuarios.find((u) => u.id === aluno?.usuarioId);
            const sala = salas.find((s) => s.id === b.salaId);
            const membrosDaBanca = membros.filter(
              (m) => m.bancaId === b.id && m.papel !== 'SUPLENTE'
            );
            const aceitos = membrosDaBanca.filter((m) => m.statusConvite === 'ACEITO').length;
            const conflitante = listaBancas.find(
              (outra) =>
                outra.id !== b.id &&
                b.salaId !== null &&
                outra.salaId === b.salaId &&
                ativa(b) &&
                ativa(outra) &&
                new Date(outra.dataHoraInicio).getTime() < fimDa(b) &&
                new Date(b.dataHoraInicio).getTime() < fimDa(outra)
            );

            return {
              id: b.id,
              dataHoraFormatada: formatarData(b.dataHoraInicio),
              alunoNome: usuario?.nome ?? '—',
              titulo: tcc?.titulo ?? '—',
              salaNome: sala ? `${sala.bloco} - ${sala.nome}` : 'Remota',
              membrosResumo: membrosDaBanca.length
                ? `${aceitos}/${membrosDaBanca.length} aceitos`
                : '—',
              status: b.status,
              temConflito: Boolean(conflitante),
              mensagemConflito: conflitante ? 'Sala ocupada' : undefined,
            };
          })
        );
      } catch {
        setFeedback('Não foi possível carregar as bancas. Verifique se a API está rodando.');
      }
    };

    carregar();
  }, []);

  // Ações de confirmar e reagendar
  const handleConfirmar = (id: number) => {
    setBancas((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'CONFIRMADA', temConflito: false } : b))
    );
    setFeedback('Banca confirmada com sucesso!');
  };

  const handleSalvarReagendamento = () => {
    if (!modalReagendar) return;
    setBancas((prev) =>
      prev.map((b) =>
        b.id === modalReagendar.id
          ? {
              ...b,
              dataHoraFormatada: '28/11 10:00',
              salaNome: novaSala.includes('110') ? 'B-110' : 'C-204',
              temConflito: false,
              status: 'SOLICITADA',
            }
          : b
      )
    );
    setFeedback(`Banca de ${modalReagendar.alunoNome} reagendada com sucesso!`);
    setModalReagendar(null);
  };

  const handleExportarCsv = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Data,Aluno,Titulo,Sala,Membros,Status\n' +
      bancas
        .map((b) => `"${b.dataHoraFormatada}","${b.alunoNome}","${b.titulo}","${b.salaNome}","${b.membrosResumo}","${b.status}"`)
        .join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'agenda_bancas_2026_2.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtragem
  const bancasFiltradas = bancas.filter((b) => {
    const matchBusca =
      b.alunoNome.toLowerCase().includes(busca.toLowerCase()) ||
      b.titulo.toLowerCase().includes(busca.toLowerCase());
    const matchStatus = filtroStatus === 'TODOS' || b.status === filtroStatus;
    return matchBusca && matchStatus;
  });

  return (
    <div>
      {/* Cabeçalho e Filtros do Topo */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold text-dark mb-1">Agenda de bancas — 2026-2</h1>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          {/* Busca por aluno ou título */}
          <div className="input-group input-group-sm" style={{ width: '240px' }}>
            <span className="input-group-text bg-white border-end-0">🔍</span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Buscar aluno ou título"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          {/* Filtro por status */}
          <select
            className="form-select form-select-sm"
            style={{ width: '160px' }}
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
          >
            <option value="TODOS">Todos os status</option>
            <option value="SOLICITADA">Solicitada</option>
            <option value="CONFIRMADA">Confirmada</option>
            <option value="REALIZADA">Realizada</option>
            <option value="CANCELADA">Cancelada</option>
          </select>

          {/* Exportar CSV */}
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm fw-medium"
            onClick={handleExportarCsv}
          >
            Exportar CSV
          </button>
        </div>
      </div>

      {feedback && (
        <Alert variant="success" onClose={() => setFeedback(null)}>
          {feedback}
        </Alert>
      )}

      {/* 4 Cards de Métricas (Figma) */}
      <div className="row g-4 mb-4">
        <div className="col-6 col-lg-3">
          <div className="metric-card shadow-sm">
            <span className="text-secondary small fw-medium">Solicitadas</span>
            <div className="metric-number text-warning">6</div>
          </div>
        </div>

        <div className="col-6 col-lg-3">
          <div className="metric-card shadow-sm">
            <span className="text-secondary small fw-medium">Confirmadas</span>
            <div className="metric-number text-primary">14</div>
          </div>
        </div>

        <div className="col-6 col-lg-3">
          <div className="metric-card shadow-sm">
            <span className="text-secondary small fw-medium">Realizadas</span>
            <div className="metric-number text-success">9</div>
          </div>
        </div>

        <div className="col-6 col-lg-3">
          <div className="metric-card shadow-sm">
            <span className="text-secondary small fw-medium">Conflitos</span>
            <div className="metric-number text-danger">1</div>
          </div>
        </div>
      </div>

      {/* Tabela de Bancas (Figma) */}
      <div className="card shadow-sm border-0 rounded-3">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr className="small text-secondary">
                <th>Data / hora</th>
                <th>Aluno</th>
                <th>Título</th>
                <th>Sala</th>
                <th>Membros</th>
                <th>Status</th>
                <th className="text-end">Ações</th>
              </tr>
            </thead>
            <tbody>
              {bancasFiltradas.map((b) => (
                <tr
                  key={b.id}
                  className={b.temConflito ? 'table-danger' : ''}
                  style={b.temConflito ? { backgroundColor: '#ffe4e6' } : {}}
                >
                  <td className="small fw-semibold">{b.dataHoraFormatada}</td>
                  <td className="small text-dark fw-medium">{b.alunoNome}</td>
                  <td className="small text-secondary" style={{ maxWidth: '280px' }}>
                    {b.titulo}
                  </td>
                  <td className="small text-dark">{b.salaNome}</td>
                  <td className="small text-secondary">{b.membrosResumo}</td>
                  <td>
                    <Badge
                      variant={
                        b.status === 'SOLICITADA'
                          ? 'solicitada'
                          : b.status === 'CONFIRMADA'
                          ? 'confirmada'
                          : b.status === 'REALIZADA'
                          ? 'realizada'
                          : 'cancelada'
                      }
                    >
                      {b.status}
                    </Badge>
                  </td>
                  <td className="text-end">
                    {b.temConflito ? (
                      <span className="text-danger small fw-semibold d-inline-flex align-items-center gap-1">
                        <span>⚠️</span> Sala ocupada
                      </span>
                    ) : b.status === 'SOLICITADA' ? (
                      <div className="d-inline-flex gap-1">
                        <Button
                          variant="success"
                          size="sm"
                          className="py-1 px-2"
                          onClick={() => handleConfirmar(b.id)}
                        >
                          Confirmar
                        </Button>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          className="py-1 px-2"
                          onClick={() => setModalReagendar(b)}
                        >
                          Reagendar
                        </Button>
                      </div>
                    ) : b.status === 'CONFIRMADA' ? (
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="py-1 px-2"
                        onClick={() => setModalDetalhes(b)}
                      >
                        Detalhes
                      </Button>
                    ) : b.status === 'REALIZADA' ? (
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        className="py-1 px-2"
                        onClick={() => alert(`Ata da banca de ${b.alunoNome} gerada e disponível para download.`)}
                      >
                        Ata
                      </Button>
                    ) : (
                      <span className="text-muted small">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Reagendamento (RF12) */}
      <Modal
        show={modalReagendar !== null}
        title={`Reagendar Banca — ${modalReagendar?.alunoNome}`}
        onClose={() => setModalReagendar(null)}
      >
        <div className="mb-3">
          <label className="form-label small fw-semibold">Nova Data e Horário</label>
          <input
            type="datetime-local"
            className="form-control"
            value={novaData}
            onChange={(e) => setNovaData(e.target.value)}
          />
        </div>
        <div className="mb-4">
          <label className="form-label small fw-semibold">Nova Sala / Local</label>
          <select
            className="form-select"
            value={novaSala}
            onChange={(e) => setNovaSala(e.target.value)}
          >
            <option value="Bloco B - Sala 110">Bloco B – Sala 110 (Livre)</option>
            <option value="Bloco A - Auditório Central">Bloco A – Auditório Central (Livre)</option>
            <option value="Remota">Reunião Virtual Remota</option>
          </select>
        </div>
        <div className="d-flex justify-content-end gap-2">
          <Button variant="secondary" onClick={() => setModalReagendar(null)}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSalvarReagendamento}>
            Salvar Reagendamento
          </Button>
        </div>
      </Modal>

      {/* Modal de Detalhes da Banca */}
      <Modal
        show={modalDetalhes !== null}
        title={`Detalhes da Banca — ${modalDetalhes?.alunoNome}`}
        onClose={() => setModalDetalhes(null)}
      >
        <div className="mb-2">
          <strong>Título do Trabalho:</strong> {modalDetalhes?.titulo}
        </div>
        <div className="mb-2">
          <strong>Data e Horário:</strong> {modalDetalhes?.dataHoraFormatada}
        </div>
        <div className="mb-2">
          <strong>Local:</strong> {modalDetalhes?.salaNome}
        </div>
        <div className="mb-3">
          <strong>Membros Confirmados:</strong> {modalDetalhes?.membrosResumo}
        </div>
        <div className="d-flex justify-content-end">
          <Button variant="primary" onClick={() => setModalDetalhes(null)}>
            Fechar
          </Button>
        </div>
      </Modal>
    </div>
  );
}
