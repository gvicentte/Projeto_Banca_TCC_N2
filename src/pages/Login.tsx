import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { rotaInicialPorPerfil, useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import Button from '../components/Button';
import CartaoEspelhado from '../components/CartaoEspelhado';
import HologramaCapelo from '../components/HologramaCapelo';
import Input from '../components/Input';
import Logo from '../components/Logo';
import PalavrasReveladas from '../components/PalavrasReveladas';
import type { Curso } from '../models/Curso';
import type { TitulacaoProfessor } from '../models/Professor';
import { alunoService } from '../services/alunoService';
import { cursoService } from '../services/cursoService';
import { professorService } from '../services/professorService';
import { usuarioService } from '../services/usuarioService';

const recursos = [
  { numero: '01', texto: 'Envio versionado do PDF com aprovação do orientador' },
  { numero: '02', texto: 'Agendamento com checagem de conflito de sala' },
  { numero: '03', texto: 'Avaliação da banca e cálculo do resultado' },
];

const linhasTitulo = ['O começo', 'de um final.'];
const INICIO_TITULO = 0.6;
const INTERVALO_PALAVRAS = 0.09;
const DURACAO_PALAVRA = 0.7;
const fimDoTitulo =
  INICIO_TITULO +
  (linhasTitulo.join(' ').split(' ').length - 1) * INTERVALO_PALAVRAS +
  DURACAO_PALAVRA * 0.6;

const atalhos = [
  { email: 'ana.flavia@univ.edu.br', rotulo: 'Coordenação' },
];

export default function Login() {
  const [modo, setModo] = useState<'login' | 'cadastro'>('login');
  const [email, setEmail] = useState('ana.flavia@univ.edu.br');
  const [senha, setSenha] = useState('123');
  const [lembrar, setLembrar] = useState(true);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [hologramaAtivo, setHologramaAtivo] = useState(false);
  const raizRef = useRef<HTMLDivElement>(null);

  // Campos de autocadastro
  const [nome, setNome] = useState('');
  const [perfilCadastro, setPerfilCadastro] = useState<'ALUNO' | 'PROFESSOR'>('ALUNO');
  const [matricula, setMatricula] = useState('');
  const [cursoId, setCursoId] = useState('');
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [siape, setSiape] = useState('');
  const [titulacao, setTitulacao] = useState<TitulacaoProfessor>('DOUTOR');
  const [areaAtuacao, setAreaAtuacao] = useState('');
  const [externo, setExterno] = useState(false);
  const [instituicao, setInstituicao] = useState('PUC GO');

  useEffect(() => {
    cursoService
      .listar()
      .then((lista) => {
        setCursos(lista);
        if (lista.length > 0) setCursoId(String(lista[0].id));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const raiz = raizRef.current;
    if (!raiz || !hologramaAtivo) return;
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;

    let quadro = 0;
    const mover = (e: PointerEvent) => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        raiz.style.setProperty('--hx', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        raiz.style.setProperty('--hy', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };

    window.addEventListener('pointermove', mover);
    return () => {
      window.removeEventListener('pointermove', mover);
      cancelAnimationFrame(quadro);
      raiz.style.removeProperty('--hx');
      raiz.style.removeProperty('--hy');
    };
  }, [hologramaAtivo]);

  const { login } = useAuth();
  const navigate = useNavigate();

  const entrar = async (e: FormEvent) => {
    e.preventDefault();
    setErro('');

    if (!email) {
      setErro('Informe seu e-mail institucional.');
      return;
    }

    setCarregando(true);
    try {
      const usuarioLogado = await login(email, senha);
      if (usuarioLogado) {
        navigate(rotaInicialPorPerfil(usuarioLogado.perfil), { replace: true });
      } else {
        setErro('Usuário não encontrado. Verifique o e-mail informado.');
      }
    } catch {
      setErro('Erro ao autenticar. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  const cadastrar = async (e: FormEvent) => {
    e.preventDefault();
    setErro('');
    if (!nome.trim() || !email.trim() || !senha.trim()) {
      setErro('Preencha nome, e-mail e senha.');
      return;
    }

    setCarregando(true);
    try {
      const existentes = await usuarioService.buscarPorEmail(email.trim());
      if (existentes.length > 0) {
        setErro('Já existe um usuário cadastrado com este e-mail.');
        setCarregando(false);
        return;
      }

      const usuarioCriado = await usuarioService.criar({
        nome: nome.trim(),
        email: email.trim(),
        senha,
        perfil: perfilCadastro,
        ativo: true,
        criadoEm: new Date().toISOString(),
      });

      if (perfilCadastro === 'ALUNO') {
        await alunoService.criar({
          usuarioId: usuarioCriado.id,
          cursoId: Number(cursoId) || 1,
          matricula: matricula.trim(),
        });
      } else {
        await professorService.criar({
          usuarioId: usuarioCriado.id,
          siape: siape.trim(),
          titulacao,
          areaAtuacao: areaAtuacao.trim(),
          externo,
          instituicaoOrigem: externo ? instituicao.trim() : 'PUC GO',
        });
      }

      const logado = await login(usuarioCriado.email, senha);
      navigate(rotaInicialPorPerfil(logado?.perfil ?? perfilCadastro), { replace: true });
    } catch {
      setErro('Não foi possível concluir o cadastro. Verifique se a API está rodando.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div ref={raizRef} className={`login ${hologramaAtivo ? 'login-holograma-ativo' : ''}`}>
      <section className="login-capa" aria-label="Apresentação">
        <HologramaCapelo ativo={hologramaAtivo} />
        <div className="login-capa-topo">
          <Logo tamanho={28} />
        </div>

        <div>
          <span className="eyebrow">Sistema de bancas de TCC</span>
          <h1 className="login-titulo">
            <PalavrasReveladas linhas={linhasTitulo} atrasoInicial={INICIO_TITULO} intervalo={INTERVALO_PALAVRAS} />
          </h1>
          <p className="login-tagline aparecer-depois" style={{ animationDelay: `${fimDoTitulo}s` }}>
            Agende, envie e acompanhe a sua defesa.
          </p>
        </div>

        <div className="login-recursos aparecer-depois" style={{ animationDelay: `${fimDoTitulo + 0.15}s` }}>
          {recursos.map((r) => (
            <div key={r.numero}>
              <div className="login-recurso-numero">{r.numero}</div>
              <div className="login-recurso-texto">{r.texto}</div>
            </div>
          ))}
        </div>
      </section>

      <main className="login-form-area">
        <CartaoEspelhado className="login-cartao" aoMudarAtividade={setHologramaAtivo}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <span className="eyebrow">Acesso</span>
              <h2 className="page-title mb-0">{modo === 'login' ? 'Entrar' : 'Criar conta'}</h2>
            </div>
            <div className="btn-group btn-group-sm" role="group" aria-label="Modo de acesso">
              <Button
                variant={modo === 'login' ? 'primary' : 'outline-secondary'}
                size="sm"
                onClick={() => {
                  setModo('login');
                  setErro('');
                }}
              >
                Entrar
              </Button>
              <Button
                variant={modo === 'cadastro' ? 'primary' : 'outline-secondary'}
                size="sm"
                onClick={() => {
                  setModo('cadastro');
                  setErro('');
                  setEmail('');
                  setSenha('');
                }}
              >
                Cadastrar
              </Button>
            </div>
          </div>

          <p className="text-secondary mb-4">
            {modo === 'login'
              ? 'Use seu e-mail institucional e sua senha.'
              : 'Autocadastro para alunos e professores.'}
          </p>

          {erro && (
            <Alert variant="danger" onClose={() => setErro('')}>
              {erro}
            </Alert>
          )}

          {modo === 'login' ? (
            <>
              <form onSubmit={entrar} noValidate>
                <Input
                  label="E-mail"
                  type="email"
                  id="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@univ.edu.br"
                  autoComplete="username"
                  required
                />
                <Input
                  label="Senha"
                  type="password"
                  id="senha"
                  name="senha"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <div className="form-check mb-4">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="lembrar"
                    checked={lembrar}
                    onChange={(e) => setLembrar(e.target.checked)}
                  />
                  <label className="form-check-label small text-secondary" htmlFor="lembrar">
                    Manter conectado neste navegador
                  </label>
                </div>

                <Button type="submit" variant="primary" className="w-100 py-2" disabled={carregando}>
                  {carregando ? 'Entrando...' : 'Entrar'}
                </Button>
              </form>

              <div className="mt-4 pt-4 border-top">
                <span className="eyebrow d-block mb-2">Usuários de teste</span>
                <div className="login-atalhos">
                  {atalhos.map((a) => (
                    <Button
                      key={a.email}
                      variant={email === a.email ? 'primary' : 'outline-secondary'}
                      size="sm"
                      onClick={() => {
                        setEmail(a.email);
                        setSenha('123');
                      }}
                    >
                      {a.rotulo}
                    </Button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <form onSubmit={cadastrar}>
              <Input
                label="Nome completo"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="ex: Maria Silva"
                required
              />
              <Input
                label="E-mail institucional"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@univ.edu.br"
                required
              />
              <Input
                label="Senha"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
              />

              <div className="mb-3">
                <label className="form-label small fw-semibold">Perfil</label>
                <select
                  className="form-select"
                  value={perfilCadastro}
                  onChange={(e) => setPerfilCadastro(e.target.value as 'ALUNO' | 'PROFESSOR')}
                >
                  <option value="ALUNO">Aluno</option>
                  <option value="PROFESSOR">Professor</option>
                </select>
              </div>

              {perfilCadastro === 'ALUNO' ? (
                <>
                  <Input
                    label="Matrícula"
                    value={matricula}
                    onChange={(e) => setMatricula(e.target.value)}
                    placeholder="ex: 2023001"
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
                </>
              ) : (
                <>
                  <Input
                    label="SIAPE"
                    value={siape}
                    onChange={(e) => setSiape(e.target.value)}
                    placeholder="ex: 555666"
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
                    value={areaAtuacao}
                    onChange={(e) => setAreaAtuacao(e.target.value)}
                    placeholder="ex: Engenharia de Software"
                    required
                  />
                  <div className="form-check mb-3">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="cadExterno"
                      checked={externo}
                      onChange={(e) => setExterno(e.target.checked)}
                    />
                    <label className="form-check-label small" htmlFor="cadExterno">
                      Membro externo à instituição
                    </label>
                  </div>
                  {externo && (
                    <Input
                      label="Instituição de origem"
                      value={instituicao}
                      onChange={(e) => setInstituicao(e.target.value)}
                      required
                    />
                  )}
                </>
              )}

              <Button type="submit" variant="primary" className="w-100 py-2" disabled={carregando}>
                {carregando ? 'Cadastrando...' : 'Criar conta e entrar'}
              </Button>
            </form>
          )}
        </CartaoEspelhado>
      </main>
    </div>
  );
}
