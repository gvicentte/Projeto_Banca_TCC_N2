import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import Button from '../components/Button';
import CartaoEspelhado from '../components/CartaoEspelhado';
import HologramaCapelo from '../components/HologramaCapelo';
import Input from '../components/Input';
import Logo from '../components/Logo';
import PalavrasReveladas from '../components/PalavrasReveladas';

const recursos = [
  { numero: '01', texto: 'Envio versionado do PDF com aprovação do orientador' },
  { numero: '02', texto: 'Agendamento com checagem de conflito de sala' },
  { numero: '03', texto: 'Avaliação da banca e cálculo do resultado' },
];

const linhasTitulo = ['Do PDF à ata,', 'em um só lugar.'];
const INICIO_TITULO = 0.6;
const INTERVALO_PALAVRAS = 0.09;
const DURACAO_PALAVRA = 0.7;
const fimDoTitulo =
  INICIO_TITULO +
  (linhasTitulo.join(' ').split(' ').length - 1) * INTERVALO_PALAVRAS +
  DURACAO_PALAVRA * 0.6;

const atalhos = [
  { email: 'mariana@univ.edu.br', rotulo: 'Aluna' },
  { email: 'carlos@univ.edu.br', rotulo: 'Professor' },
  { email: 'helena@univ.edu.br', rotulo: 'Coordenação' },
];

export default function Login() {
  const [email, setEmail] = useState('mariana@univ.edu.br');
  const [senha, setSenha] = useState('123');
  const [lembrar, setLembrar] = useState(true);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [hologramaAtivo, setHologramaAtivo] = useState(false);
  const raizRef = useRef<HTMLDivElement>(null);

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

  const { login, user } = useAuth();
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
      const sucesso = await login(email, senha);
      if (sucesso) {
        if (email.includes('helena') || user?.perfil === 'COORDENADOR') {
          navigate('/agenda-bancas');
        } else if (email.includes('carlos') || email.includes('marta') || user?.perfil === 'PROFESSOR') {
          navigate('/agenda-bancas');
        } else {
          navigate('/painel-aluno');
        }
      } else {
        navigate('/painel-aluno');
      }
    } catch {
      setErro('Erro ao autenticar. Tente novamente.');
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
          <span>Período 2026-2</span>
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
          <span className="eyebrow">Acesso</span>
          <h2 className="page-title mb-1">Entrar</h2>
          <p className="text-secondary mb-4">Use seu e-mail institucional e sua senha.</p>

          {erro && (
            <Alert variant="danger" onClose={() => setErro('')}>
              {erro}
            </Alert>
          )}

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
        </CartaoEspelhado>
      </main>
    </div>
  );
}
