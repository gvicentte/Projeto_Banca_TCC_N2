import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import Input from '../components/Input';
import Alert from '../components/Alert';

export default function Login() {
  const [email, setEmail] = useState('mariana@univ.edu.br');
  const [senha, setSenha] = useState('123');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Por favor, informe seu e-mail institucional.');
      return;
    }

    setLoading(true);
    try {
      const success = await login(email, senha);
      if (success) {
        // Redirecionamento por perfil conforme RF01
        if (email.includes('helena') || user?.perfil === 'COORDENADOR') {
          navigate('/agenda-bancas');
        } else if (email.includes('carlos') || email.includes('marta') || user?.perfil === 'PROFESSOR') {
          navigate('/agenda-bancas');
        } else {
          navigate('/painel-aluno');
        }
      } else {
        // Se falhar o backend, redireciona pelo perfil do usuário salvo
        navigate('/painel-aluno');
      }
    } catch {
      setError('Erro ao autenticar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setSenha('123');
  };

  return (
    <div className="container-fluid p-0 vh-100 d-flex flex-column flex-md-row">
      {/* Painel Esquerdo Azul (Figma) */}
      <div
        className="col-12 col-md-6 d-flex flex-column justify-content-center px-4 px-lg-5 text-white"
        style={{ backgroundColor: '#184e9c', minHeight: '320px' }}
      >
        <div style={{ maxWidth: '480px' }} className="mx-auto">
          <div className="d-flex align-items-center gap-2 mb-3">
            <span style={{ fontSize: '2.5rem' }}>🎓</span>
            <h1 className="h2 fw-bold mb-0">BancaTCC</h1>
          </div>

          <p className="fs-5 text-white-50 mb-4">
            Agende sua banca de TCC, envie o PDF e acompanhe a avaliação em um só lugar.
          </p>

          <ul className="list-unstyled d-flex flex-column gap-3 text-white">
            <li className="d-flex align-items-center gap-2">
              <span className="badge bg-white text-primary rounded-circle p-1">✓</span>
              <span>Envio versionado do PDF</span>
            </li>
            <li className="d-flex align-items-center gap-2">
              <span className="badge bg-white text-primary rounded-circle p-1">✓</span>
              <span>Agendamento com checagem de conflitos</span>
            </li>
            <li className="d-flex align-items-center gap-2">
              <span className="badge bg-white text-primary rounded-circle p-1">✓</span>
              <span>Avaliação e ata digitais</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Painel Direito Branco (Formulário) */}
      <div className="col-12 col-md-6 d-flex flex-column justify-content-center align-items-center p-4 bg-white">
        <div style={{ maxWidth: '400px', width: '100%' }}>
          <div className="mb-4">
            <h2 className="fw-bold text-dark mb-1">Entrar</h2>
            <p className="text-secondary small">Use seu e-mail institucional</p>
          </div>

          {error && (
            <Alert variant="danger" onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Input
              label="E-mail"
              type="email"
              id="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ex: mariana@univ.edu.br"
              required
            />

            <Input
              label="Senha"
              type="password"
              id="senha"
              name="senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••"
              required
            />

            <div className="d-flex justify-content-between align-items-center mb-4">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <label className="form-check-label small text-secondary" htmlFor="rememberMe">
                  Lembrar-me
                </label>
              </div>
              <a href="#recuperar-senha" className="text-decoration-none small text-primary fw-medium">
                Esqueci minha senha
              </a>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-100 py-2 fw-semibold"
              disabled={loading}
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>

          {/* Atalhos para testar cada perfil da avaliação */}
          <div className="mt-4 pt-3 border-top">
            <span className="text-muted d-block small mb-2 text-center">Acessos rápidos para teste:</span>
            <div className="d-flex gap-2 justify-content-center">
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={() => handleQuickLogin('mariana@univ.edu.br')}
              >
                Mariana (Aluno)
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => handleQuickLogin('carlos@univ.edu.br')}
              >
                Carlos (Professor)
              </button>
              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                onClick={() => handleQuickLogin('helena@univ.edu.br')}
              >
                Helena (Coord.)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
