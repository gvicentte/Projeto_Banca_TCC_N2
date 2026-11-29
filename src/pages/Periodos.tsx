import { useState } from 'react';
import Button from '../components/Button';
import Card from '../components/Card';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Alert from '../components/Alert';

interface PeriodoItem {
  id: number;
  descricao: string;
  inicioAgendamento: string;
  fimAgendamento: string;
  prazoEnvioPreBanca: string;
  prazoEnvioVersaoFinal: string;
  ativo: boolean;
}

export default function Periodos() {
  const [periodos, setPeriodos] = useState<PeriodoItem[]>([
    {
      id: 1,
      descricao: '2026-2',
      inicioAgendamento: '23/11/2026',
      fimAgendamento: '05/12/2026',
      prazoEnvioPreBanca: '20/11/2026',
      prazoEnvioVersaoFinal: '19/12/2026',
      ativo: true,
    },
    {
      id: 2,
      descricao: '2026-1',
      inicioAgendamento: '20/05/2026',
      fimAgendamento: '10/06/2026',
      prazoEnvioPreBanca: '15/05/2026',
      prazoEnvioVersaoFinal: '25/06/2026',
      ativo: false,
    },
  ]);

  const [modalAberto, setModalAberto] = useState(false);
  const [descricao, setDescricao] = useState('');
  const [inicioAgendamento, setInicioAgendamento] = useState('');
  const [fimAgendamento, setFimAgendamento] = useState('');
  const [prazoPreBanca, setPrazoPreBanca] = useState('');
  const [prazoFinal, setPrazoFinal] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();
    const novo: PeriodoItem = {
      id: Date.now(),
      descricao,
      inicioAgendamento,
      fimAgendamento,
      prazoEnvioPreBanca: prazoPreBanca,
      prazoEnvioVersaoFinal: prazoFinal,
      ativo: true,
    };
    setPeriodos([novo, ...periodos]);
    setFeedback(`Período ${descricao} criado com sucesso!`);
    setModalAberto(false);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 fw-bold text-dark mb-1">Gestão de Períodos Letivos</h1>
          <p className="text-secondary mb-0">Controle de calendários, prazos de envio de PDF e janelas de agendamento</p>
        </div>
        <Button variant="primary" onClick={() => setModalAberto(true)}>
          + Novo Período
        </Button>
      </div>

      {feedback && (
        <Alert variant="success" onClose={() => setFeedback(null)}>
          {feedback}
        </Alert>
      )}

      <Card title="Períodos Cadastrados" className="border-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr className="small text-secondary">
                <th>Período</th>
                <th>Prazo Pré-Banca</th>
                <th>Janela Agendamento</th>
                <th>Prazo Versão Final</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {periodos.map((p) => (
                <tr key={p.id} className="small">
                  <td className="fw-semibold text-dark">{p.descricao}</td>
                  <td>{p.prazoEnvioPreBanca}</td>
                  <td>{p.inicioAgendamento} – {p.fimAgendamento}</td>
                  <td>{p.prazoEnvioVersaoFinal}</td>
                  <td>
                    {p.ativo ? (
                      <span className="badge bg-success-subtle text-success-emphasis border border-success-subtle">
                        Vigente
                      </span>
                    ) : (
                      <span className="badge bg-light text-muted border">Encerrado</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal show={modalAberto} title="Novo Período Letivo" onClose={() => setModalAberto(false)}>
        <form onSubmit={handleSalvar}>
          <Input
            label="Descrição do Período"
            placeholder="ex: 2027-1"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            required
          />
          <Input
            label="Prazo de Envio Pré-Banca"
            type="date"
            value={prazoPreBanca}
            onChange={(e) => setPrazoPreBanca(e.target.value)}
            required
          />
          <div className="row g-2 mb-3">
            <div className="col-6">
              <Input
                label="Início Agendamento"
                type="date"
                value={inicioAgendamento}
                onChange={(e) => setInicioAgendamento(e.target.value)}
                required
              />
            </div>
            <div className="col-6">
              <Input
                label="Fim Agendamento"
                type="date"
                value={fimAgendamento}
                onChange={(e) => setFimAgendamento(e.target.value)}
                required
              />
            </div>
          </div>
          <Input
            label="Prazo de Envio Versão Final"
            type="date"
            value={prazoFinal}
            onChange={(e) => setPrazoFinal(e.target.value)}
            required
          />
          <div className="d-flex justify-content-end gap-2">
            <Button variant="secondary" onClick={() => setModalAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              Salvar Período
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
