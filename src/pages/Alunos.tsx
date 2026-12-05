import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Icon from '../components/Icon';
import Input from '../components/Input';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import type { Aluno } from '../models/Aluno';
import type { Curso } from '../models/Curso';
import { alunoService } from '../services/alunoService';
import { cursoService } from '../services/cursoService';
import { usuarioService } from '../services/usuarioService';

interface AlunoCompleto extends Aluno {
  nome: string;
  email: string;
  cursoNome: string;
}

export default function Alunos() {
  const [alunos, setAlunos] = useState<AlunoCompleto[]>([]);
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<AlunoCompleto | null>(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [matricula, setMatricula] = useState('');
  const [cursoId, setCursoId] = useState('');
  const [feedback, setFeedback] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const [listaAlunos, listaUsuarios, listaCursos] = await Promise.all([
        alunoService.listar(),
        usuarioService.listar(),
        cursoService.listar(),
      ]);
      const mapaUsuarios = new Map(listaUsuarios.map((u) => [u.id, u]));
      const mapaCursos = new Map(listaCursos.map((c) => [c.id, c]));

      setCursos(listaCursos);
      setAlunos(
        listaAlunos.map((a) => ({
          ...a,
          nome: mapaUsuarios.get(a.usuarioId)?.nome ?? `Aluno #${a.id}`,
          email: mapaUsuarios.get(a.usuarioId)?.email ?? '',
          cursoNome: mapaCursos.get(a.cursoId)?.nome ?? '—',
        }))
      );
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Não foi possível carregar os alunos. Verifique se a API está rodando.' });
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const abrirNovo = () => {
    setEditando(null);
    setNome('');
    setEmail('');
    setMatricula('');
    setCursoId(cursos[0] ? String(cursos[0].id) : '');
    setModalAberto(true);
  };

  const abrirEdicao = (aluno: AlunoCompleto) => {
    setEditando(aluno);
    setNome(aluno.nome);
    setEmail(aluno.email);
    setMatricula(aluno.matricula);
    setCursoId(String(aluno.cursoId));
    setModalAberto(true);
  };

  const handleSalvar = async (e: FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    setFeedback(null);
    const cursoSelecionado = cursos.find((c) => c.id === Number(cursoId));
    try {
      if (editando) {
        await usuarioService.atualizar(editando.usuarioId, { nome, email });
        const atualizado = await alunoService.atualizar(editando.id, {
          matricula,
          cursoId: Number(cursoId),
        });
        setAlunos((prev) =>
          prev.map((a) =>
            a.id === editando.id
              ? { ...atualizado, nome, email, cursoNome: cursoSelecionado?.nome ?? '—' }
              : a
          )
        );
        setFeedback({ tipo: 'success', texto: `Aluno(a) ${nome} atualizado com sucesso!` });
      } else {
        const existentes = await usuarioService.buscarPorEmail(email.trim());
        if (existentes.length > 0) {
          setFeedback({ tipo: 'danger', texto: 'Já existe um usuário cadastrado com este e-mail.' });
          setSalvando(false);
          return;
        }
        const usuarioCriado = await usuarioService.criar({
          nome,
          email,
          senha: '123',
          perfil: 'ALUNO',
          ativo: true,
          criadoEm: new Date().toISOString(),
        });
        const alunoCriado = await alunoService.criar({
          usuarioId: usuarioCriado.id,
          cursoId: Number(cursoId),
          matricula,
        });
        setAlunos((prev) => [
          ...prev,
          {
            ...alunoCriado,
            nome: usuarioCriado.nome,
            email: usuarioCriado.email,
            cursoNome: cursoSelecionado?.nome ?? '—',
          },
        ]);
        setFeedback({ tipo: 'success', texto: `Aluno(a) ${nome} cadastrado com sucesso!` });
      }
      setModalAberto(false);
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Erro ao salvar aluno.' });
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (id: number) => {
    setFeedback(null);
    try {
      await alunoService.excluir(id);
      setAlunos((prev) => prev.filter((a) => a.id !== id));
      setFeedback({ tipo: 'success', texto: 'Aluno removido com sucesso.' });
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Erro ao remover aluno.' });
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Coordenação"
        title="Gestão de alunos"
        subtitle="Cadastro, edição e vínculo de discentes com seus respectivos cursos."
        actions={
          <Button variant="primary" onClick={abrirNovo}>
            <Icon name="plus-lg" className="me-1" />
            Novo aluno
          </Button>
        }
      />

      {feedback && (
        <Alert variant={feedback.tipo} onClose={() => setFeedback(null)}>
          {feedback.texto}
        </Alert>
      )}

      <Card title="Alunos cadastrados">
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
                  <th>E-mail</th>
                  <th>Matrícula</th>
                  <th>Curso</th>
                  <th className="text-end">Ações</th>
                </tr>
              </thead>
              <tbody>
                {alunos.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-3">
                      Nenhum aluno cadastrado.
                    </td>
                  </tr>
                ) : (
                  alunos.map((aluno) => (
                    <tr key={aluno.id} className="small">
                      <td className="fw-semibold">{aluno.nome}</td>
                      <td>{aluno.email}</td>
                      <td>{aluno.matricula}</td>
                      <td>{aluno.cursoNome}</td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <Button variant="outline-secondary" size="sm" onClick={() => abrirEdicao(aluno)}>
                            Editar
                          </Button>
                          <Button variant="outline-danger" size="sm" onClick={() => handleExcluir(aluno.id)}>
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
        title={editando ? 'Editar aluno' : 'Cadastrar novo aluno'}
        onClose={() => setModalAberto(false)}
      >
        <form onSubmit={handleSalvar}>
          <Input
            label="Nome completo"
            placeholder="ex: João Silva"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
          <Input
            label="E-mail institucional"
            type="email"
            placeholder="ex: joao.silva@univ.edu.br"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Matrícula"
            placeholder="ex: 2023001"
            value={matricula}
            onChange={(e) => setMatricula(e.target.value)}
            required
          />
          <div className="mb-4">
            <label className="form-label small fw-semibold">Curso</label>
            <select
              className="form-select"
              value={cursoId}
              onChange={(e) => setCursoId(e.target.value)}
              required
            >
              {cursos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome} ({c.codigo})
                </option>
              ))}
            </select>
          </div>
          <div className="d-flex justify-content-end gap-2">
            <Button variant="secondary" onClick={() => setModalAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={salvando}>
              {salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Cadastrar'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
