import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { alunoService } from '../services/alunoService';
import { notificacaoService } from '../services/notificacaoService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';

interface NotificacaoItem {
  id: number;
  mensagem: string;
  tempo: string;
  tipo: string;
}

export default function PainelAluno() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tcc, setTcc] = useState({
    titulo: 'Classificação de imagens de raio-X com redes neurais convolucionais',
    orientador: 'Prof. Dr. Carlos Lima',
    coorientadora: 'Profa. Ma. Ana Reis',
    status: 'APTO_BANCA',
  });

  const [notificacoes, setNotificacoes] = useState<NotificacaoItem[]>([
    {
      id: 1,
      mensagem: 'Seu orientador aprovou o PDF de pré-banca (v2).',
      tempo: 'hoje, 14:10',
      tipo: 'sucesso',
    },
    {
      id: 2,
      mensagem: 'A janela de agendamento de bancas abre em 23/11.',
      tempo: 'ontem',
      tipo: 'info',
    },
  ]);

  useEffect(() => {
    if (!user) return;

    const nomeDoProfessor = async (professorId: number | null): Promise<string> => {
      if (professorId === null) return '—';
      const professor = await professorService.buscarPorId(professorId);
      const usuario = await usuarioService.buscarPorId(professor.usuarioId);
      return usuario.nome;
    };

    const carregar = async () => {
      try {
        const aluno = await alunoService.buscarPorUsuarioId(user.id);
        if (aluno) {
          const tccs = await tccService.buscarPorAlunoId(aluno.id);
          if (tccs.length > 0) {
            const atual = tccs[0];
            const [orientador, coorientadora] = await Promise.all([
              nomeDoProfessor(atual.orientadorId),
              nomeDoProfessor(atual.coorientadorId),
            ]);
            setTcc({ titulo: atual.titulo, orientador, coorientadora, status: atual.status });
          }
        }

        const lista = await notificacaoService.listarPorUsuarioId(user.id);
        setNotificacoes(
          lista.map((n) => ({
            id: n.id,
            mensagem: n.mensagem,
            tempo: new Date(n.enviadaEm).toLocaleString('pt-BR', {
              dateStyle: 'short',
              timeStyle: 'short',
            }),
            tipo: n.tipo === 'ENVIO_ARQUIVO' || n.tipo === 'RESULTADO' ? 'sucesso' : 'info',
          }))
        );
      } catch {
        setNotificacoes([]);
      }
    };

    carregar();
  }, [user]);

  const primeiroNome = user?.nome ? user.nome.split(' ')[0] : 'Mariana';

  return (
    <div>
      {/* Cabeçalho de Boas-Vindas */}
      <div className="mb-4">
        <h1 className="h3 fw-bold text-dark mb-1">Olá, {primeiroNome}</h1>
        <p className="text-secondary mb-0">Acompanhe o andamento do seu TCC.</p>
      </div>

      {/* Card Principal: Meu TCC + Stepper */}
      <div className="card shadow-sm border-0 mb-4 rounded-3">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <span className="text-secondary small fw-medium text-uppercase">Meu TCC</span>
            <Badge variant="apto-banca">{tcc.status}</Badge>
          </div>

          <h2 className="h4 fw-bold text-dark mb-2">
            {tcc.titulo}
          </h2>

          <p className="text-secondary small mb-4">
            Orientador: <span className="text-dark fw-medium">{tcc.orientador}</span> · Coorientadora:{' '}
            <span className="text-dark fw-medium">{tcc.coorientadora}</span>
          </p>

          <hr className="text-light" />

          {/* Stepper de 5 Etapas do Figma */}
          <div className="stepper-container pt-3">
            {/* Linha de conexão de fundo */}
            <div
              className="position-absolute w-100"
              style={{
                height: '2px',
                backgroundColor: '#e2e8f0',
                top: '32px',
                zIndex: 1,
              }}
            />

            {/* Etapa 1 */}
            <div className="stepper-step">
              <div className="stepper-circle completed">✓</div>
              <span className="stepper-label">TCC cadastrado</span>
            </div>

            {/* Etapa 2 */}
            <div className="stepper-step">
              <div className="stepper-circle completed">✓</div>
              <span className="stepper-label">PDF pré-banca aprovado</span>
            </div>

            {/* Etapa 3 (Ativa) */}
            <div className="stepper-step">
              <div className="stepper-circle active">3</div>
              <span className="stepper-label active">Solicitar banca</span>
            </div>

            {/* Etapa 4 */}
            <div className="stepper-step">
              <div className="stepper-circle pending">4</div>
              <span className="stepper-label text-muted">Defesa</span>
            </div>

            {/* Etapa 5 */}
            <div className="stepper-step">
              <div className="stepper-circle pending">5</div>
              <span className="stepper-label text-muted">Versão final</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid com 3 Cards de Prazos e Ações */}
      <div className="row g-4 mb-4">
        {/* Card 1: Prazo Pré-banca */}
        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0 rounded-3 h-100 p-4">
            <span className="text-secondary small fw-medium">Prazo pré-banca</span>
            <div className="h2 fw-bold text-dark my-2">20/11/2026</div>
            <div className="d-flex align-items-center gap-1 text-success small fw-medium mt-auto">
              <span>✓</span> <span>PDF enviado (v2)</span>
            </div>
          </div>
        </div>

        {/* Card 2: Janela de Agendamento */}
        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0 rounded-3 h-100 p-4">
            <span className="text-secondary small fw-medium">Janela de agendamento</span>
            <div className="h2 fw-bold text-dark my-2">23/11 – 05/12</div>
            <div className="mt-auto">
              <Button
                variant="primary"
                size="sm"
                className="px-3"
                onClick={() => navigate('/solicitar-banca')}
              >
                Solicitar banca
              </Button>
            </div>
          </div>
        </div>

        {/* Card 3: Prazo Versão Final */}
        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0 rounded-3 h-100 p-4">
            <span className="text-secondary small fw-medium">Prazo versão final</span>
            <div className="h2 fw-bold text-dark my-2">19/12/2026</div>
            <span className="text-muted small mt-auto">Após a defesa</span>
          </div>
        </div>
      </div>

      {/* Card de Notificações Recentes */}
      <Card title="Notificações recentes" className="border-0">
        <div className="list-group list-group-flush">
          {notificacoes.map((notif, index) => (
            <div
              key={notif.id}
              className={`d-flex justify-content-between align-items-center py-3 ${
                index !== notificacoes.length - 1 ? 'border-bottom' : ''
              }`}
            >
              <div className="d-flex align-items-center gap-2">
                {notif.tipo === 'sucesso' ? (
                  <span className="text-success fw-bold">✓</span>
                ) : (
                  <span>📅</span>
                )}
                <span className="text-dark small">{notif.mensagem}</span>
              </div>
              <span className="text-muted small">{notif.tempo}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
