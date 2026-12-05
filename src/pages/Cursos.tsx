import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Icon from '../components/Icon';
import Input from '../components/Input';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import type { Curso } from '../models/Curso';
import { cursoService } from '../services/cursoService';

export default function Cursos() {
  const { user } = useAuth();
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nome, setNome] = useState('');
  const [codigo, setCodigo] = useState('');
  const [feedback, setFeedback] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const lista = await cursoService.listar();
      setCursos(lista);
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Não foi possível carregar os cursos. Verifique se a API está rodando.' });
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const abrirNovo = () => {
    setEditandoId(null);
    setNome('');
    setCodigo('');
    setModalAberto(true);
  };

  const abrirEdicao = (curso: Curso) => {
    setEditandoId(curso.id);
    setNome(curso.nome);
    setCodigo(curso.codigo);
    setModalAberto(true);
  };

  const handleSalvar = async (e: FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    setFeedback(null);
    try {
      const dados = {
        nome,
        codigo: codigo.toUpperCase(),
        coordenadorId: user?.id ?? 5,
      };
      if (editandoId !== null) {
        const atualizado = await cursoService.atualizar(editandoId, dados);
        setCursos((prev) => prev.map((c) => (c.id === editandoId ? atualizado : c)));
        setFeedback({ tipo: 'success', texto: `Curso "${nome}" atualizado com sucesso!` });
      } else {
        const criado = await cursoService.criar(dados);
        setCursos((prev) => [...prev, criado]);
        setFeedback({ tipo: 'success', texto: `Curso "${nome}" cadastrado com sucesso!` });
      }
      setModalAberto(false);
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Erro ao salvar curso.' });
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (id: number) => {
    setFeedback(null);
    try {
      await cursoService.excluir(id);
      setCursos((prev) => prev.filter((c) => c.id !== id));
      setFeedback({ tipo: 'success', texto: 'Curso removido com sucesso.' });
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Erro ao remover curso.' });
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Coordenação"
        title="Gestão de cursos"
        subtitle="Cadastro e manutenção dos cursos vinculados às bancas de TCC."
        actions={
          <Button variant="primary" onClick={abrirNovo}>
            <Icon name="plus-lg" className="me-1" />
            Novo curso
          </Button>
        }
      />

      {feedback && (
        <Alert variant={feedback.tipo} onClose={() => setFeedback(null)}>
          {feedback.texto}
        </Alert>
      )}

      <Card title="Cursos cadastrados">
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
                  <th>Código</th>
                  <th>Nome do curso</th>
                  <th className="text-end">Ações</th>
                </tr>
              </thead>
              <tbody>
                {cursos.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="text-center text-muted py-3">
                      Nenhum curso cadastrado.
                    </td>
                  </tr>
                ) : (
                  cursos.map((curso) => (
                    <tr key={curso.id} className="small">
                      <td className="fw-semibold">{curso.codigo}</td>
                      <td>{curso.nome}</td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <Button variant="outline-secondary" size="sm" onClick={() => abrirEdicao(curso)}>
                            Editar
                          </Button>
                          <Button variant="outline-danger" size="sm" onClick={() => handleExcluir(curso.id)}>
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
        title={editandoId !== null ? 'Editar curso' : 'Cadastrar novo curso'}
        onClose={() => setModalAberto(false)}
      >
        <form onSubmit={handleSalvar}>
          <Input
            label="Nome do curso"
            placeholder="ex: Engenharia de Software"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
          <Input
            label="Código"
            placeholder="ex: ES01"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            required
          />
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
