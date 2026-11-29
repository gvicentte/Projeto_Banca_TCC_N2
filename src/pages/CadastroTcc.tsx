import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import PageHeader from '../components/PageHeader';
import Select, { type SelectOption } from '../components/Select';
import TextArea from '../components/TextArea';
import { useAuth } from '../context/AuthContext';
import type { Aluno } from '../models/Aluno';
import type { NovoTcc, Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { periodoService } from '../services/periodoService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import { varianteStatusTcc } from '../utils/formatadores';

interface FormTcc {
  titulo: string;
  resumo: string;
  palavrasChave: string;
  orientadorId: string;
  coorientadorId: string;
  periodoId: string;
}

type ErrosForm = Partial<Record<keyof FormTcc, string>>;

const passos = [
  'Cadastre o título, o resumo e o orientador.',
  'Envie o PDF da pré-banca na tela de envio.',
  'O orientador aprova ou rejeita a versão enviada.',
  'Com a versão aprovada, o TCC fica apto e você pode solicitar a banca.',
];

const formVazio: FormTcc = {
  titulo: '',
  resumo: '',
  palavrasChave: '',
  orientadorId: '',
  coorientadorId: '',
  periodoId: '',
};

function validar(form: FormTcc): ErrosForm {
  const erros: ErrosForm = {};
  if (form.titulo.trim().length < 10) erros.titulo = 'Informe um título com pelo menos 10 caracteres.';
  if (form.resumo.trim().length < 30) erros.resumo = 'O resumo deve ter pelo menos 30 caracteres.';
  if (!form.palavrasChave.trim()) erros.palavrasChave = 'Informe ao menos uma palavra-chave.';
  if (!form.orientadorId) erros.orientadorId = 'Selecione o orientador.';
  if (form.coorientadorId && form.coorientadorId === form.orientadorId) {
    erros.coorientadorId = 'O coorientador deve ser diferente do orientador.';
  }
  if (!form.periodoId) erros.periodoId = 'Selecione o período letivo.';
  return erros;
}

export default function CadastroTcc() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [aluno, setAluno] = useState<Aluno | null>(null);
  const [tcc, setTcc] = useState<Tcc | null>(null);
  const [form, setForm] = useState<FormTcc>(formVazio);
  const [erros, setErros] = useState<ErrosForm>({});
  const [professores, setProfessores] = useState<SelectOption[]>([]);
  const [periodos, setPeriodos] = useState<SelectOption[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  useEffect(() => {
    if (!user) return;

    const carregar = async () => {
      setCarregando(true);
      try {
        const [listaProfessores, usuarios, listaPeriodos, alunoLogado] = await Promise.all([
          professorService.listar(),
          usuarioService.listar(),
          periodoService.listar(),
          alunoService.buscarPorUsuarioId(user.id),
        ]);

        setProfessores(
          listaProfessores.map((p) => {
            const nome = usuarios.find((u) => u.id === p.usuarioId)?.nome ?? `Professor ${p.id}`;
            return { value: p.id, label: p.externo ? `${nome} (externo)` : nome };
          })
        );
        setPeriodos(listaPeriodos.map((p) => ({ value: p.id, label: p.descricao })));
        setAluno(alunoLogado);

        if (alunoLogado) {
          const tccs = await tccService.buscarPorAlunoId(alunoLogado.id);
          if (tccs.length > 0) {
            const atual = tccs[0];
            setTcc(atual);
            setForm({
              titulo: atual.titulo,
              resumo: atual.resumo,
              palavrasChave: atual.palavrasChave,
              orientadorId: String(atual.orientadorId),
              coorientadorId: atual.coorientadorId ? String(atual.coorientadorId) : '',
              periodoId: String(atual.periodoId),
            });
          } else if (listaPeriodos.length > 0) {
            setForm({ ...formVazio, periodoId: String(listaPeriodos[listaPeriodos.length - 1].id) });
          }
        }
      } catch {
        setMensagem({ tipo: 'danger', texto: 'Não foi possível carregar os dados. Verifique se a API está rodando.' });
      } finally {
        setCarregando(false);
      }
    };

    carregar();
  }, [user]);

  const alterar = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((atual) => ({ ...atual, [name]: value }));
    setErros((atual) => ({ ...atual, [name]: undefined }));
  };

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    setMensagem(null);
    if (!aluno) return;

    const novosErros = validar(form);
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    const dados: NovoTcc = {
      alunoId: aluno.id,
      titulo: form.titulo.trim(),
      resumo: form.resumo.trim(),
      palavrasChave: form.palavrasChave.trim(),
      orientadorId: Number(form.orientadorId),
      coorientadorId: form.coorientadorId ? Number(form.coorientadorId) : null,
      periodoId: Number(form.periodoId),
    };

    setSalvando(true);
    try {
      if (tcc) {
        const atualizado = await tccService.atualizar(tcc.id, dados);
        setTcc(atualizado);
        setMensagem({ tipo: 'success', texto: 'Dados do TCC atualizados com sucesso.' });
      } else {
        const criado = await tccService.criar(dados);
        setTcc(criado);
        setMensagem({ tipo: 'success', texto: 'TCC cadastrado! Agora envie o PDF da pré-banca para o orientador.' });
      }
    } catch {
      setMensagem({ tipo: 'danger', texto: 'Não foi possível salvar o TCC. Tente novamente.' });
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

  if (!aluno) {
    return <Alert variant="warning">Esta tela é exclusiva para alunos matriculados.</Alert>;
  }

  const orientacaoBloqueada = tcc !== null && tcc.status !== 'EM_ANDAMENTO';

  return (
    <div>
      <PageHeader
        eyebrow="Área do aluno · 01"
        title={tcc ? 'Meu TCC' : 'Cadastrar TCC'}
        subtitle={
          tcc
            ? 'Consulte e atualize as informações do seu trabalho.'
            : 'Preencha os dados do trabalho e escolha seu orientador.'
        }
        actions={tcc && <Badge variant={varianteStatusTcc[tcc.status]}>{tcc.status}</Badge>}
      />

      {mensagem && (
        <Alert variant={mensagem.tipo} onClose={() => setMensagem(null)}>
          {mensagem.texto}
        </Alert>
      )}

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <Card>
            <form onSubmit={salvar} noValidate>
              <Input
                label="Título"
                name="titulo"
                value={form.titulo}
                onChange={alterar}
                placeholder="Ex.: Classificação de imagens com redes neurais"
                error={erros.titulo}
              />
              <TextArea
                label="Resumo"
                name="resumo"
                rows={5}
                value={form.resumo}
                onChange={alterar}
                placeholder="Descreva o objetivo, a metodologia e os resultados esperados."
                error={erros.resumo}
              />
              <Input
                label="Palavras-chave"
                name="palavrasChave"
                value={form.palavrasChave}
                onChange={alterar}
                placeholder="Separe por vírgulas"
                error={erros.palavrasChave}
              />
              <div className="row">
                <div className="col-12 col-md-6">
                  <Select
                    label="Orientador"
                    name="orientadorId"
                    value={form.orientadorId}
                    onChange={alterar}
                    options={professores}
                    error={erros.orientadorId}
                    disabled={orientacaoBloqueada}
                  />
                </div>
                <div className="col-12 col-md-6">
                  <Select
                    label="Coorientador (opcional)"
                    name="coorientadorId"
                    value={form.coorientadorId}
                    onChange={alterar}
                    options={professores}
                    error={erros.coorientadorId}
                    disabled={orientacaoBloqueada}
                  />
                </div>
              </div>
              <Select
                label="Período letivo"
                name="periodoId"
                value={form.periodoId}
                onChange={alterar}
                options={periodos}
                error={erros.periodoId}
                disabled={orientacaoBloqueada}
              />

              <div className="d-flex gap-2 justify-content-end">
                {tcc && (
                  <Button variant="outline-primary" onClick={() => navigate('/envio-pdf')}>
                    Ir para envio do PDF
                  </Button>
                )}
                <Button type="submit" variant="primary" disabled={salvando}>
                  {salvando ? 'Salvando...' : tcc ? 'Salvar alterações' : 'Cadastrar TCC'}
                </Button>
              </div>
            </form>
          </Card>
        </div>

        <div className="col-12 col-lg-4">
          <Card title="Como funciona">
            <ol className="list-unstyled mb-0 d-flex flex-column gap-3">
              {passos.map((passo, i) => (
                <li key={passo} className="d-flex gap-3">
                  <span className="numeral text-primary fs-4 lh-1">{String(i + 1).padStart(2, '0')}</span>
                  <span className="small text-secondary">{passo}</span>
                </li>
              ))}
            </ol>
            {orientacaoBloqueada && (
              <div className="callout small mt-4">
                O orientador e o período não podem mais ser alterados após a aprovação do PDF.
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
