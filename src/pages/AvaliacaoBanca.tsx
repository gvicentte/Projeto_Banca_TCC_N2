import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import TextArea from '../components/TextArea';
import { useAuth } from '../context/AuthContext';
import type { ArquivoTcc } from '../models/ArquivoTcc';
import {
  calcularResultado,
  definirResultado,
  membrosTitulares,
  type Avaliacao,
} from '../models/Avaliacao';
import type { Banca } from '../models/Banca';
import type { MembroBanca } from '../models/MembroBanca';
import type { Professor } from '../models/Professor';
import type { Sala } from '../models/Sala';
import type { Tcc } from '../models/Tcc';
import type { Usuario } from '../models/Usuario';
import type { Aluno } from '../models/Aluno';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { avaliacaoService } from '../services/avaliacaoService';
import { bancaService } from '../services/bancaService';
import { membroBancaService } from '../services/membroBancaService';
import { notificacaoService } from '../services/notificacaoService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import { formatarDataHora, formatarTamanho, varianteResultado, varianteStatusBanca } from '../utils/formatadores';

interface Criterio {
  chave: 'texto' | 'metodologia' | 'apresentacao' | 'arguicao';
  rotulo: string;
  maximo: number;
}

const criterios: Criterio[] = [
  { chave: 'texto', rotulo: 'Texto e fundamentação', maximo: 3 },
  { chave: 'metodologia', rotulo: 'Metodologia e resultados', maximo: 4 },
  { chave: 'apresentacao', rotulo: 'Apresentação oral', maximo: 2 },
  { chave: 'arguicao', rotulo: 'Arguição', maximo: 1 },
];

type Notas = Record<Criterio['chave'], string>;
type ErrosForm = Partial<Record<Criterio['chave'] | 'parecer', string>>;

const notasVazias: Notas = { texto: '', metodologia: '', apresentacao: '', arguicao: '' };
const DIAS_PARA_CORRECOES = 15;

interface Dados {
  bancas: Banca[];
  membros: MembroBanca[];
  avaliacoes: Avaliacao[];
  tccs: Tcc[];
  alunos: Aluno[];
  usuarios: Usuario[];
  professores: Professor[];
  salas: Sala[];
  arquivos: ArquivoTcc[];
}

export default function AvaliacaoBanca() {
  const { user } = useAuth();

  const [professor, setProfessor] = useState<Professor | null>(null);
  const [dados, setDados] = useState<Dados | null>(null);
  const [bancaId, setBancaId] = useState('');
  const [notas, setNotas] = useState<Notas>(notasVazias);
  const [parecer, setParecer] = useState('');
  const [exigirCorrecoes, setExigirCorrecoes] = useState(false);
  const [erros, setErros] = useState<ErrosForm>({});
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: 'success' | 'danger' | 'info'; texto: string } | null>(null);

  const carregar = useCallback(async () => {
    if (!user) return;
    setCarregando(true);
    try {
      const professorLogado = await professorService.buscarPorUsuarioId(user.id);
      setProfessor(professorLogado);
      if (!professorLogado) return;

      const [bancas, membros, avaliacoes, tccs, alunos, usuarios, professores, salas, arquivos] = await Promise.all([
        bancaService.listar({ _sort: 'dataHoraInicio', _order: 'asc' }),
        membroBancaService.listar(),
        avaliacaoService.listar(),
        tccService.listar(),
        alunoService.listar(),
        usuarioService.listar(),
        professorService.listar(),
        salaService.listar(),
        arquivoService.listar(),
      ]);
      setDados({ bancas, membros, avaliacoes, tccs, alunos, usuarios, professores, salas, arquivos });
    } catch {
      setMensagem({ tipo: 'danger', texto: 'Não foi possível carregar as bancas. Verifique se a API está rodando.' });
    } finally {
      setCarregando(false);
    }
  }, [user]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const minhasBancas = useMemo(() => {
    if (!dados || !professor) return [];
    const meusMembros = membrosTitulares(dados.membros).filter((m) => m.professorId === professor.id);
    return dados.bancas.filter(
      (b) =>
        (b.status === 'CONFIRMADA' || b.status === 'REALIZADA') && meusMembros.some((m) => m.bancaId === b.id)
    );
  }, [dados, professor]);

  const nomeDoAluno = useCallback(
    (tccId: number) => {
      if (!dados) return '—';
      const tcc = dados.tccs.find((t) => t.id === tccId);
      const aluno = dados.alunos.find((a) => a.id === tcc?.alunoId);
      return dados.usuarios.find((u) => u.id === aluno?.usuarioId)?.nome ?? '—';
    },
    [dados]
  );

  useEffect(() => {
    if (bancaId || minhasBancas.length === 0) return;
    const primeira = minhasBancas.find((b) => b.status === 'CONFIRMADA') ?? minhasBancas[0];
    setBancaId(String(primeira.id));
  }, [minhasBancas, bancaId]);

  const contexto = useMemo(() => {
    if (!dados || !professor) return null;
    const banca = dados.bancas.find((b) => b.id === Number(bancaId));
    if (!banca) return null;
    const tcc = dados.tccs.find((t) => t.id === banca.tccId) ?? null;
    const aluno = dados.alunos.find((a) => a.id === tcc?.alunoId);
    const usuarioAluno = dados.usuarios.find((u) => u.id === aluno?.usuarioId) ?? null;
    const membros = dados.membros
      .filter((m) => m.bancaId === banca.id)
      .map((m) => {
        const prof = dados.professores.find((p) => p.id === m.professorId);
        const usuario = dados.usuarios.find((u) => u.id === prof?.usuarioId);
        return {
          ...m,
          nome: usuario?.nome ?? '—',
          externo: prof?.externo ?? false,
          avaliacao: dados.avaliacoes.find((a) => a.membroBancaId === m.id) ?? null,
        };
      });
    const meuMembro = membros.find((m) => m.professorId === professor.id && m.papel !== 'SUPLENTE') ?? null;
    return {
      banca,
      tcc,
      usuarioAluno,
      membros,
      meuMembro,
      sala: dados.salas.find((s) => s.id === banca.salaId) ?? null,
      arquivo: dados.arquivos.find((a) => a.id === banca.arquivoAvaliadoId) ?? null,
    };
  }, [dados, professor, bancaId]);

  const notaAtribuida = useMemo(() => {
    const soma = criterios.reduce((acc, c) => acc + (parseFloat(notas[c.chave].replace(',', '.')) || 0), 0);
    return Number(soma.toFixed(1));
  }, [notas]);

  const trocarBanca = (id: string) => {
    setBancaId(id);
    setNotas(notasVazias);
    setParecer('');
    setExigirCorrecoes(false);
    setErros({});
    setMensagem(null);
  };

  const validar = (): ErrosForm => {
    const novos: ErrosForm = {};
    criterios.forEach((c) => {
      const texto = notas[c.chave].replace(',', '.');
      const valor = parseFloat(texto);
      if (texto.trim() === '' || Number.isNaN(valor)) novos[c.chave] = 'Informe a nota.';
      else if (valor < 0 || valor > c.maximo) novos[c.chave] = `A nota deve estar entre 0 e ${c.maximo}.`;
    });
    if (parecer.trim().length < 20) novos.parecer = 'Escreva um parecer com pelo menos 20 caracteres.';
    return novos;
  };

  const registrar = async (e: FormEvent) => {
    e.preventDefault();
    setMensagem(null);
    if (!contexto?.meuMembro || !dados) return;

    const novosErros = validar();
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    setSalvando(true);
    try {
      const { banca, tcc, usuarioAluno, membros } = contexto;
      const nova = await avaliacaoService.criar({
        membroBancaId: contexto.meuMembro.id,
        nota: notaAtribuida,
        parecer: parecer.trim(),
        exigirCorrecoes,
        registradaEm: new Date().toISOString(),
      });

      const avaliacoesDaBanca = [...membros.map((m) => m.avaliacao).filter((a): a is Avaliacao => a !== null), nova];
      const calculado = calcularResultado(membros, avaliacoesDaBanca);

      if (calculado) {
        const prazo = new Date(banca.dataHoraInicio);
        prazo.setDate(prazo.getDate() + DIAS_PARA_CORRECOES);
        await bancaService.atualizar(banca.id, {
          status: 'REALIZADA',
          notaFinal: calculado.notaFinal,
          resultado: calculado.resultado,
          prazoCorrecoes:
            calculado.resultado === 'APROVADO_COM_RESSALVAS' ? prazo.toISOString().slice(0, 10) : null,
        });
        if (tcc) await tccService.atualizarStatus(tcc.id, calculado.resultado);
        if (usuarioAluno) {
          await notificacaoService.criar({
            usuarioId: usuarioAluno.id,
            bancaId: banca.id,
            tipo: 'RESULTADO',
            mensagem: `Resultado da banca: ${calculado.resultado} com nota final ${calculado.notaFinal
              .toFixed(2)
              .replace('.', ',')}.`,
            lida: false,
            enviadaEm: new Date().toISOString(),
          });
        }
        setMensagem({
          tipo: 'success',
          texto: `Avaliação registrada. Todos os titulares avaliaram: nota final ${calculado.notaFinal
            .toFixed(2)
            .replace('.', ',')} — ${calculado.resultado}.`,
        });
      } else {
        const faltam = membrosTitulares(membros).length - avaliacoesDaBanca.length;
        setMensagem({
          tipo: 'info',
          texto: `Avaliação registrada. Aguardando ${faltam} membro(s) titular(es) para calcular o resultado.`,
        });
      }
      setNotas(notasVazias);
      setParecer('');
      setExigirCorrecoes(false);
      await carregar();
    } catch {
      setMensagem({ tipo: 'danger', texto: 'Não foi possível registrar a avaliação. Tente novamente.' });
    } finally {
      setSalvando(false);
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

  if (!professor) {
    return <Alert variant="warning">Esta tela é exclusiva para professores membros de banca.</Alert>;
  }

  const minhaAvaliacao = contexto?.meuMembro?.avaliacao ?? null;
  const podeAvaliar = contexto?.banca.status === 'CONFIRMADA' && !minhaAvaliacao;
  const previa = definirResultado(notaAtribuida, exigirCorrecoes);

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold text-dark mb-1">Avaliação da banca</h1>
          {contexto && (
            <div className="d-flex flex-wrap align-items-center gap-2 text-secondary small">
              <span>
                {formatarDataHora(contexto.banca.dataHoraInicio)} ·{' '}
                {contexto.sala ? `${contexto.sala.bloco} – ${contexto.sala.nome}` : 'Remota'} · Papel:
              </span>
              <span className="badge bg-secondary">{contexto.meuMembro?.papel}</span>
              <Badge variant={varianteStatusBanca[contexto.banca.status]}>{contexto.banca.status}</Badge>
            </div>
          )}
        </div>
        {minhasBancas.length > 0 && (
          <div style={{ minWidth: '280px' }}>
            <Select
              label="Banca"
              name="bancaId"
              value={bancaId}
              onChange={(e) => trocarBanca(e.target.value)}
              options={minhasBancas.map((b) => ({
                value: b.id,
                label: `${formatarDataHora(b.dataHoraInicio)} · ${nomeDoAluno(b.tccId)} (${b.status})`,
              }))}
            />
          </div>
        )}
      </div>

      {mensagem && (
        <Alert variant={mensagem.tipo} onClose={() => setMensagem(null)}>
          {mensagem.texto}
        </Alert>
      )}

      {!contexto ? (
        <Alert variant="info">
          Você não tem bancas confirmadas para avaliar no momento. As bancas aparecem aqui depois que a coordenação as
          confirma.
        </Alert>
      ) : (
        <div className="row g-4">
          <div className="col-12 col-lg-5">
            <Card className="border-0">
              <div className="mb-3">
                <span className="text-secondary small fw-medium">Aluno</span>
                <h2 className="h5 fw-bold text-dark mb-0">{contexto.usuarioAluno?.nome ?? '—'}</h2>
              </div>
              <div className="mb-4">
                <span className="text-secondary small fw-medium">Título</span>
                <h3 className="h6 fw-semibold text-dark mb-0">{contexto.tcc?.titulo}</h3>
              </div>

              {contexto.arquivo && (
                <div className="border rounded-3 p-3 d-flex align-items-center gap-3 mb-4 bg-light">
                  <span style={{ fontSize: '2rem' }}>📕</span>
                  <div>
                    <div className="fw-semibold text-dark small text-break">{contexto.arquivo.nomeOriginal}</div>
                    <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                      {contexto.arquivo.tipo} · v{contexto.arquivo.versao} ·{' '}
                      {formatarTamanho(contexto.arquivo.tamanhoBytes)}
                    </div>
                  </div>
                </div>
              )}

              <span className="text-secondary small fw-medium d-block mb-2">Composição</span>
              <ul className="list-unstyled d-flex flex-column gap-2 small text-dark mb-0">
                {contexto.membros.map((m) => (
                  <li key={m.id} className="d-flex justify-content-between gap-2">
                    <span>
                      <strong>{m.nome}</strong> — {m.papel.toLowerCase()}
                      {m.externo ? ' externo' : ''}
                    </span>
                    {m.papel !== 'SUPLENTE' && (
                      <span className={m.avaliacao ? 'text-success' : 'text-muted'}>
                        {m.avaliacao ? `✓ ${m.avaliacao.nota.toFixed(1).replace('.', ',')}` : 'pendente'}
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              {contexto.banca.resultado && (
                <div className="mt-4 p-3 rounded-3 bg-light border">
                  <div className="small text-secondary mb-1">Resultado final</div>
                  <div className="d-flex justify-content-between align-items-center">
                    <Badge variant={varianteResultado[contexto.banca.resultado]}>{contexto.banca.resultado}</Badge>
                    <span className="h4 fw-bold mb-0">
                      {contexto.banca.notaFinal?.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                </div>
              )}
            </Card>
          </div>

          <div className="col-12 col-lg-7">
            <Card className="border-0">
              {minhaAvaliacao ? (
                <>
                  <h2 className="h6 fw-bold text-dark mb-3">Sua avaliação</h2>
                  <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center mb-3">
                    <span className="fw-bold text-dark">Nota atribuída</span>
                    <span className="h2 fw-bold text-primary mb-0">
                      {minhaAvaliacao.nota.toFixed(1).replace('.', ',')}
                    </span>
                  </div>
                  <p className="small mb-2">{minhaAvaliacao.parecer}</p>
                  <p className="small text-secondary mb-0">
                    Registrada em {formatarDataHora(minhaAvaliacao.registradaEm)} ·{' '}
                    {minhaAvaliacao.exigirCorrecoes ? 'exigiu correções' : 'sem exigência de correções'}
                  </p>
                </>
              ) : !podeAvaliar ? (
                <Alert variant="info">Esta banca não está aberta para avaliação.</Alert>
              ) : (
                <form onSubmit={registrar} noValidate>
                  <h2 className="h6 fw-bold text-dark mb-3">Critérios</h2>
                  <div className="row">
                    {criterios.map((c) => (
                      <div className="col-12 col-sm-6" key={c.chave}>
                        <Input
                          label={`${c.rotulo} (0–${c.maximo})`}
                          type="number"
                          step="0.1"
                          min={0}
                          max={c.maximo}
                          name={c.chave}
                          value={notas[c.chave]}
                          onChange={(e) => {
                            setNotas((atual) => ({ ...atual, [c.chave]: e.target.value }));
                            setErros((atual) => ({ ...atual, [c.chave]: undefined }));
                          }}
                          error={erros[c.chave]}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <div className="fw-bold text-dark">Nota atribuída</div>
                      <div className="small text-secondary">
                        Resultado se fosse a média: <Badge variant={varianteResultado[previa]}>{previa}</Badge>
                      </div>
                    </div>
                    <span className="h2 fw-bold text-primary mb-0">{notaAtribuida.toFixed(1).replace('.', ',')}</span>
                  </div>

                  <TextArea
                    label="Parecer"
                    name="parecer"
                    rows={4}
                    value={parecer}
                    onChange={(e) => {
                      setParecer(e.target.value);
                      setErros((atual) => ({ ...atual, parecer: undefined }));
                    }}
                    placeholder="Registre as considerações da avaliação..."
                    error={erros.parecer}
                  />

                  <div className="form-check mb-4">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="exigirCorrecoes"
                      checked={exigirCorrecoes}
                      onChange={(e) => setExigirCorrecoes(e.target.checked)}
                    />
                    <label className="form-check-label small text-dark fw-medium" htmlFor="exigirCorrecoes">
                      Exigir correções antes da versão final
                    </label>
                  </div>

                  <div className="d-flex justify-content-end">
                    <Button type="submit" variant="primary" disabled={salvando}>
                      {salvando ? 'Registrando...' : 'Registrar avaliação'}
                    </Button>
                  </div>
                </form>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
