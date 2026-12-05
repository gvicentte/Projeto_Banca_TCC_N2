import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Icon from '../components/Icon';
import Input from '../components/Input';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';
import { periodoService } from '../services/periodoService';
import { formatarData } from '../utils/formatadores';

export default function Periodos() {
  const [periodos, setPeriodos] = useState<PeriodoLetivo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [descricao, setDescricao] = useState('');
  const [inicioAgendamento, setInicioAgendamento] = useState('');
  const [fimAgendamento, setFimAgendamento] = useState('');
  const [prazoPreBanca, setPrazoPreBanca] = useState('');
  const [prazoFinal, setPrazoFinal] = useState('');
  const [feedback, setFeedback] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const lista = await periodoService.listar();
      setPeriodos(lista);
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Não foi possível carregar os períodos. Verifique se a API está rodando.' });
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const abrirNovo = () => {
    setEditandoId(null);
    setDescricao('');
    setInicioAgendamento('');
    setFimAgendamento('');
    setPrazoPreBanca('');
    setPrazoFinal('');
    setModalAberto(true);
  };

  const abrirEdicao = (p: PeriodoLetivo) => {
    setEditandoId(p.id);
    setDescricao(p.descricao);
    setInicioAgendamento(p.inicioAgendamento);
    setFimAgendamento(p.fimAgendamento);
    setPrazoPreBanca(p.prazoEnvioPreBanca);
    setPrazoFinal(p.prazoEnvioVersaoFinal);
    setModalAberto(true);
  };

  const handleSalvar = async (e: FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    setFeedback(null);
    try {
      const dados = {
        descricao,
        inicioAgendamento,
        fimAgendamento,
        prazoEnvioPreBanca: prazoPreBanca,
        prazoEnvioVersaoFinal: prazoFinal,
      };
      if (editandoId !== null) {
        const atualizado = await periodoService.atualizar(editandoId, dados);
        setPeriodos((prev) => prev.map((p) => (p.id === editandoId ? atualizado : p)));
        setFeedback({ tipo: 'success', texto: `Período ${descricao} atualizado com sucesso!` });
      } else {
        const criado = await periodoService.criar(dados);
        setPeriodos((prev) => [criado, ...prev]);
        setFeedback({ tipo: 'success', texto: `Período ${descricao} criado com sucesso!` });
      }
      setModalAberto(false);
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Erro ao salvar período letivo.' });
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (id: number) => {
    setFeedback(null);
    try {
      await periodoService.excluir(id);
      setPeriodos((prev) => prev.filter((p) => p.id !== id));
      setFeedback({ tipo: 'success', texto: 'Período removido com sucesso.' });
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Erro ao remover período.' });
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Coordenação"
        title="Gestão de períodos letivos"
        subtitle="Controle de calendários, prazos de envio de PDF e janelas de agendamento."
        actions={
          <Button variant="primary" onClick={abrirNovo}>
            <Icon name="plus-lg" className="me-1" />
            Novo período
          </Button>
        }
      />

      {feedback && (
        <Alert variant={feedback.tipo} onClose={() => setFeedback(null)}>
          {feedback.texto}
        </Alert>
      )}

      <Card title="Períodos cadastrados">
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
                  <th>Período</th>
                  <th>Prazo Pré-Banca</th>
                  <th>Janela Agendamento</th>
                  <th>Prazo Versão Final</th>
                  <th className="text-end">Ações</th>
                </tr>
              </thead>
              <tbody>
                {periodos.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-3">
                      Nenhum período cadastrado.
                    </td>
                  </tr>
                ) : (
                  periodos.map((p) => (
                    <tr key={p.id} className="small">
                      <td className="fw-semibold">{p.descricao}</td>
                      <td>{formatarData(p.prazoEnvioPreBanca)}</td>
                      <td>
                        {formatarData(p.inicioAgendamento)} – {formatarData(p.fimAgendamento)}
                      </td>
                      <td>{formatarData(p.prazoEnvioVersaoFinal)}</td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <Button variant="outline-secondary" size="sm" onClick={() => abrirEdicao(p)}>
                            Editar
                          </Button>
                          <Button variant="outline-danger" size="sm" onClick={() => handleExcluir(p.id)}>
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
        title={editandoId !== null ? 'Editar período letivo' : 'Novo período letivo'}
        onClose={() => setModalAberto(false)}
      >
        <form onSubmit={handleSalvar}>
          <Input
            label="Descrição do período"
            placeholder="ex: 2027-1"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            required
          />
          <Input
            label="Prazo de envio pré-banca"
            type="date"
            value={prazoPreBanca}
            onChange={(e) => setPrazoPreBanca(e.target.value)}
            required
          />
          <div className="row g-2 mb-3">
            <div className="col-6">
              <Input
                label="Início agendamento"
                type="date"
                value={inicioAgendamento}
                onChange={(e) => setInicioAgendamento(e.target.value)}
                required
              />
            </div>
            <div className="col-6">
              <Input
                label="Fim agendamento"
                type="date"
                value={fimAgendamento}
                onChange={(e) => setFimAgendamento(e.target.value)}
                required
              />
            </div>
          </div>
          <Input
            label="Prazo de envio versão final"
            type="date"
            value={prazoFinal}
            onChange={(e) => setPrazoFinal(e.target.value)}
            required
          />
          <div className="d-flex justify-content-end gap-2">
            <Button variant="secondary" onClick={() => setModalAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={salvando}>
              {salvando ? 'Salvando...' : editandoId !== null ? 'Salvar alterações' : 'Salvar período'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
