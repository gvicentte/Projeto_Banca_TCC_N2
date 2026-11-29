import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, setUserDirectly } = useAuth();

  const mockUsers = [
    { id: 1, nome: 'Mariana Oliveira', email: 'mariana@univ.edu.br', perfil: 'ALUNO' as const, ativo: true },
    { id: 11, nome: 'João Pereira', email: 'joao@univ.edu.br', perfil: 'ALUNO' as const, ativo: true },
    { id: 12, nome: 'Ana Souza', email: 'ana@univ.edu.br', perfil: 'ALUNO' as const, ativo: true },
    { id: 2, nome: 'Prof. Dr. Carlos Lima', email: 'carlos@univ.edu.br', perfil: 'PROFESSOR' as const, ativo: true },
    { id: 3, nome: 'Profa. Dra. Marta Alves', email: 'marta@univ.edu.br', perfil: 'PROFESSOR' as const, ativo: true },
    { id: 5, nome: 'Profa. Helena Costa', email: 'helena@univ.edu.br', perfil: 'COORDENADOR' as const, ativo: true },
  ];

  const initial = user?.nome ? user.nome.trim().charAt(0).toUpperCase() : 'U';

  const roleLabel = {
    ALUNO: 'Aluno',
    PROFESSOR: 'Professor',
    COORDENADOR: 'Coordenador',
  }[user?.perfil || 'ALUNO'];

  return (
    <header className="topbar">
      <div className="d-flex align-items-center gap-2">
        <span className="text-secondary small fw-medium">Período letivo</span>
        <span className="badge bg-light text-dark border px-2 py-1 fw-semibold">2026-2</span>
      </div>

      <div className="d-flex align-items-center gap-3">
        {/* Switcher rápido de perfil para facilitar a correção/avaliação */}
        <div className="dropdown">
          <button
            className="btn btn-outline-secondary btn-sm dropdown-toggle"
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
            title="Simular visualização de outro perfil"
          >
            Perfil: <strong>{roleLabel}</strong>
          </button>
          <ul className="dropdown-menu dropdown-menu-end shadow-sm">
            <li className="dropdown-header">Alternar usuário do protótipo:</li>
            {mockUsers.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  className={`dropdown-item small ${user?.id === u.id ? 'active' : ''}`}
                  onClick={() => setUserDirectly(u)}
                >
                  {u.nome} ({u.perfil})
                </button>
              </li>
            ))}
            <li><hr className="dropdown-divider" /></li>
            <li>
              <Link to="/login" className="dropdown-item small text-danger">
                Sair para tela de Login
              </Link>
            </li>
          </ul>
        </div>

        {/* Sino de notificação */}
        <button type="button" className="btn btn-link text-secondary p-1 position-relative" aria-label="Notificações">
          <span style={{ fontSize: '1.25rem' }}>🔔</span>
        </button>

        {/* Avatar e nome do usuário */}
        <div className="d-flex align-items-center gap-2">
          <div className="text-end d-none d-sm-block">
            <div className="fw-semibold text-dark lh-1" style={{ fontSize: '0.9rem' }}>
              {user?.nome || 'Usuário'}
            </div>
            <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
              {roleLabel}
            </div>
          </div>
          <div className="user-avatar shadow-sm">
            {initial}
          </div>
        </div>
      </div>
    </header>
  );
}
