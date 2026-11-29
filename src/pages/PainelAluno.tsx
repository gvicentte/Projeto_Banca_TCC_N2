import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import type { ArquivoTcc } from '../models/ArquivoTcc';
import type { Notificacao } from '../models/Notificacao';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';
import type { StatusTcc, Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { notificacaoService } from '../services/notificacaoService';
import { periodoService } from '../services/periodoService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import { formatarData, formatarDataHora, varianteStatusTcc } from '../utils/formatadores';

const etapas = ['TCC cadastrado', 'PDF pré-banca aprovado', 'Solicitar banca', 'Defesa', 'Versão final'];

const etapaAtual: Record<StatusTcc, number> = {
  EM_ANDAMENTO: 1,
  APTO_BANCA: 2,
  AGENDADO: 3,
  REPROVADO: 3,
  APROVADO: 4,
  APROVADO_COM_RESSALVAS: 4,
  CONCLUIDO: 5,
};

interface Orientacao {
  orientador: string;
  coorientador: string | null;
}

export default function PainelAluno() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tcc, setTcc] = useState<Tcc | null>(null);
  const [orientacao, setOrientacao] = useState<Orientacao>({ orientador: '—', coorientador: null });
  const [periodo, setPeriodo] = useState<PeriodoLetivo | null>(null);
  const [ultimoPdf, setUltimoPdf] = useState<ArquivoTcc | null>(null);
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const nomeDoProfessor = async (professorId: number): Promise<string> => {
      const professor = await professorService.buscarPorId(professorId);
      const usuario = await usuarioService.buscarPorId(professor.usuarioId);
      return usuario.nome;
    };

    const carregar = async () => {
      setCarregando(true);
      try {
        const [aluno, listaNotificacoes] = await Promise.all([
          alunoService.buscarPorUsuarioId(user.id),
          notificacaoService.listarPorUsuarioId(user.id),
        ]);
        setNotificacoes(listaNotificacoes.slice(0, 5));
        if (!aluno) return;

        const tccs = await tccService.buscarPorAlunoId(aluno.id);
        if (tccs.length === 0) return;
        const atual = tccs[0];
        setTcc(atual);

        const [orientador, coorientador, periodoDoTcc, arquivos] = await Promise.all([
          nomeDoProfessor(atual.orientadorId),
          atual.coorientadorId ? nomeDoProfessor(atual.coorientadorId) : Promise.resolve(null),
          periodoService.buscarPorId(atual.periodoId),
          arquivoService.listarPorTccId(atual.id),
        ]);
        setOrientacao({ orientador, coorientador });
        setPeriodo(periodoDoTcc);
        setUltimoPdf(arquivos.find((a) => a.tipo === 'PRE_BANCA') ?? null);
      } catch {
        setErro('Não foi possível carregar seus dados. Verifique se a API está rodando.');
      } finally {
        setCarregando(false);
      }
    };

    carregar();
  }, [user]);

  const primeiroNome = user?.nome.split(' ')[0] ?? '';

  if (carregando) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
      </div>
    );
  }

  const indiceAtual = tcc ? etapaAtual[tcc.status] : 0;
  const statusPdf = !ultimoPdf
    ? { texto: 'Nenhum PDF enviado', classe: 'text-muted' }
    : ultimoPdf.status === 'APROVADO_ORIENTADOR'
      ? { texto: `✓ PDF aprovado (v${ultimoPdf.versao})`, classe: 'text-success' }
      : ultimoPdf.status === 'REJEITADO'
        ? { texto: `✗ PDF rejeitado (v${ultimoPdf.versao})`, classe: 'text-danger' }
        : { texto: `⏳ PDF em análise (v${ultimoPdf.versao})`, classe: 'text-warning' };

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold text-dark mb-1">Olá, {primeiroNome}</h1>
        <p className="text-secondary mb-0">Acompanhe o andamento do seu TCC.</p>
      </div>

      {erro && <Alert variant="danger">{erro}</Alert>}

      {!tcc ? (
        <div className="card shadow-sm border-0 mb-4 rounded-3">
          <div className="card-body p-4 text-center">
            <div style={{ fontSize: '2.5rem' }}>📝</div>
            <h2 className="h5 fw-bold mt-2">Você ainda não cadastrou seu TCC</h2>
            <p className="text-secondary">
              Cadastre o título, o resumo e escolha seu orientador para começar.
            </p>
            <Button variant="primary" onClick={() => navigate('/meu-tcc')}>
              Cadastrar TCC
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="card shadow-sm border-0 mb-4 rounded-3">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-secondary small fw-medium text-uppercase">Meu TCC</span>
                <Badge variant={varianteStatusTcc[tcc.status]}>{tcc.status}</Badge>
              </div>
              <h2 className="h4 fw-bold text-dark mb-2">{tcc.titulo}</h2>
              <p className="text-secondary small mb-4">
                Orientador: <span className="text-dark fw-medium">{orientacao.orientador}</span>
                {orientacao.coorientador && (
                  <>
                    {' · '}Coorientação:{' '}
                    <span className="text-dark fw-medium">{orientacao.coorientador}</span>
                  </>
                )}
              </p>

              <hr className="text-light" />

              <div className="stepper-container pt-3">
                <div
                  className="position-absolute w-100"
                  style={{ height: '2px', backgroundColor: '#e2e8f0', top: '32px', zIndex: 1 }}
                />
                {etapas.map((etapa, i) => {
                  const concluida = i < indiceAtual;
                  const ativa = i === indiceAtual;
                  return (
                    <div className="stepper-step" key={etapa}>
                      <div className={`stepper-circle ${concluida ? 'completed' : ativa ? 'active' : 'pending'}`}>
                        {concluida ? '✓' : i + 1}
                      </div>
                      <span className={`stepper-label ${ativa ? 'active' : concluida ? '' : 'text-muted'}`}>
                        {etapa}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="row g-4 mb-4">
            <div className="col-12 col-md-4">
              <div className="card shadow-sm border-0 rounded-3 h-100 p-4">
                <span className="text-secondary small fw-medium">Prazo pré-banca</span>
                <div className="h2 fw-bold text-dark my-2">
                  {periodo ? formatarData(periodo.prazoEnvioPreBanca) : '—'}
                </div>
                <div className={`small fw-medium mt-auto ${statusPdf.classe}`}>{statusPdf.texto}</div>
                {tcc.status === 'EM_ANDAMENTO' && (
                  <div className="mt-2">
                    <Button variant="outline-primary" size="sm" onClick={() => navigate('/envio-pdf')}>
                      Enviar PDF
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="card shadow-sm border-0 rounded-3 h-100 p-4">
                <span className="text-secondary small fw-medium">Janela de agendamento</span>
                <div className="h2 fw-bold text-dark my-2">
                  {periodo
                    ? `${formatarData(periodo.inicioAgendamento).slice(0, 5)} – ${formatarData(periodo.fimAgendamento).slice(0, 5)}`
                    : '—'}
                </div>
                <div className="mt-auto">
                  <Button
                    variant="primary"
                    size="sm"
                    className="px-3"
                    disabled={tcc.status !== 'APTO_BANCA'}
                    onClick={() => navigate('/solicitar-banca')}
                  >
                    Solicitar banca
                  </Button>
                  {tcc.status === 'EM_ANDAMENTO' && (
                    <div className="small text-muted mt-2">Disponível após a aprovação do PDF.</div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="card shadow-sm border-0 rounded-3 h-100 p-4">
                <span className="text-secondary small fw-medium">Prazo versão final</span>
                <div className="h2 fw-bold text-dark my-2">
                  {periodo ? formatarData(periodo.prazoEnvioVersaoFinal) : '—'}
                </div>
                <span className="text-muted small mt-auto">Após a defesa</span>
              </div>
            </div>
          </div>
        </>
      )}

      <Card title="Notificações recentes" className="border-0">
        {notificacoes.length === 0 ? (
          <p className="text-muted small mb-0">Nenhuma notificação por enquanto.</p>
        ) : (
          <div className="list-group list-group-flush">
            {notificacoes.map((n, index) => (
              <div
                key={n.id}
                className={`d-flex justify-content-between align-items-center gap-3 py-3 ${
                  index !== notificacoes.length - 1 ? 'border-bottom' : ''
                }`}
              >
                <div className="d-flex align-items-center gap-2">
                  <span>{n.tipo === 'ENVIO_ARQUIVO' || n.tipo === 'RESULTADO' ? '✓' : '📅'}</span>
                  <span className={`small ${n.lida ? 'text-secondary' : 'text-dark fw-medium'}`}>{n.mensagem}</span>
                </div>
                <span className="text-muted small text-nowrap">{formatarDataHora(n.enviadaEm)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
