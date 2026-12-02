import { useState } from 'react';
import Button from '../components/Button';
import Card from '../components/Card';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Alert from '../components/Alert';
import Icon from '../components/Icon';
import PageHeader from '../components/PageHeader';
import type { TitulacaoProfessor } from '../models/Professor';

interface ProfessorItem {
  id: number;
  nome: string;
  siape: string;
  titulacao: TitulacaoProfessor;
  areaAtuacao: string;
  externo: boolean;
  instituicaoOrigem: string;
}

export default function Professores() {
  const [professores, setProfessores] = useState<ProfessorItem[]>([
    {
      id: 1,
      nome: 'Prof. Dr. Roussian Di Ramos Alves Gaioso',
      siape: '111222',
      titulacao: 'DOUTOR',
      areaAtuacao: 'Sistemas Distribuidos',
      externo: false,
      instituicaoOrigem: 'PUC GO',
    },
    {
      id: 2,
      nome: 'Profa. Dra. Carmen Cecilia Centeno',
      siape: '222333',
      titulacao: 'DOUTOR',
      areaAtuacao: 'Linguagens Formais e Automatos',
      externo: false,
      instituicaoOrigem: 'PUC GO',
    },
    {
      id: 3,
      nome: 'Prof. Dr. Arlindo Rodrigues Galvao Filho',
      siape: '333444',
      titulacao: 'DOUTOR',
      areaAtuacao: 'Machine Learning',
      externo: true,
      instituicaoOrigem: 'UFG',
    },
    {
      id: 4,
      nome: 'Profa. Me. Daniel Correa da Silva',
      siape: '444555',
      titulacao: 'MESTRE',
      areaAtuacao: 'Tecnologia e Construção de Software',
      externo: false,
      instituicaoOrigem: 'PUC GO',
    },
  ]);

  const [modalAberto, setModalAberto] = useState(false);
  const [nome, setNome] = useState('');
  const [siape, setSiape] = useState('');
  const [titulacao, setTitulacao] = useState<TitulacaoProfessor>('DOUTOR');
  const [areaAtuacao, setAreaAtuacao] = useState('');
  const [externo, setExterno] = useState(false);
  const [instituicao, setInstituicao] = useState('Universidade');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();
    const novo: ProfessorItem = {
      id: Date.now(),
      nome,
      siape,
      titulacao,
      areaAtuacao,
      externo,
      instituicaoOrigem: externo ? instituicao : 'Universidade',
    };
    setProfessores([...professores, novo]);
    setFeedback(`Professor(a) ${nome} cadastrado com sucesso!`);
    setModalAberto(false);
    setNome('');
    setSiape('');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Coordenação · Cadastros"
        title="Professores"
        subtitle="Orientadores e membros de banca, incluindo avaliadores externos."
        actions={
          <Button variant="primary" onClick={() => setModalAberto(true)}>
            <Icon name="plus-lg" className="me-1" />
            Novo professor
          </Button>
        }
      />

      {feedback && (
        <Alert variant="success" onClose={() => setFeedback(null)}>
          {feedback}
        </Alert>
      )}

      <Card title="Corpo Docente e Membros de Banca">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr className="small text-secondary">
                <th>Nome</th>
                <th>SIAPE</th>
                <th>Titulação</th>
                <th>Área de Atuação</th>
                <th>Vínculo</th>
                <th>Instituição</th>
              </tr>
            </thead>
            <tbody>
              {professores.map((prof) => (
                <tr key={prof.id} className="small">
                  <td className="fw-semibold text-dark">{prof.nome}</td>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal show={modalAberto} title="Cadastrar Professor / Membro" onClose={() => setModalAberto(false)}>
        <form onSubmit={handleSalvar}>
          <Input
            label="Nome Completo"
            placeholder="ex: Prof. Dr. João Santos"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
          <Input
            label="SIAPE ou Identificação"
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
            label="Área de Atuação"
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
              label="Instituição de Origem"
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
            <Button type="submit" variant="primary">
              Salvar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
