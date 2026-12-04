import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { PerfilUsuario, Usuario } from '../models/Usuario';

interface AuthContextType {
  user: Usuario | null;
  login: (email: string, senha?: string) => Promise<Usuario | null>;
  logout: () => void;
}

export function rotaInicialPorPerfil(perfil?: PerfilUsuario | null): string {
  if (perfil === 'COORDENADOR') return '/agenda-bancas';
  if (perfil === 'PROFESSOR') return '/painel-professor';
  return '/painel-aluno';
}

const defaultUser: Usuario = {
  id: 1,
  nome: 'Gabriel Vicentte dos Santos Ferreira',
  email: 'gabrielvicentte@univ.edu.br',
  perfil: 'ALUNO',
  ativo: true,
};

const AuthContext = createContext<AuthContextType>({
  user: defaultUser,
  login: async () => null,
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(() => {
    const saved = localStorage.getItem('bancatcc_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return defaultUser;
      }
    }
    return defaultUser;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('bancatcc_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('bancatcc_user');
    }
  }, [user]);

  const login = async (email: string, _senha?: string): Promise<Usuario | null> => {
    try {
      const resp = await fetch(`http://localhost:3001/usuarios?email=${encodeURIComponent(email)}`);
      if (resp.ok) {
        const data: Usuario[] = await resp.json();
        if (data.length > 0) {
          setUser(data[0]);
          return data[0];
        }
      }
    } catch {
      const mockUsers: Usuario[] = [
        { id: 1, nome: 'Gabriel Vicentte dos Santos Ferreira', email: 'gabrielvicentte@univ.edu.br', perfil: 'ALUNO', ativo: true },
        { id: 2, nome: 'Prof. Dr. Roussian Di Ramos Alves Gaioso', email: 'roussian@univ.edu.br', perfil: 'PROFESSOR', ativo: true },
        { id: 3, nome: 'Profa. Dra. Carmen Cecilia Centeno', email: 'Carmen.Cecilia@univ.edu.br', perfil: 'PROFESSOR', ativo: true },
        { id: 5, nome: 'Profa. Helena Costa', email: 'helena@univ.edu.br', perfil: 'COORDENADOR', ativo: true },
      ];
      const found = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (found) {
        setUser(found);
        return found;
      }
    }
    return null;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
