import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Icon, { type IconName } from '../components/Icon';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { bancaAtiva, encontrarConflitoDeSala, type Banca } from '../models/Banca';
import type { MembroBanca } from '../models/MembroBanca';
import type { Sala } from '../models/Sala';
import type { Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { avaliacaoService } from '../services/avaliacaoService';
import { bancaService } from '../services/bancaService';
import { membroBancaService } from '../services/membroBancaService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import { formatarDataHora, varianteStatusBanca } from '../utils/formatadores';

interface BancaProfessorItem {
  banca: Banca;
  membro: MembroBanca;
  alunoNome: string;
  tituloTcc: string;
  local: string;
  temConflito: boolean;
}

interface PontoUrgencia {
  id: string;
  nivel: 'urgente' | 'atencao';
  icone: IconName;
  titulo: string;
  descricao: string;
  rota: string;
  rotuloAcao: string;
}

function intervaloDaSemanaAtual(): { inicio: number; fim: number } {
  const agora = new Date();
  const inicio = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const dia = inicio.getDay();
  inicio.setDate(inicio.getDate() + (dia === 0 ? -6 : 1 - dia));
  const fim = new Date(inicio);
  fim.setDate(fim.getDate() + 6);
  fim.setHours(23, 59, 59, 999);
  return { inicio: inicio.getTime(), fim: fim.getTime() };
}

export default function PainelProfessor() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bancasSemana, setBancasSemana] = useState<BancaProfessorItem[]>([]);
  const [totalBancasAtivas, setTotalBancasAtivas] = useState(0);
  const [totalAprovacoes, setTotalAprovacoes] = useState(0);
  const [urgencias, setUrgencias] = useState<PontoUrgencia[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const carregar = async () => {
      setCarregando(true);
      setErro(null);
      try {
        const professor = await professorService.buscarPorUsuarioId(user.id);
        if (!professor) {
          setCarregando(false);
          return;
        }

        const [
          minhasParticipacoes,
          todasBancas,
          todosTccs,
          todosArquivos,
          todasAvaliacoes,
          todosAlunos,
          todosUsuarios,
          todasSalas,
        ] = await Promise.all([
          membroBancaService.listarPorProfessorId(professor.id),
          bancaService.listar({ _sort: 'dataHoraInicio', _order: 'asc' }),
          tccService.listar(),
          arquivoService.listar(),
          avaliacaoService.listar(),
          alunoService.listar(),
          usuarioService.listar(),
          salaService.listar(),
        ]);

        const mapaTccs = new Map<number, Tcc>(todosTccs.map((t) => [t.id, t]));
        const mapaAlunos = new Map(todosAlunos.map((a) => [a.id, a]));
        const mapaUsuarios = new Map(todosUsuarios.map((u) => [u.id, u]));
        const mapaSalas = new Map<number, Sala>(todasSalas.map((s) => [s.id, s]));
        const avaliadosPorMembro = new Set(todasAvaliacoes.map((av) => av.membroBancaId));

        const minhasBancas: BancaProfessorItem[] = minhasParticipacoes
          .map((membro) => {
            const banca = todasBancas.find((b) => b.id === membro.bancaId);
            if (!banca) return null;
            const tcc = mapaTccs.get(banca.tccId);
            const aluno = tcc ? mapaAlunos.get(tcc.alunoId) : undefined;
            const alunoUsuario = aluno ? mapaUsuarios.get(aluno.usuarioId) : undefined;
            const sala = banca.salaId ? mapaSalas.get(banca.salaId) : undefined;
            const temConflito =
              bancaAtiva(banca) && encontrarConflitoDeSala(banca, todasBancas) !== undefined;

            return {
              banca,
              membro,
              alunoNome: alunoUsuario?.nome ?? 'Aluno não identificado',
              tituloTcc: tcc?.titulo ?? 'TCC sem título',
              local: sala ? `${sala.bloco} – ${sala.nome}` : 'Remota',
              temConflito,
            };
          })
          .filter((item): item is BancaProfessorItem => item !== null)
          .sort((a, b) => a.banca.dataHoraInicio.localeCompare(b.banca.dataHoraInicio));

        const { inicio, fim } = intervaloDaSemanaAtual();
        const ativas = minhasBancas.filter((item) => bancaAtiva(item.banca));
        const daSemana = ativas.filter((item) => {
          const ts = new Date(item.banca.dataHoraInicio).getTime();
          return ts >= inicio && ts <= fim;
        });

        setTotalBancasAtivas(ativas.length);
        setBancasSemana(daSemana.length > 0 ? daSemana : ativas.slice(0, 4));

        // Aprovações pendentes: PDFs de orientandos + convites de banca pendentes
        const meusTccsIds = new Set(
          todosTccs
            .filter((t) => t.orientadorId === professor.id || t.coorientadorId === professor.id)
            .map((t) => t.id)
        );
        const pdfsPendentes = todosArquivos.filter(
          (arq) => meusTccsIds.has(arq.tccId) && arq.status === 'PENDENTE'
        );
        const convitesPendentes = minhasBancas.filter(
          (item) => bancaAtiva(item.banca) && item.membro.statusConvite === 'PENDENTE'
        );

        setTotalAprovacoes(pdfsPendentes.length + convitesPendentes.length);

        // Pontos de urgência
        const listaUrgencias: PontoUrgencia[] = [];
        const agoraMs = Date.now();
        const limite48h = agoraMs + 48 * 60 * 60 * 1000;

        pdfsPendentes.forEach((pdf) => {
          const tcc = mapaTccs.get(pdf.tccId);
          const aluno = tcc ? mapaAlunos.get(tcc.alunoId) : undefined;
          const nomeAluno = aluno ? mapaUsuarios.get(aluno.usuarioId)?.nome : undefined;
          listaUrgencias.push({
            id: `pdf-${pdf.id}`,
            nivel: 'urgente',
            icone: 'file-earmark-pdf',
            titulo: `PDF aguardando aprovação (v${pdf.versao})`,
            descricao: `${nomeAluno ?? 'Orientando'} enviou ${pdf.nomeOriginal} (${pdf.tipo}).`,
            rota: '/aprovacao-pdf',
            rotuloAcao: 'Revisar PDF',
          });
        });

        convitesPendentes.forEach((item) => {
          listaUrgencias.push({
            id: `convite-${item.membro.id}`,
            nivel: 'atencao',
            icone: 'envelope-exclamation',
            titulo: `Convite pendente · ${item.membro.papel}`,
            descricao: `Banca de ${item.alunoNome} em ${formatarDataHora(item.banca.dataHoraInicio)}.`,
            rota: '/agenda-bancas',
            rotuloAcao: 'Ver agenda',
          });
        });

        minhasBancas.forEach((item) => {
          if (item.temConflito) {
            listaUrgencias.push({
              id: `conflito-${item.banca.id}`,
              nivel: 'urgente',
              icone: 'exclamation-triangle',
              titulo: 'Conflito de sala detectado',
              descricao: `${item.alunoNome} (${item.local}) em ${formatarDataHora(item.banca.dataHoraInicio)}.`,
              rota: '/agenda-bancas',
              rotuloAcao: 'Verificar',
            });
          }

          const inicioBanca = new Date(item.banca.dataHoraInicio).getTime();
          if (item.banca.status === 'CONFIRMADA' && inicioBanca >= agoraMs && inicioBanca <= limite48h) {
            listaUrgencias.push({
              id: `proxima-${item.banca.id}`,
              nivel: 'urgente',
              icone: 'clock',
              titulo: 'Defesa nas próximas 48h',
              descricao: `${item.alunoNome} · ${formatarDataHora(item.banca.dataHoraInicio)} (${item.local}).`,
              rota: '/avaliacao-banca',
              rotuloAcao: 'Abrir avaliação',
            });
          }

          if (
            (item.banca.status === 'CONFIRMADA' || item.banca.status === 'REALIZADA') &&
            inicioBanca < agoraMs &&
            item.membro.papel !== 'SUPLENTE' &&
            !avaliadosPorMembro.has(item.membro.id)
          ) {
            listaUrgencias.push({
              id: `aval-${item.banca.id}`,
              nivel: 'urgente',
              icone: 'clipboard-check',
              titulo: 'Avaliação pendente de registro',
              descricao: `Registre sua nota e parecer para ${item.alunoNome}.`,
              rota: '/avaliacao-banca',
              rotuloAcao: 'Avaliar agora',
            });
          }
        });

        setUrgencias(listaUrgencias);
      } catch {
        setErro('Não foi possível carregar o painel do professor. Verifique se a API está rodando.');
      } finally {
        setCarregando(false);
      }
    };

    carregar();
  }, [user]);

  const primeiroNome = user?.nome
    ? user.nome.replace(/^Prof[a]?\.\s*(Dr[a]?\.|Ma\.|Me\.)?\s*/, '').split(' ')[0]
    : 'Professor';

  const bancasNaSemanaCount = bancasSemana.filter((item) => {
    const { inicio, fim } = intervaloDaSemanaAtual();
    const ts = new Date(item.banca.dataHoraInicio).getTime();
    return ts >= inicio && ts <= fim;
  }).length;

  return (
    <div>
      <PageHeader
        eyebrow="Área do professor"
        title={`Olá, ${primeiroNome}`}
        subtitle="Acompanhe suas bancas da semana, aprovações pendentes e pontos de urgência."
      />

      {erro && <Alert variant="danger">{erro}</Alert>}

      {carregando ? (
        <div className="d-flex justify-content-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Carregando...</span>
          </div>
        </div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-12 col-md-4">
              <div className="metric-card metric-card-destaque h-100">
                <span className="eyebrow">Bancas nesta semana</span>
                <div className="metric-number">{String(bancasNaSemanaCount).padStart(2, '0')}</div>
                <div className="small text-secondary mt-2">
                  {totalBancasAtivas} banca(s) ativa(s) no período
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="metric-card h-100">
                <span className="eyebrow">Precisam de aprovação</span>
                <div className="metric-number">{String(totalAprovacoes).padStart(2, '0')}</div>
                <div className="small text-secondary mt-2">
                  PDFs de orientandos e convites pendentes
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className={`metric-card h-100 ${urgencias.length > 0 ? 'metric-card-alerta' : ''}`}>
                <span className="eyebrow">Pontos de urgência</span>
                <div className="metric-number">{String(urgencias.length).padStart(2, '0')}</div>
                <div className="small text-secondary mt-2">
                  {urgencias.length > 0
                    ? 'Itens que exigem atenção imediata'
                    : 'Tudo em dia por aqui'}
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-6">
              <Card title="Pontos de urgência">
                {urgencias.length === 0 ? (
                  <p className="text-secondary small mb-0">
                    Nenhuma pendência urgente no momento.
                  </p>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {urgencias.map((u) => (
                      <div
                        key={u.id}
                        className="d-flex justify-content-between align-items-start gap-3 pb-3 border-bottom"
                      >
                        <div className="d-flex gap-2">
                          <Icon
                            name={u.icone}
                            className={`mt-1 ${u.nivel === 'urgente' ? 'text-danger' : 'text-warning'}`}
                          />
                          <div>
                            <div className="d-flex align-items-center gap-2 mb-1">
                              <span className="fw-semibold small">{u.titulo}</span>
                              <Badge variant={u.nivel === 'urgente' ? 'rejeitado' : 'solicitada'}>
                                {u.nivel === 'urgente' ? 'Urgente' : 'Atenção'}
                              </Badge>
                            </div>
                            <div className="small text-secondary">{u.descricao}</div>
                          </div>
                        </div>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => navigate(u.rota)}
                        >
                          {u.rotuloAcao}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            <div className="col-12 col-lg-6">
              <Card title={bancasNaSemanaCount > 0 ? 'Suas bancas desta semana' : 'Próximas bancas'}>
                {bancasSemana.length === 0 ? (
                  <p className="text-secondary small mb-0">
                    Você ainda não possui bancas agendadas.
                  </p>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {bancasSemana.map((item) => (
                      <div
                        key={item.banca.id}
                        className="d-flex justify-content-between align-items-start gap-2 pb-3 border-bottom"
                      >
                        <div>
                          <div className="small fw-semibold">
                            {formatarDataHora(item.banca.dataHoraInicio)} · {item.alunoNome}
                          </div>
                          <div className="small text-secondary text-truncate" style={{ maxWidth: '340px' }}>
                            {item.tituloTcc}
                          </div>
                          <div className="small text-muted mt-1">
                            Papel: <strong>{item.membro.papel}</strong> · {item.local}
                          </div>
                        </div>
                        <div className="text-end">
                          <Badge variant={varianteStatusBanca[item.banca.status]}>
                            {item.banca.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                    <div className="d-flex justify-content-end">
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => navigate('/agenda-bancas')}
                      >
                        Ver agenda completa
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
