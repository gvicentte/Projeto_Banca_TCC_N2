import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Icon from '../components/Icon';
import Input from '../components/Input';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import type { Professor, TitulacaoProfessor } from '../models/Professor';
import { professorService } from '../services/professorService';
import { usuarioService } from '../services/usuarioService';

interface ProfessorComNome extends Professor {
  nome: string;
  email: string;
}

export default function Professores() {
  const [professores, setProfessores] = useState<ProfessorComNome[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<ProfessorComNome | null>(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [siape, setSiape] = useState('');
  const [titulacao, setTitulacao] = useState<TitulacaoProfessor>('DOUTOR');
  const [areaAtuacao, setAreaAtuacao] = useState('');
  const [externo, setExterno] = useState(false);
  const [instituicao, setInstituicao] = useState('PUC GO');
  const [feedback, setFeedback] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const [listaProfs, listaUsuarios] = await Promise.all([
        professorService.listar(),
        usuarioService.listar(),
      ]);
      const mapaUsuarios = new Map(listaUsuarios.map((u) => [u.id, u]));
      const combinados: ProfessorComNome[] = listaProfs.map((p) => {
        const u = mapaUsuarios.get(p.usuarioId);
        return {
          ...p,
          nome: u?.nome ?? `Professor #${p.id}`,
          email: u?.email ?? '',
        };
      });
      setProfessores(combinados);
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Não foi possível carregar os professores. Verifique se a API está rodando.' });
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
    setSiape('');
    setTitulacao('DOUTOR');
    setAreaAtuacao('');
    setExterno(false);
    setInstituicao('PUC GO');
    setModalAberto(true);
  };

  const abrirEdicao = (prof: ProfessorComNome) => {
    setEditando(prof);
    setNome(prof.nome);
    setEmail(prof.email);
    setSiape(prof.siape);
    setTitulacao(prof.titulacao);
    setAreaAtuacao(prof.areaAtuacao);
    setExterno(prof.externo);
    setInstituicao(prof.instituicaoOrigem);
    setModalAberto(true);
  };

  const handleSalvar = async (e: FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    setFeedback(null);
    try {
      if (editando) {
        await usuarioService.atualizar(editando.usuarioId, { nome, email });
        const profAtualizado = await professorService.atualizar(editando.id, {
          siape,
          titulacao,
          areaAtuacao,
          externo,
          instituicaoOrigem: externo ? instituicao : 'PUC GO',
        });
        setProfessores((prev) =>
          prev.map((p) => (p.id === editando.id ? { ...profAtualizado, nome, email } : p))
        );
        setFeedback({ tipo: 'success', texto: `Professor(a) ${nome} atualizado com sucesso!` });
      } else {
        const emailFinal = (email || `${nome.toLowerCase().replace(/\s+/g, '.')}@univ.edu.br`).trim();
        const existentes = await usuarioService.buscarPorEmail(emailFinal);
        if (existentes.length > 0) {
          setFeedback({ tipo: 'danger', texto: 'Já existe um usuário cadastrado com este e-mail.' });
          setSalvando(false);
          return;
        }
        const usuarioCriado = await usuarioService.criar({
          nome,
          email: emailFinal,
          senha: '123',
          perfil: 'PROFESSOR',
          ativo: true,
          criadoEm: new Date().toISOString(),
        });

        const profCriado = await professorService.criar({
          usuarioId: usuarioCriado.id,
          siape,
          titulacao,
          areaAtuacao,
          externo,
          instituicaoOrigem: externo ? instituicao : 'PUC GO',
        });

        setProfessores((prev) => [
          ...prev,
          { ...profCriado, nome: usuarioCriado.nome, email: usuarioCriado.email },
        ]);
        setFeedback({ tipo: 'success', texto: `Professor(a) ${nome} cadastrado com sucesso!` });
      }
      setModalAberto(false);
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Erro ao salvar professor.' });
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (id: number) => {
    setFeedback(null);
    try {
      await professorService.excluir(id);
      setProfessores((prev) => prev.filter((p) => p.id !== id));
      setFeedback({ tipo: 'success', texto: 'Professor removido com sucesso.' });
    } catch {
      setFeedback({ tipo: 'danger', texto: 'Erro ao remover professor.' });
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Coordenação"
        title="Gestão de docentes e avaliadores"
        subtitle="Controle do corpo docente, orientadores e membros externos de bancas."
        actions={
          <Button variant="primary" onClick={abrirNovo}>
            <Icon name="plus-lg" className="me-1" />
            Novo professor
          </Button>
        }
      />

      {feedback && (
        <Alert variant={feedback.tipo} onClose={() => setFeedback(null)}>
          {feedback.texto}
        </Alert>
      )}

      <Card title="Corpo docente e membros de banca">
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
                  <th>SIAPE</th>
                  <th>Titulação</th>
                  <th>Área de atuação</th>
                  <th>Vínculo</th>
                  <th>Instituição</th>
                  <th className="text-end">Ações</th>
                </tr>
              </thead>
              <tbody>
                {professores.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center text-muted py-3">
                      Nenhum professor cadastrado.
                    </td>
                  </tr>
                ) : (
                  professores.map((prof) => (
                    <tr key={prof.id} className="small">
                      <td className="fw-semibold">{prof.nome}</td>
                      <td>{prof.siape}</td>
                      <td>
                        <span className="badge bg-light text-dark border">{prof.titulacao}</span>
                      </td>
                      <td>{prof.areaAtuacao}</td>
                      <td>
                        {prof.externo ? (
                          <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">
                            Externo
                          </span>
                        ) : (
                          <span className="badge bg-primary-subtle text-primary-emphasis border border-primary-subtle">
                            Interno
                          </span>
                        )}
                      </td>
                      <td className="text-secondary">{prof.instituicaoOrigem}</td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <Button variant="outline-secondary" size="sm" onClick={() => abrirEdicao(prof)}>
                            Editar
                          </Button>
                          <Button variant="outline-danger" size="sm" onClick={() => handleExcluir(prof.id)}>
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
        title={editando ? 'Editar professor / membro' : 'Cadastrar professor / membro'}
        onClose={() => setModalAberto(false)}
      >
        <form onSubmit={handleSalvar}>
          <Input
            label="Nome completo"
            placeholder="ex: Prof. Dr. João Santos"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
          <Input
            label="E-mail institucional"
            type="email"
            placeholder="ex: joao.santos@univ.edu.br"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="SIAPE ou identificação"
            placeholder="ex: 123456"
            value={siape}
            onChange={(e) => setSiape(e.target.value)}
            required
          />
          <div className="mb-3">
            <label className="form-label small fw-semibold">Titulação</label>
            <select
              className="form-select"
              value={titulacao}
              onChange={(e) => setTitulacao(e.target.value as TitulacaoProfessor)}
            >
              <option value="ESPECIALISTA">Especialista</option>
              <option value="MESTRE">Mestre</option>
              <option value="DOUTOR">Doutor</option>
            </select>
          </div>
          <Input
            label="Área de atuação"
            placeholder="ex: Redes de Computadores"
            value={areaAtuacao}
            onChange={(e) => setAreaAtuacao(e.target.value)}
            required
          />
          <div className="form-check mb-3">
            <input
              className="form-check-input"
              type="checkbox"
              id="externoCheck"
              checked={externo}
              onChange={(e) => setExterno(e.target.checked)}
            />
            <label className="form-check-label small" htmlFor="externoCheck">
              Membro externo à instituição
            </label>
          </div>
          {externo && (
            <Input
              label="Instituição de origem"
              placeholder="ex: UFG, USP, Instituto X"
              value={instituicao}
              onChange={(e) => setInstituicao(e.target.value)}
              required
            />
          )}
          <div className="d-flex justify-content-end gap-2">
            <Button variant="secondary" onClick={() => setModalAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={salvando}>
              {salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Salvar'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
