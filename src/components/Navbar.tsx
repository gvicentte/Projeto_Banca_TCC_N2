import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { PerfilUsuario } from '../models/Usuario';
import Button from './Button';
import Icon from './Icon';

const rotuloPerfil: Record<PerfilUsuario, string> = {
  ALUNO: 'Aluno',
  PROFESSOR: 'Professor',
  COORDENADOR: 'Coordenação',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const inicial = user?.nome
    ? user.nome.replace(/^Prof[a]?\.\s*(Dr[a]?\.|Ma\.|Me\.)?\s*/, '').charAt(0).toUpperCase()
    : 'U';
  const perfil = rotuloPerfil[user?.perfil ?? 'ALUNO'];

  const handleSair = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="topbar">
      <span className="topbar-periodo">
        Período letivo<strong>2026-2</strong>
      </span>

      <div className="d-flex align-items-center gap-3">
        <div className="d-flex align-items-center gap-2">
          <span className="text-end d-none d-sm-block lh-sm">
            <span className="d-block fw-semibold" style={{ fontSize: '0.9rem' }}>
              {user?.nome ?? 'Usuário'}
            </span>
            <span className="d-block text-secondary" style={{ fontSize: '0.75rem' }}>
              {perfil}
            </span>
          </span>
          <span className="user-avatar">{inicial}</span>
        </div>

        <Button variant="outline-secondary" size="sm" onClick={handleSair} title="Encerrar sessão">
          <Icon name="box-arrow-right" className="me-1" />
          Sair
        </Button>
      </div>
    </header>
  );
}
