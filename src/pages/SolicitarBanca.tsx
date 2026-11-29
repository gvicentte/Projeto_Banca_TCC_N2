import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Icon from '../components/Icon';
import PageHeader from '../components/PageHeader';
import Input from '../components/Input';
import Select, { type SelectOption } from '../components/Select';
import { useAuth } from '../context/AuthContext';
import type { ArquivoTcc } from '../models/ArquivoTcc';
import {
  bancaAtiva,
  encontrarConflitoDeSala,
  type Banca,
  type ModalidadeBanca,
} from '../models/Banca';
import {
  horariosLivresEmComum,
  type DisponibilidadeProfessor,
} from '../models/DisponibilidadeProfessor';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';
import type { Sala } from '../models/Sala';
import type { Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { bancaService } from '../services/bancaService';
import { disponibilidadeService } from '../services/disponibilidadeService';
import { membroBancaService } from '../services/membroBancaService';
import { notificacaoService } from '../services/notificacaoService';
import { periodoService } from '../services/periodoService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import { formatarData, formatarDataHora, formatarTamanho } from '../utils/formatadores';

interface ProfessorOpcao {
  id: number;
  usuarioId: number;
  nome: string;
}

interface FormBanca {
  avaliador1: string;
  avaliador2: string;
  suplente: string;
  data: string;
  hora: string;
  duracao: string;
  salaId: string;
  linkRemoto: string;
}

type ErrosForm = Partial<Record<keyof FormBanca, string>>;

const opcoesDuracao: SelectOption[] = [
  { value: '60', label: '60 minutos' },
  { value: '90', label: '90 minutos' },
  { value: '120', label: '120 minutos' },
];

const modalidades: { valor: ModalidadeBanca; rotulo: string }[] = [
  { valor: 'PRESENCIAL', rotulo: 'Presencial' },
  { valor: 'REMOTA', rotulo: 'Remota' },
  { valor: 'HIBRIDA', rotulo: 'Híbrida' },
];

function rotuloDia(dia: string): string {
  return new Date(`${dia}T00:00:00`).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  });
}

export default function SolicitarBanca() {
  const { user } = useAuth();

  const [carregando, setCarregando] = useState(true);
  const [bloqueio, setBloqueio] = useState<string | null>(null);
  const [tcc, setTcc] = useState<Tcc | null>(null);
  const [arquivo, setArquivo] = useState<ArquivoTcc | null>(null);
  const [periodo, setPeriodo] = useState<PeriodoLetivo | null>(null);
  const [orientador, setOrientador] = useState<ProfessorOpcao | null>(null);
  const [professores, setProfessores] = useState<ProfessorOpcao[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const [bancas, setBancas] = useState<Banca[]>([]);
  const [disponibilidades, setDisponibilidades] = useState<DisponibilidadeProfessor[]>([]);

  const [modalidade, setModalidade] = useState<ModalidadeBanca>('PRESENCIAL');
  const [form, setForm] = useState<FormBanca>({
    avaliador1: '',
    avaliador2: '',
    suplente: '',
    data: '',
    hora: '',
    duracao: '90',
    salaId: '',
    linkRemoto: '',
  });
  const [erros, setErros] = useState<ErrosForm>({});
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  useEffect(() => {
    if (!user) return;

    const carregar = async () => {
      setCarregando(true);
      try {
        const aluno = await alunoService.buscarPorUsuarioId(user.id);
        if (!aluno) {
          setBloqueio('A solicitação de banca é feita pelo aluno.');
          return;
        }
        const tccs = await tccService.buscarPorAlunoId(aluno.id);
        if (tccs.length === 0) {
          setBloqueio('Você ainda não cadastrou seu TCC.');
          return;
        }
        const atual = tccs[0];
        setTcc(atual);

        const [listaProfessores, usuarios, listaSalas, listaBancas, listaDisp, arquivos, periodoTcc] =
          await Promise.all([
            professorService.listar(),
            usuarioService.listar(),
            salaService.listar(),
            bancaService.listar(),
            disponibilidadeService.listar(),
            arquivoService.listarPorTccId(atual.id),
            periodoService.buscarPorId(atual.periodoId),
          ]);

        const opcoes = listaProfessores.map((p) => {
          const nome = usuarios.find((u) => u.id === p.usuarioId)?.nome ?? `Professor ${p.id}`;
          return { id: p.id, usuarioId: p.usuarioId, nome: p.externo ? `${nome} (externo – ${p.instituicaoOrigem})` : nome };
        });
        setProfessores(opcoes);
        setOrientador(opcoes.find((p) => p.id === atual.orientadorId) ?? null);
        setSalas(listaSalas);
        setBancas(listaBancas);
        setDisponibilidades(listaDisp);
        setPeriodo(periodoTcc);

        const aprovado = arquivos.find((a) => a.tipo === 'PRE_BANCA' && a.status === 'APROVADO_ORIENTADOR');
        setArquivo(aprovado ?? null);

        const bancaEmAndamento = listaBancas.find((b) => b.tccId === atual.id && bancaAtiva(b));
        if (bancaEmAndamento) {
          setBloqueio(
            `Seu TCC já tem uma banca ${bancaEmAndamento.status} para ${formatarDataHora(
              bancaEmAndamento.dataHoraInicio
            )}. Acompanhe o andamento pelo painel.`
          );
        } else if (atual.status !== 'APTO_BANCA') {
          setBloqueio(
            `A solicitação só é permitida para TCC com status APTO_BANCA. Status atual: ${atual.status}.`
          );
        } else if (!aprovado) {
          setBloqueio('Nenhuma versão PRE_BANCA aprovada pelo orientador foi encontrada.');
        }
      } catch {
        setMensagem({ tipo: 'danger', texto: 'Não foi possível carregar os dados. Verifique se a API está rodando.' });
      } finally {
        setCarregando(false);
      }
    };

    carregar();
  }, [user]);

  const titulares = useMemo(
    () =>
      [orientador?.id, Number(form.avaliador1) || undefined, Number(form.avaliador2) || undefined].filter(
        (id): id is number => id !== undefined
      ),
    [orientador, form.avaliador1, form.avaliador2]
  );

  const horariosLivres = useMemo(() => {
    if (!periodo || titulares.length < 3) return [];
    return horariosLivresEmComum(titulares, disponibilidades, Number(form.duracao), {
      inicio: periodo.inicioAgendamento,
      fim: periodo.fimAgendamento,
    });
  }, [titulares, disponibilidades, form.duracao, periodo]);

  const horariosPorDia = useMemo(() => {
    const grupos: Record<string, string[]> = {};
    horariosLivres.forEach((iso) => {
      const dia = iso.slice(0, 10);
      grupos[dia] = [...(grupos[dia] ?? []), iso];
    });
    return grupos;
  }, [horariosLivres]);

  const dataHoraInicio = form.data && form.hora ? `${form.data}T${form.hora}:00` : '';
  const usaSala = modalidade !== 'REMOTA';
  const usaLink = modalidade !== 'PRESENCIAL';

  const conflito =
    usaSala && form.salaId && dataHoraInicio
      ? encontrarConflitoDeSala(
          { salaId: Number(form.salaId), dataHoraInicio, duracaoMinutos: Number(form.duracao) },
          bancas
        )
      : undefined;

  const alterar = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((atual) => ({ ...atual, [name]: value }));
    setErros((atual) => ({ ...atual, [name]: undefined }));
  };

  const escolherHorario = (iso: string) => {
    setForm((atual) => ({ ...atual, data: iso.slice(0, 10), hora: iso.slice(11, 16) }));
    setErros((atual) => ({ ...atual, data: undefined, hora: undefined }));
  };

  const validar = (): ErrosForm => {
    const novos: ErrosForm = {};
    if (!form.avaliador1) novos.avaliador1 = 'Selecione o primeiro avaliador.';
    if (!form.avaliador2) novos.avaliador2 = 'Selecione o segundo avaliador.';
    if (form.avaliador1 && form.avaliador1 === form.avaliador2) {
      novos.avaliador2 = 'Os avaliadores devem ser professores diferentes.';
    }
    if (form.suplente && [form.avaliador1, form.avaliador2].includes(form.suplente)) {
      novos.suplente = 'O suplente não pode ser um dos avaliadores.';
    }
    if (!form.data) novos.data = 'Informe a data da defesa.';
    else if (periodo && (form.data < periodo.inicioAgendamento || form.data > periodo.fimAgendamento)) {
      novos.data = `A data deve estar dentro da janela de agendamento (${formatarData(
        periodo.inicioAgendamento
      )} a ${formatarData(periodo.fimAgendamento)}).`;
    }
    if (!form.hora) novos.hora = 'Informe o horário de início.';
    if (usaSala && !form.salaId) novos.salaId = 'Selecione a sala.';
    if (conflito) {
      novos.salaId = `Sala ocupada: já existe uma banca das ${formatarDataHora(conflito.dataHoraInicio)} nesse horário.`;
    }
    if (usaLink && !/^https?:\/\/.+/.test(form.linkRemoto.trim())) {
      novos.linkRemoto = 'Informe um link válido, começando com http:// ou https://.';
    }
    return novos;
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setMensagem(null);
    if (!tcc || !arquivo || !orientador) return;

    const novosErros = validar();
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    setEnviando(true);
    try {
      const agora = new Date().toISOString();
      const banca = await bancaService.criar({
        tccId: tcc.id,
        salaId: usaSala ? Number(form.salaId) : null,
        arquivoAvaliadoId: arquivo.id,
        dataHoraInicio,
        duracaoMinutos: Number(form.duracao),
        modalidade,
        linkRemoto: usaLink ? form.linkRemoto.trim() : '',
        status: 'SOLICITADA',
        prazoCorrecoes: null,
        criadoEm: agora,
      });

      const convidados = [
        { professorId: orientador.id, papel: 'PRESIDENTE' as const },
        { professorId: Number(form.avaliador1), papel: 'AVALIADOR' as const },
        { professorId: Number(form.avaliador2), papel: 'AVALIADOR' as const },
        ...(form.suplente ? [{ professorId: Number(form.suplente), papel: 'SUPLENTE' as const }] : []),
      ];

      for (const c of convidados) {
        const ehOrientador = c.professorId === orientador.id;
        await membroBancaService.criar({
          bancaId: banca.id,
          professorId: c.professorId,
          papel: c.papel,
          statusConvite: ehOrientador ? 'ACEITO' : 'PENDENTE',
          respondidoEm: ehOrientador ? agora : null,
        });
        const usuarioId = professores.find((p) => p.id === c.professorId)?.usuarioId;
        if (usuarioId && !ehOrientador) {
          await notificacaoService.criar({
            usuarioId,
            bancaId: banca.id,
            tipo: 'CONVITE',
            mensagem: `Convite para a banca "${tcc.titulo}" em ${formatarDataHora(dataHoraInicio)} como ${c.papel}.`,
            lida: false,
            enviadaEm: agora,
          });
        }
      }

      setBancas((atuais) => [...atuais, banca]);
      setBloqueio(
        `Banca solicitada para ${formatarDataHora(dataHoraInicio)}. Agora é só aguardar a confirmação da coordenação.`
      );
      setMensagem({ tipo: 'success', texto: 'Solicitação enviada! Os membros receberam o convite por notificação.' });
    } catch {
      setMensagem({ tipo: 'danger', texto: 'Não foi possível registrar a solicitação. Tente novamente.' });
    } finally {
      setEnviando(false);
    }
  };

  if (carregando) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
      </div>
    );
  }

  const opcoesAvaliadores: SelectOption[] = professores
    .filter((p) => p.id !== orientador?.id)
    .map((p) => ({ value: p.id, label: p.nome }));

  const salaEscolhida = salas.find((s) => s.id === Number(form.salaId));
  const fimPrevisto = dataHoraInicio
    ? new Date(new Date(dataHoraInicio).getTime() + Number(form.duracao) * 60000).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <div>
      <PageHeader
        eyebrow="Área do aluno · 03"
        title="Solicitar banca"
        subtitle={
          tcc && (
            <>
              {tcc.titulo}
              {arquivo && (
                <>
                  {' '}· PDF avaliado <strong>v{arquivo.versao}</strong> ({formatarTamanho(arquivo.tamanhoBytes)})
                </>
              )}
            </>
          )
        }
      />

      {mensagem && (
        <Alert variant={mensagem.tipo} onClose={() => setMensagem(null)}>
          {mensagem.texto}
        </Alert>
      )}

      {bloqueio ? (
        <Alert variant={mensagem?.tipo === 'success' ? 'info' : 'warning'}>
          {bloqueio}{' '}
          {!tcc ? <Link to="/meu-tcc">Cadastrar TCC</Link> : <Link to="/painel-aluno">Voltar ao painel</Link>}
        </Alert>
      ) : (
        <form onSubmit={enviar} noValidate>
          <div className="row g-4">
            <div className="col-12 col-lg-7">
              <div className="card shadow-sm border-0 rounded-3 p-4 mb-4">
                <span className="eyebrow mb-3 d-block">01 / Membros da banca</span>

                <div className="d-flex align-items-center gap-2 py-2 mb-3 border-bottom">
                  <span className="badge-status badge-solicitada">PRESIDENTE</span>
                  <span className="fw-medium">{orientador?.nome ?? '—'} (orientador)</span>
                </div>

                <div className="row">
                  <div className="col-12 col-md-6">
                    <Select
                      label="Avaliador 1"
                      name="avaliador1"
                      value={form.avaliador1}
                      onChange={alterar}
                      options={opcoesAvaliadores}
                      error={erros.avaliador1}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <Select
                      label="Avaliador 2"
                      name="avaliador2"
                      value={form.avaliador2}
                      onChange={alterar}
                      options={opcoesAvaliadores}
                      error={erros.avaliador2}
                    />
                  </div>
                </div>
                <Select
                  label="Suplente (opcional)"
                  name="suplente"
                  value={form.suplente}
                  onChange={alterar}
                  options={opcoesAvaliadores}
                  error={erros.suplente}
                />

                <hr className="my-3 text-light" />

                <span className="eyebrow mb-1 d-block">02 / Horários livres em comum</span>
                <p className="small text-secondary mb-3">
                  {periodo &&
                    `Janela de agendamento: ${formatarData(periodo.inicioAgendamento)} a ${formatarData(
                      periodo.fimAgendamento
                    )}. `}
                  Clique em um horário para preencher a data e a hora.
                </p>

                {titulares.length < 3 ? (
                  <p className="small text-muted">Escolha os dois avaliadores para ver os horários em comum.</p>
                ) : horariosLivres.length === 0 ? (
                  <p className="small text-muted">
                    Nenhum horário em comum cadastrado para esses professores. Informe a data e a hora manualmente.
                  </p>
                ) : (
                  <div className="row g-2 text-center mb-3">
                    {Object.entries(horariosPorDia).map(([dia, horarios]) => (
                      <div key={dia} className="col-6 col-md-3">
                        <div className="fw-semibold small text-secondary mb-2 text-capitalize">{rotuloDia(dia)}</div>
                        {horarios.map((iso) => {
                          const selecionado = iso === dataHoraInicio;
                          return (
                            <button
                              key={iso}
                              type="button"
                              className={`time-slot-btn ${selecionado ? 'time-slot-selected' : 'time-slot-available'}`}
                              onClick={() => escolherHorario(iso)}
                            >
                              {iso.slice(11, 16)}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}

                <div className="row">
                  <div className="col-12 col-md-6">
                    <Input
                      label="Data"
                      type="date"
                      name="data"
                      value={form.data}
                      min={periodo?.inicioAgendamento}
                      max={periodo?.fimAgendamento}
                      onChange={alterar}
                      error={erros.data}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <Input
                      label="Horário de início"
                      type="time"
                      name="hora"
                      value={form.hora}
                      onChange={alterar}
                      error={erros.hora}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-5">
              <div className="card shadow-sm border-0 rounded-3 p-4">
                <span className="eyebrow mb-3 d-block">03 / Local e modalidade</span>

                <div className="btn-group w-100 mb-3" role="group">
                  {modalidades.map((m) => (
                    <Button
                      key={m.valor}
                      variant={modalidade === m.valor ? 'primary' : 'outline-primary'}
                      onClick={() => {
                        setModalidade(m.valor);
                        setErros((atual) => ({ ...atual, salaId: undefined, linkRemoto: undefined }));
                      }}
                    >
                      {m.rotulo}
                    </Button>
                  ))}
                </div>

                {usaSala && (
                  <>
                    <Select
                      label="Sala"
                      name="salaId"
                      value={form.salaId}
                      onChange={alterar}
                      options={salas.map((s) => ({
                        value: s.id,
                        label: `${s.bloco} – ${s.nome} (${s.capacidade} lugares${s.possuiProjetor ? ', projetor' : ''})`,
                      }))}
                      error={erros.salaId}
                    />
                    {!erros.salaId && form.salaId && dataHoraInicio && (
                      <div className={`status-linha mb-3 ${conflito ? 'status-erro' : 'status-ok'}`}>
                        <Icon name={conflito ? 'x-circle' : 'check-circle'} />
                        {conflito
                          ? `Sala ocupada nesse horário (banca das ${formatarDataHora(conflito.dataHoraInicio)})`
                          : `Sala livre em ${formatarDataHora(dataHoraInicio)}`}
                      </div>
                    )}
                  </>
                )}

                {usaLink && (
                  <Input
                    label="Link da reunião remota"
                    type="url"
                    name="linkRemoto"
                    value={form.linkRemoto}
                    onChange={alterar}
                    placeholder="https://meet.google.com/..."
                    error={erros.linkRemoto}
                  />
                )}

                <Select
                  label="Duração"
                  name="duracao"
                  value={form.duracao}
                  onChange={alterar}
                  options={opcoesDuracao}
                />

                <div className="resumo-box mb-4">
                  <span className="eyebrow d-block mb-2">Resumo</span>
                  <div className="small text-secondary mb-1">
                    {dataHoraInicio ? `${formatarDataHora(dataHoraInicio)} – ${fimPrevisto}` : 'Data e hora a definir'}
                  </div>
                  <div className="small text-secondary mb-1">
                    {usaSala
                      ? salaEscolhida
                        ? `${salaEscolhida.bloco} – ${salaEscolhida.nome}`
                        : 'Sala a definir'
                      : 'Sem sala'}{' '}
                    · {modalidade}
                  </div>
                  <div className="small text-secondary">
                    3 membros titulares · {form.suplente ? '1 suplente' : 'sem suplente'}
                  </div>
                </div>

                <Button type="submit" variant="primary" className="w-100 py-2 fw-semibold" disabled={enviando}>
                  {enviando ? 'Enviando...' : 'Enviar solicitação'}
                </Button>
                <div className="text-center text-muted small mt-2">
                  Os membros receberão um convite por notificação.
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
