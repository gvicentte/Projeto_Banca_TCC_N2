import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, rotaInicialPorPerfil, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import PainelAluno from './pages/PainelAluno';
import PainelProfessor from './pages/PainelProfessor';
import EnvioPdf from './pages/EnvioPdf';
import CadastroTcc from './pages/CadastroTcc';
import AprovacaoPdf from './pages/AprovacaoPdf';
import SolicitarBanca from './pages/SolicitarBanca';
import AgendaBancas from './pages/AgendaBancas';
import AvaliacaoBanca from './pages/AvaliacaoBanca';
import Salas from './pages/Salas';
import Periodos from './pages/Periodos';
import Professores from './pages/Professores';
import Alunos from './pages/Alunos';
import Cursos from './pages/Cursos';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

function AppLayout() {
  const location = useLocation();
  const { user } = useAuth();
  const isLoginPage = location.pathname === '/login';
  const rotaInicial = user ? rotaInicialPorPerfil(user.perfil) : '/login';

  if (isLoginPage || !user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="app-layout" key={user?.id ?? 'anon'}>
      <Sidebar />
      <div className="main-content-wrapper">
        <Navbar />
        <div className="page-container">
          <Routes>
            <Route path="/" element={<Navigate to={rotaInicial} replace />} />
            <Route path="/painel-aluno" element={<PainelAluno />} />
            <Route path="/painel-professor" element={<PainelProfessor />} />
            <Route path="/meu-tcc" element={<CadastroTcc />} />
            <Route path="/envio-pdf" element={<EnvioPdf />} />
            <Route path="/aprovacao-pdf" element={<AprovacaoPdf />} />
            <Route path="/solicitar-banca" element={<SolicitarBanca />} />
            <Route path="/agenda-bancas" element={<AgendaBancas />} />
            <Route path="/avaliacao-banca" element={<AvaliacaoBanca />} />
            <Route path="/salas" element={<Salas />} />
            <Route path="/periodos" element={<Periodos />} />
            <Route path="/professores" element={<Professores />} />
            <Route path="/alunos" element={<Alunos />} />
            <Route path="/cursos" element={<Cursos />} />
            <Route path="*" element={<Navigate to={rotaInicial} replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AuthProvider>
  );
}
