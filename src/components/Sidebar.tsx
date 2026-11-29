import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const location = useLocation();
  const { user } = useAuth();

  const perfil = user?.perfil || 'ALUNO';

  return (
    <aside className="sidebar">
      <Link to="/" className="sidebar-brand">
        <span style={{ fontSize: '1.5rem' }}>🎓</span>
        <span>BancaTCC</span>
      </Link>

      <ul className="sidebar-nav">
        {perfil === 'ALUNO' && (
          <>
            <li className="sidebar-item">
              <Link
                to="/painel-aluno"
                className={`sidebar-link ${location.pathname === '/painel-aluno' ? 'active' : ''}`}
              >
                <span>🏠</span> Início
              </Link>
            </li>
            <li className="sidebar-item">
              <Link
                to="/meu-tcc"
                className={`sidebar-link ${location.pathname === '/meu-tcc' ? 'active' : ''}`}
              >
                <span>📝</span> Meu TCC
              </Link>
            </li>
            <li className="sidebar-item">
              <Link
                to="/envio-pdf"
                className={`sidebar-link ${location.pathname === '/envio-pdf' ? 'active' : ''}`}
              >
                <span>📄</span> Envio do PDF
              </Link>
            </li>
            <li className="sidebar-item">
              <Link
                to="/solicitar-banca"
                className={`sidebar-link ${location.pathname === '/solicitar-banca' ? 'active' : ''}`}
              >
                <span>📅</span> Solicitar banca
              </Link>
            </li>
          </>
        )}

        {perfil === 'PROFESSOR' && (
          <>
            <li className="sidebar-item">
              <Link
                to="/agenda-bancas"
                className={`sidebar-link ${location.pathname === '/agenda-bancas' ? 'active' : ''}`}
              >
                <span>🏠</span> Início
              </Link>
            </li>
            <li className="sidebar-item">
              <Link
                to="/aprovacao-pdf"
                className={`sidebar-link ${location.pathname === '/aprovacao-pdf' ? 'active' : ''}`}
              >
                <span>👥</span> Orientandos / PDFs
              </Link>
            </li>
            <li className="sidebar-item">
              <Link
                to="/avaliacao-banca"
                className={`sidebar-link ${location.pathname === '/avaliacao-banca' ? 'active' : ''}`}
              >
                <span>📋</span> Avaliação da banca
              </Link>
            </li>
            <li className="sidebar-item">
              <Link
                to="/solicitar-banca"
                className={`sidebar-link ${location.pathname === '/solicitar-banca' ? 'active' : ''}`}
              >
                <span>🕒</span> Disponibilidade
              </Link>
            </li>
          </>
        )}

        {perfil === 'COORDENADOR' && (
          <>
            <li className="sidebar-item">
              <Link
                to="/agenda-bancas"
                className={`sidebar-link ${location.pathname === '/agenda-bancas' ? 'active' : ''}`}
              >
                <span>📅</span> Agenda de bancas
              </Link>
            </li>
            <li className="sidebar-item">
              <Link
                to="/salas"
                className={`sidebar-link ${location.pathname === '/salas' ? 'active' : ''}`}
              >
                <span>🚪</span> Salas
              </Link>
            </li>
            <li className="sidebar-item">
              <Link
                to="/periodos"
                className={`sidebar-link ${location.pathname === '/periodos' ? 'active' : ''}`}
              >
                <span>🗓️</span> Períodos letivos
              </Link>
            </li>
            <li className="sidebar-item">
              <Link
                to="/professores"
                className={`sidebar-link ${location.pathname === '/professores' ? 'active' : ''}`}
              >
                <span>👨‍🏫</span> Professores / Usuários
              </Link>
            </li>
          </>
        )}
      </ul>

      <div className="sidebar-footer">
        <span>v1.0 · Protótipo</span>
      </div>
    </aside>
  );
}
