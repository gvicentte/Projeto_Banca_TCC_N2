import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import PainelAluno from './pages/PainelAluno';
import EnvioPdf from './pages/EnvioPdf';
import CadastroTcc from './pages/CadastroTcc';
import AprovacaoPdf from './pages/AprovacaoPdf';
import SolicitarBanca from './pages/SolicitarBanca';
import AgendaBancas from './pages/AgendaBancas';
import AvaliacaoBanca from './pages/AvaliacaoBanca';
import Salas from './pages/Salas';
import Periodos from './pages/Periodos';
import Professores from './pages/Professores';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

function AppLayout() {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  if (isLoginPage) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content-wrapper">
        <Navbar />
        <div className="page-container">
          <Routes>
            <Route path="/" element={<Navigate to="/painel-aluno" replace />} />
            <Route path="/painel-aluno" element={<PainelAluno />} />
            <Route path="/meu-tcc" element={<CadastroTcc />} />
            <Route path="/envio-pdf" element={<EnvioPdf />} />
            <Route path="/aprovacao-pdf" element={<AprovacaoPdf />} />
            <Route path="/solicitar-banca" element={<SolicitarBanca />} />
            <Route path="/agenda-bancas" element={<AgendaBancas />} />
            <Route path="/avaliacao-banca" element={<AvaliacaoBanca />} />
            <Route path="/salas" element={<Salas />} />
            <Route path="/periodos" element={<Periodos />} />
            <Route path="/professores" element={<Professores />} />
            <Route path="*" element={<Navigate to="/painel-aluno" replace />} />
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
