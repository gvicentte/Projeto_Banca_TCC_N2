import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Icon from '../components/Icon';
import Input from '../components/Input';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import type { Sala } from '../models/Sala';
import { salaService } from '../services/salaService';

export default function Salas() {
  const [salas, setSalas] = useState<Sala[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nome, setNome] = useState('');
  const [bloco, setBloco] = useState('Bloco C');
  const [capacidade, setCapacidade] = useState(30);
  const [possuiProjetor, setPossuiProjetor] = useState(true);
  const [feedback, setFeedback] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const lista = await salaService.listar();
      setSalas(lista);
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Não foi possível carregar as salas. Verifique se a API está rodando.' });
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const abrirNova = () => {
    setEditandoId(null);
    setNome('');
    setBloco('Bloco C');
    setCapacidade(30);
    setPossuiProjetor(true);
    setModalAberto(true);
  };

  const abrirEdicao = (sala: Sala) => {
    setEditandoId(sala.id);
    setNome(sala.nome);
    setBloco(sala.bloco);
    setCapacidade(sala.capacidade);
    setPossuiProjetor(sala.possuiProjetor);
    setModalAberto(true);
  };

  const handleSalvar = async (e: FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    setFeedback(null);
    try {
      const dados = {
        nome,
        bloco,
        capacidade: Number(capacidade),
        possuiProjetor,
      };
      if (editandoId !== null) {
        const atualizada = await salaService.atualizar(editandoId, dados);
        setSalas((prev) => prev.map((s) => (s.id === editandoId ? atualizada : s)));
        setFeedback({ tipo: 'success', texto: `Sala "${nome}" atualizada com sucesso!` });
      } else {
        const criada = await salaService.criar(dados);
        setSalas((prev) => [...prev, criada]);
        setFeedback({ tipo: 'success', texto: `Sala "${nome}" cadastrada com sucesso!` });
      }
      setModalAberto(false);
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Erro ao salvar sala.' });
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (id: number) => {
    setFeedback(null);
    try {
      await salaService.excluir(id);
      setSalas((prev) => prev.filter((s) => s.id !== id));
      setFeedback({ tipo: 'success', texto: 'Sala removida com sucesso.' });
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Erro ao remover sala.' });
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Coordenação"
        title="Gestão de salas"
        subtitle="Controle de capacidade e recursos para defesas presenciais."
        actions={
          <Button variant="primary" onClick={abrirNova}>
            <Icon name="plus-lg" className="me-1" />
            Nova sala
          </Button>
        }
      />

      {feedback && (
        <Alert variant={feedback.tipo} onClose={() => setFeedback(null)}>
          {feedback.texto}
        </Alert>
      )}

      <Card title="Salas cadastradas">
        {carregando ? (
          <div className="d-flex justify-content-center py-4">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Carregando...</span>
            </div>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr className="small text-secondary">
                  <th>Nome</th>
                  <th>Bloco</th>
                  <th>Capacidade</th>
                  <th>Projetor</th>
                  <th className="text-end">Ações</th>
                </tr>
              </thead>
              <tbody>
                {salas.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-3">
                      Nenhuma sala cadastrada.
                    </td>
                  </tr>
                ) : (
                  salas.map((sala) => (
                    <tr key={sala.id} className="small">
                      <td className="fw-semibold">{sala.nome}</td>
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
                        <div className="d-inline-flex gap-1">
                          <Button variant="outline-secondary" size="sm" onClick={() => abrirEdicao(sala)}>
                            Editar
                          </Button>
                          <Button variant="outline-danger" size="sm" onClick={() => handleExcluir(sala.id)}>
                            Excluir
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        show={modalAberto}
        title={editandoId !== null ? 'Editar sala' : 'Cadastrar nova sala'}
        onClose={() => setModalAberto(false)}
      >
        <form onSubmit={handleSalvar}>
          <Input
            label="Nome da sala"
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
            label="Capacidade de lugares"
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
            <Button type="submit" variant="primary" disabled={salvando}>
              {salvando ? 'Salvando...' : editandoId !== null ? 'Salvar alterações' : 'Cadastrar'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
