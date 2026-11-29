import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Icon, { type IconName } from '../components/Icon';
import PageHeader from '../components/PageHeader';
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
  const statusPdf: { texto: string; classe: string; icone: IconName } = !ultimoPdf
    ? { texto: 'Nenhum PDF enviado', classe: 'status-neutro', icone: 'info-circle' }
    : ultimoPdf.status === 'APROVADO_ORIENTADOR'
      ? { texto: `PDF aprovado (v${ultimoPdf.versao})`, classe: 'status-ok', icone: 'check-circle' }
      : ultimoPdf.status === 'REJEITADO'
        ? { texto: `PDF rejeitado (v${ultimoPdf.versao})`, classe: 'status-erro', icone: 'x-circle' }
        : { texto: `PDF em análise (v${ultimoPdf.versao})`, classe: 'status-pendente', icone: 'hourglass-split' };

  return (
    <div>
      <PageHeader eyebrow="Área do aluno" title={`Olá, ${primeiroNome}.`} subtitle="Acompanhe o andamento do seu TCC." />

      {erro && <Alert variant="danger">{erro}</Alert>}

      {!tcc ? (
        <Card className="mb-4">
          <div className="vazio">
            <div className="vazio-icone">
              <Icon name="journal-text" />
            </div>
            <h2 className="h5 fw-semibold">Você ainda não cadastrou seu TCC</h2>
            <p className="text-secondary">Cadastre o título, o resumo e escolha seu orientador para começar.</p>
            <Button variant="primary" onClick={() => navigate('/meu-tcc')}>
              Cadastrar TCC
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <section className="hero-tcc" aria-label="Meu TCC">
            <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
              <span className="eyebrow">Meu TCC</span>
              <Badge variant={varianteStatusTcc[tcc.status]}>{tcc.status}</Badge>
            </div>
            <h2 className="hero-tcc-titulo">{tcc.titulo}</h2>
            <p className="hero-tcc-meta mb-0">
              Orientação: <strong>{orientacao.orientador}</strong>
              {orientacao.coorientador && (
                <>
                  {' · '}Coorientação: <strong>{orientacao.coorientador}</strong>
                </>
              )}
            </p>

            <ol className="stepper-container list-unstyled mb-0" aria-label="Etapas do TCC">
              <li className="stepper-trilho" aria-hidden="true" />
              {etapas.map((etapa, i) => {
                const concluida = i < indiceAtual;
                const ativa = i === indiceAtual;
                return (
                  <li className="stepper-step" key={etapa} aria-current={ativa ? 'step' : undefined}>
                    <div className={`stepper-circle ${concluida ? 'completed' : ativa ? 'active' : 'pending'}`}>
                      {concluida ? <Icon name="check-lg" label="Concluída" /> : String(i + 1).padStart(2, '0')}
                    </div>
                    <span className={`stepper-label ${ativa ? 'active' : concluida ? 'concluida' : ''}`}>{etapa}</span>
                  </li>
                );
              })}
            </ol>
          </section>

          <div className="row g-3 mb-4">
            <div className="col-12 col-md-4">
              <div className="prazo-card">
                <span className="eyebrow">Prazo pré-banca</span>
                <div className="prazo-numero numeral">
                  {periodo ? formatarData(periodo.prazoEnvioPreBanca) : '—'}
                </div>
                <span className={`status-linha mt-auto ${statusPdf.classe}`}>
                  <Icon name={statusPdf.icone} />
                  {statusPdf.texto}
                </span>
                {tcc.status === 'EM_ANDAMENTO' && (
                  <div className="mt-3">
                    <Button variant="outline-primary" size="sm" onClick={() => navigate('/envio-pdf')}>
                      Enviar PDF
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="prazo-card">
                <span className="eyebrow">Janela de agendamento</span>
                <div className="prazo-numero numeral">
                  {periodo
                    ? `${formatarData(periodo.inicioAgendamento).slice(0, 5)}–${formatarData(periodo.fimAgendamento).slice(0, 5)}`
                    : '—'}
                </div>
                <div className="mt-auto">
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={tcc.status !== 'APTO_BANCA'}
                    onClick={() => navigate('/solicitar-banca')}
                  >
                    Solicitar banca
                    <Icon name="arrow-right" className="ms-2" />
                  </Button>
                  {tcc.status === 'EM_ANDAMENTO' && (
                    <div className="small text-muted mt-2">Disponível após a aprovação do PDF.</div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="prazo-card">
                <span className="eyebrow">Prazo versão final</span>
                <div className="prazo-numero numeral">
                  {periodo ? formatarData(periodo.prazoEnvioVersaoFinal) : '—'}
                </div>
                <span className="text-muted small mt-auto">Após a defesa</span>
              </div>
            </div>
          </div>
        </>
      )}

      <Card title="Notificações recentes">
        {notificacoes.length === 0 ? (
          <p className="text-muted small mb-0">Nenhuma notificação por enquanto.</p>
        ) : (
          <ul className="lista-notificacoes">
            {notificacoes.map((n) => {
              const positiva = n.tipo === 'ENVIO_ARQUIVO' || n.tipo === 'RESULTADO';
              return (
                <li key={n.id}>
                  <div className="d-flex align-items-start gap-3">
                    <span className={`notificacao-icone ${positiva ? 'positivo' : ''}`}>
                      <Icon name={positiva ? 'check-lg' : n.tipo === 'CONVITE' ? 'people' : 'clock'} />
                    </span>
                    <span className={`small pt-1 ${n.lida ? 'text-secondary' : 'fw-medium'}`}>{n.mensagem}</span>
                  </div>
                  <span className="text-muted small text-nowrap pt-1">{formatarDataHora(n.enviadaEm)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
