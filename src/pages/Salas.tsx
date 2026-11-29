import { useState } from 'react';
import Button from '../components/Button';
import Card from '../components/Card';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Alert from '../components/Alert';
import Icon from '../components/Icon';
import PageHeader from '../components/PageHeader';

interface SalaItem {
  id: number;
  nome: string;
  bloco: string;
  capacidade: number;
  possuiProjetor: boolean;
}

export default function Salas() {
  const [salas, setSalas] = useState<SalaItem[]>([
    { id: 1, nome: 'Sala 204', bloco: 'Bloco C', capacidade: 30, possuiProjetor: true },
    { id: 2, nome: 'Sala 110', bloco: 'Bloco B', capacidade: 40, possuiProjetor: true },
    { id: 3, nome: 'Auditório Central', bloco: 'Bloco A', capacidade: 120, possuiProjetor: true },
    { id: 4, nome: 'Sala de Reuniões 03', bloco: 'Bloco C', capacidade: 15, possuiProjetor: false },
  ]);

  const [modalAberto, setModalAberto] = useState(false);
  const [nome, setNome] = useState('');
  const [bloco, setBloco] = useState('Bloco C');
  const [capacidade, setCapacidade] = useState(30);
  const [possuiProjetor, setPossuiProjetor] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();
    const nova: SalaItem = {
      id: Date.now(),
      nome,
      bloco,
      capacidade: Number(capacidade),
      possuiProjetor,
    };
    setSalas([...salas, nova]);
    setFeedback(`Sala "${nome}" cadastrada com sucesso!`);
    setModalAberto(false);
    setNome('');
  };

  const handleExcluir = (id: number) => {
    setSalas(salas.filter((s) => s.id !== id));
    setFeedback('Sala removida com sucesso.');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Coordenação · Cadastros"
        title="Salas"
        subtitle="Capacidade e recursos das salas usadas nas defesas presenciais."
        actions={
          <Button variant="primary" onClick={() => setModalAberto(true)}>
            <Icon name="plus-lg" className="me-1" />
            Nova sala
          </Button>
        }
      />

      {feedback && (
        <Alert variant="success" onClose={() => setFeedback(null)}>
          {feedback}
        </Alert>
      )}

      <Card title="Salas Cadastradas">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr className="small text-secondary">
                <th>Nome</th>
                <th>Bloco</th>
                <th>Capacidade</th>
                <th>Projetor</th>
                <th className="text-end">Ações</th>
              </tr>
            </thead>
            <tbody>
              {salas.map((sala) => (
                <tr key={sala.id} className="small">
                  <td className="fw-semibold text-dark">{sala.nome}</td>
                  <td>{sala.bloco}</td>
                  <td>{sala.capacidade} pessoas</td>
                  <td>
                    {sala.possuiProjetor ? (
                      <span className="badge bg-success-subtle text-success-emphasis border border-success-subtle">
                        Sim
                      </span>
                    ) : (
                      <span className="badge bg-light text-muted border">Não</span>
                    )}
                  </td>
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm py-1 px-2"
                      onClick={() => handleExcluir(sala.id)}
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal show={modalAberto} title="Cadastrar Nova Sala" onClose={() => setModalAberto(false)}>
        <form onSubmit={handleSalvar}>
          <Input
            label="Nome da Sala"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="ex: Sala 302"
            required
          />
          <div className="mb-3">
            <label className="form-label small fw-semibold">Bloco</label>
            <select className="form-select" value={bloco} onChange={(e) => setBloco(e.target.value)}>
              <option value="Bloco A">Bloco A</option>
              <option value="Bloco B">Bloco B</option>
              <option value="Bloco C">Bloco C</option>
            </select>
          </div>
          <Input
            label="Capacidade de Lugares"
            type="number"
            value={capacidade}
            onChange={(e) => setCapacidade(Number(e.target.value))}
            required
          />
          <div className="form-check mb-4">
            <input
              className="form-check-input"
              type="checkbox"
              id="projetorCheck"
              checked={possuiProjetor}
              onChange={(e) => setPossuiProjetor(e.target.checked)}
            />
            <label className="form-check-label small" htmlFor="projetorCheck">
              Possui projetor multimídia
            </label>
          </div>
          <div className="d-flex justify-content-end gap-2">
            <Button variant="secondary" onClick={() => setModalAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              Cadastrar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
