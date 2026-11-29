import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { PerfilUsuario, Usuario } from '../models/Usuario';
import Icon from './Icon';

const usuariosDeTeste: Usuario[] = [
  { id: 1, nome: 'Mariana Oliveira', email: 'mariana@univ.edu.br', perfil: 'ALUNO', ativo: true },
  { id: 11, nome: 'João Pereira', email: 'joao@univ.edu.br', perfil: 'ALUNO', ativo: true },
  { id: 12, nome: 'Ana Souza', email: 'ana@univ.edu.br', perfil: 'ALUNO', ativo: true },
  { id: 2, nome: 'Prof. Dr. Carlos Lima', email: 'carlos@univ.edu.br', perfil: 'PROFESSOR', ativo: true },
  { id: 3, nome: 'Profa. Dra. Marta Alves', email: 'marta@univ.edu.br', perfil: 'PROFESSOR', ativo: true },
  { id: 4, nome: 'Prof. Dr. Rui Prado', email: 'rui@univ.edu.br', perfil: 'PROFESSOR', ativo: true },
  { id: 6, nome: 'Profa. Ma. Ana Reis', email: 'ana.reis@univ.edu.br', perfil: 'PROFESSOR', ativo: true },
  { id: 5, nome: 'Profa. Helena Costa', email: 'helena@univ.edu.br', perfil: 'COORDENADOR', ativo: true },
];

const rotuloPerfil: Record<PerfilUsuario, string> = {
  ALUNO: 'Aluno',
  PROFESSOR: 'Professor',
  COORDENADOR: 'Coordenação',
};

export default function Navbar() {
  const { user, setUserDirectly } = useAuth();
  const [aberto, setAberto] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const fecharAoClicarFora = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setAberto(false);
    };
    const fecharComEsc = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    document.addEventListener('mousedown', fecharAoClicarFora);
    document.addEventListener('keydown', fecharComEsc);
    return () => {
      document.removeEventListener('mousedown', fecharAoClicarFora);
      document.removeEventListener('keydown', fecharComEsc);
    };
  }, [aberto]);

  const inicial = user?.nome ? user.nome.replace(/^Prof[a]?\.\s*(Dr[a]?\.|Ma\.|Me\.)?\s*/, '').charAt(0).toUpperCase() : 'U';
  const perfil = rotuloPerfil[user?.perfil ?? 'ALUNO'];

  return (
    <header className="topbar">
      <span className="topbar-periodo">
        Período letivo<strong>2026-2</strong>
      </span>

      <div className="d-flex align-items-center gap-2">
        <button type="button" className="icon-button" aria-label="Notificações">
          <Icon name="bell" />
        </button>

        <div className="position-relative" ref={menuRef}>
          <button
            type="button"
            className="btn d-flex align-items-center gap-2 px-2 py-1 border-0"
            aria-haspopup="menu"
            aria-expanded={aberto}
            onClick={() => setAberto((v) => !v)}
          >
            <span className="text-end d-none d-sm-block lh-sm">
              <span className="d-block fw-semibold" style={{ fontSize: '0.9rem' }}>
                {user?.nome ?? 'Usuário'}
              </span>
              <span className="d-block text-secondary" style={{ fontSize: '0.75rem' }}>
                {perfil}
              </span>
            </span>
            <span className="user-avatar">{inicial}</span>
          </button>

          {aberto && (
            <ul className="dropdown-menu dropdown-menu-end show shadow-sm" style={{ right: 0, top: '100%' }} role="menu">
              <li className="dropdown-header">Trocar usuário de teste</li>
              {usuariosDeTeste.map((u) => (
                <li key={u.id} role="none">
                  <button
                    type="button"
                    role="menuitem"
                    className={`dropdown-item small d-flex justify-content-between gap-3 ${user?.id === u.id ? 'active' : ''}`}
                    onClick={() => {
                      setUserDirectly(u);
                      setAberto(false);
                    }}
                  >
                    <span>{u.nome}</span>
                    <span className="opacity-75">{rotuloPerfil[u.perfil]}</span>
                  </button>
                </li>
              ))}
              <li>
                <hr className="dropdown-divider" />
              </li>
              <li role="none">
                <Link to="/login" role="menuitem" className="dropdown-item small d-flex align-items-center gap-2">
                  <Icon name="box-arrow-right" />
                  Sair
                </Link>
              </li>
            </ul>
          )}
        </div>
      </div>
    </header>
  );
}
