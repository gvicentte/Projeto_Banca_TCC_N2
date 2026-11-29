import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Alert from '../components/Alert';

interface SlotHorario {
  dia: string;
  hora: string;
  disponivel: boolean;
  dataIso: string;
}

export default function SolicitarBanca() {
  const navigate = useNavigate();

  // Estados do formulário alinhados ao Figma
  const [modalidade, setModalidade] = useState<'PRESENCIAL' | 'REMOTA' | 'HIBRIDA'>('PRESENCIAL');
  const [salaSelecionada, setSalaSelecionada] = useState('1'); // Sala 204
  const [duracao, setDuracao] = useState('90');
  const [suplente, setSuplente] = useState('');
  const [horarioEscolhido, setHorarioEscolhido] = useState<SlotHorario>({
    dia: 'Ter 25/11',
    hora: '10:00',
    disponivel: true,
    dataIso: '2026-11-25T10:00:00',
  });

  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Grade de horários com base no Figma
  const slots: Record<string, SlotHorario[]> = {
    'Seg 24/11': [
      { dia: 'Seg 24/11', hora: '08:00', disponivel: true, dataIso: '2026-11-24T08:00:00' },
      { dia: 'Seg 24/11', hora: '10:00', disponivel: false, dataIso: '2026-11-24T10:00:00' },
      { dia: 'Seg 24/11', hora: '14:00', disponivel: true, dataIso: '2026-11-24T14:00:00' },
    ],
    'Ter 25/11': [
      { dia: 'Ter 25/11', hora: '08:00', disponivel: false, dataIso: '2026-11-25T08:00:00' },
      { dia: 'Ter 25/11', hora: '10:00', disponivel: true, dataIso: '2026-11-25T10:00:00' },
      { dia: 'Ter 25/11', hora: '14:00', disponivel: true, dataIso: '2026-11-25T14:00:00' },
    ],
    'Qua 26/11': [
      { dia: 'Qua 26/11', hora: '08:00', disponivel: true, dataIso: '2026-11-26T08:00:00' },
      { dia: 'Qua 26/11', hora: '10:00', disponivel: true, dataIso: '2026-11-26T10:00:00' },
      { dia: 'Qua 26/11', hora: '14:00', disponivel: false, dataIso: '2026-11-26T14:00:00' },
    ],
    'Qui 27/11': [
      { dia: 'Qui 27/11', hora: '08:00', disponivel: false, dataIso: '2026-11-27T08:00:00' },
      { dia: 'Qui 27/11', hora: '10:00', disponivel: true, dataIso: '2026-11-27T10:00:00' },
      { dia: 'Qui 27/11', hora: '14:00', disponivel: true, dataIso: '2026-11-27T14:00:00' },
    ],
  };

  const handleSelectSlot = (slot: SlotHorario) => {
    if (!slot.disponivel) return;
    setHorarioEscolhido(slot);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setAlertMsg(null);

    // Enviar para o backend simulado
    setTimeout(() => {
      setEnviando(false);
      setAlertMsg({
        type: 'success',
        text: 'Solicitação de agendamento de banca enviada com sucesso ao coordenador!',
      });
      setTimeout(() => navigate('/painel-aluno'), 1500);
    }, 600);
  };

  return (
    <div>
      {/* Título e Subtítulo */}
      <div className="mb-4">
        <h1 className="h3 fw-bold text-dark mb-1">Solicitar agendamento de banca</h1>
        <p className="text-secondary mb-0">
          TCC: Classificação de imagens de raio-X com CNN · PDF avaliado: <strong>v2</strong>
        </p>
      </div>

      {alertMsg && (
        <Alert variant={alertMsg.type} onClose={() => setAlertMsg(null)}>
          {alertMsg.text}
        </Alert>
      )}

      <div className="row g-4">
        {/* Coluna 1: Membros e Grade de Disponibilidade */}
        <div className="col-12 col-lg-7">
          <div className="card shadow-sm border-0 rounded-3 p-4 mb-4">
            <h2 className="h6 fw-bold text-dark mb-3">1. Membros da banca</h2>

            <div className="d-flex flex-column gap-3 mb-4">
              {/* Presidente */}
              <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                <div className="d-flex align-items-center gap-2">
                  <span className="badge bg-primary px-2 py-1">PRESIDENTE</span>
                  <span className="fw-medium text-dark">Prof. Dr. Carlos Lima (orientador)</span>
                </div>
                <span className="text-success small fw-semibold">✓ aceito</span>
              </div>

              {/* Avaliador 1 */}
              <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                <div className="d-flex align-items-center gap-2">
                  <span className="badge bg-secondary px-2 py-1">AVALIADOR</span>
                  <span className="fw-medium text-dark">Profa. Dra. Marta Alves</span>
                </div>
                <span className="text-warning small fw-semibold">⏳ pendente</span>
              </div>

              {/* Avaliador 2 */}
              <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                <div className="d-flex align-items-center gap-2">
                  <span className="badge bg-secondary px-2 py-1">AVALIADOR</span>
                  <span className="fw-medium text-dark">Prof. Dr. Rui Prado (externo – UFG)</span>
                </div>
                <span className="text-warning small fw-semibold">⏳ pendente</span>
              </div>

              {/* Suplente */}
              <div className="d-flex justify-content-between align-items-center py-2">
                <div className="d-flex align-items-center gap-2">
                  <span className="badge bg-light text-secondary border px-2 py-1">SUPLENTE</span>
                </div>
                <div style={{ maxWidth: '320px', width: '100%' }}>
                  <select
                    className="form-select form-select-sm"
                    value={suplente}
                    onChange={(e) => setSuplente(e.target.value)}
                  >
                    <option value="">Selecione um professor...</option>
                    <option value="Profa. Ma. Ana Reis">Profa. Ma. Ana Reis</option>
                    <option value="Prof. Dr. Fernando Dias">Prof. Dr. Fernando Dias</option>
                  </select>
                </div>
              </div>
            </div>

            <hr className="my-4 text-light" />

            {/* Seção 2: Grade de Disponibilidade */}
            <h2 className="h6 fw-bold text-dark mb-3">2. Horários com todos os membros disponíveis</h2>

            <div className="row g-2 text-center mb-3">
              {Object.entries(slots).map(([dia, listaSlots]) => (
                <div key={dia} className="col-3">
                  <div className="fw-semibold small text-secondary mb-2">{dia}</div>
                  {listaSlots.map((s) => {
                    const isSelected =
                      horarioEscolhido.dia === s.dia && horarioEscolhido.hora === s.hora;
                    return (
                      <button
                        key={s.hora}
                        type="button"
                        className={`time-slot-btn ${
                          !s.disponivel
                            ? 'time-slot-unavailable'
                            : isSelected
                            ? 'time-slot-selected'
                            : 'time-slot-available'
                        }`}
                        onClick={() => handleSelectSlot(s)}
                        disabled={!s.disponivel}
                      >
                        {s.hora}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="d-flex gap-3 small text-secondary mt-2">
              <span className="d-flex align-items-center gap-1">
                <span
                  className="badge bg-success-subtle text-success-emphasis border border-success-subtle"
                  style={{ width: '12px', height: '12px', display: 'inline-block', padding: 0 }}
                />{' '}
                livre todos disponíveis
              </span>
              <span className="d-flex align-items-center gap-1">
                <span
                  className="badge bg-light text-muted border"
                  style={{ width: '12px', height: '12px', display: 'inline-block', padding: 0 }}
                />{' '}
                indisponível conflito de agenda
              </span>
            </div>
          </div>
        </div>

        {/* Coluna 2: Local, Modalidade e Resumo */}
        <div className="col-12 col-lg-5">
          <div className="card shadow-sm border-0 rounded-3 p-4">
            <h2 className="h6 fw-bold text-dark mb-3">3. Local e modalidade</h2>

            <form onSubmit={handleSubmit}>
              {/* Segmented Buttons de Modalidade */}
              <div className="btn-group w-100 mb-3" role="group">
                <button
                  type="button"
                  className={`btn ${
                    modalidade === 'PRESENCIAL' ? 'btn-primary' : 'btn-outline-primary'
                  }`}
                  onClick={() => setModalidade('PRESENCIAL')}
                >
                  Presencial
                </button>
                <button
                  type="button"
                  className={`btn ${
                    modalidade === 'REMOTA' ? 'btn-primary' : 'btn-outline-primary'
                  }`}
                  onClick={() => setModalidade('REMOTA')}
                >
                  Remota
                </button>
                <button
                  type="button"
                  className={`btn ${
                    modalidade === 'HIBRIDA' ? 'btn-primary' : 'btn-outline-primary'
                  }`}
                  onClick={() => setModalidade('HIBRIDA')}
                >
                  Híbrida
                </button>
              </div>

              {/* Seleção de Sala */}
              {modalidade !== 'REMOTA' && (
                <div className="mb-3">
                  <label className="form-label text-secondary small fw-semibold">Sala</label>
                  <select
                    className="form-select"
                    value={salaSelecionada}
                    onChange={(e) => setSalaSelecionada(e.target.value)}
                  >
                    <option value="1">Bloco C – Sala 204 (30 lugares, projetor)</option>
                    <option value="2">Bloco B – Sala 110 (40 lugares, projetor)</option>
                    <option value="3">Bloco A – Auditório Central (120 lugares)</option>
                  </select>
                  <div className="text-success small fw-medium mt-1">
                    ✓ Sala livre em {horarioEscolhido.dia.split(' ')[1]} às {horarioEscolhido.hora}
                  </div>
                </div>
              )}

              {modalidade === 'REMOTA' && (
                <div className="mb-3">
                  <label className="form-label text-secondary small fw-semibold">Link da reunião remota</label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://meet.google.com/..."
                    defaultValue="https://meet.google.com/abc-defg-hij"
                  />
                </div>
              )}

              {/* Duração */}
              <div className="mb-4">
                <label className="form-label text-secondary small fw-semibold">Duração</label>
                <select
                  className="form-select"
                  value={duracao}
                  onChange={(e) => setDuracao(e.target.value)}
                >
                  <option value="60">60 minutos</option>
                  <option value="90">90 minutos</option>
                  <option value="120">120 minutos</option>
                </select>
              </div>

              {/* Box de Resumo (Figma) */}
              <div className="bg-light p-3 rounded-3 border mb-4">
                <div className="fw-bold text-dark small mb-2">Resumo</div>
                <div className="small text-secondary mb-1">
                  Terça, 25/11/2026 · {horarioEscolhido.hora}–11:30
                </div>
                <div className="small text-secondary mb-1">
                  Bloco C – Sala 204 · {modalidade}
                </div>
                <div className="small text-secondary">
                  3 membros + {suplente ? '1 suplente' : 'sem suplente'}
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-100 py-2 fw-semibold"
                disabled={enviando}
              >
                {enviando ? 'Enviando...' : 'Enviar solicitação'}
              </Button>

              <div className="text-center text-muted small mt-2">
                Os membros receberão um convite por notificação.
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
