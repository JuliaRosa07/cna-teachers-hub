/**
 * MAPA DE ROTAS (URLs) DO SISTEMA
 * -------------------------------
 * Cada perfil tem seu grupo de rotas, protegido por <RotaPorPerfil>:
 *   - sem login -> redireciona para /login;
 *   - perfil errado -> redireciona para /acesso-negado.
 * <Layout> é a moldura comum (barra superior + conteúdo) das telas internas.
 * Rotas públicas: /login, /recuperar-senha, /acesso-negado e a raiz "/" (que decide o destino).
 */
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { RotaPorPerfil, RedirecionarInicio } from './routes/guards.jsx';
import { AcessoNegado, NaoEncontrada } from './pages/Comuns.jsx';
import { Login, RecuperarSenha } from './pages/Auth.jsx';
import { PainelProfessor, FolhaPonto, MediaProfessor, ReunioesProfessor, Plantoes } from './pages/Professor.jsx';
import { PainelCoordenador, ReunioesCoordenador, DetalheReuniao } from './pages/Coordenador.jsx';
import { PainelRH, RelatorioGeral, FolhaIndividual, PlanilhaMedia } from './pages/RH.jsx';
import { PainelAdmin, Usuarios } from './pages/Admin.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/recuperar-senha" element={<RecuperarSenha />} />
      <Route path="/" element={<RedirecionarInicio />} />
      <Route path="/acesso-negado" element={<AcessoNegado />} />

      <Route element={<RotaPorPerfil perfil="professor" />}>
        <Route element={<Layout />}>
          <Route path="/professor" element={<PainelProfessor />} />
          <Route path="/professor/folha" element={<FolhaPonto />} />
          <Route path="/professor/media" element={<MediaProfessor />} />
          <Route path="/professor/reunioes" element={<ReunioesProfessor />} />
          <Route path="/professor/plantoes" element={<Plantoes />} />
        </Route>
      </Route>

      <Route element={<RotaPorPerfil perfil="coordenador" />}>
        <Route element={<Layout />}>
          <Route path="/coordenador" element={<PainelCoordenador />} />
          <Route path="/coordenador/reunioes" element={<ReunioesCoordenador />} />
          <Route path="/coordenador/reunioes/:id" element={<DetalheReuniao />} />
        </Route>
      </Route>

      <Route element={<RotaPorPerfil perfil="rh" />}>
        <Route element={<Layout />}>
          <Route path="/rh" element={<PainelRH />} />
          <Route path="/rh/relatorio-geral" element={<RelatorioGeral />} />
          <Route path="/rh/folhas" element={<FolhaIndividual />} />
          <Route path="/rh/folhas/:professorId" element={<FolhaIndividual />} />
          <Route path="/rh/media" element={<PlanilhaMedia />} />
          <Route path="/rh/media/:professorId" element={<PlanilhaMedia />} />
        </Route>
      </Route>

      <Route element={<RotaPorPerfil perfil="admin" />}>
        <Route element={<Layout />}>
          <Route path="/admin" element={<PainelAdmin />} />
          <Route path="/admin/usuarios" element={<Usuarios />} />
        </Route>
      </Route>

      <Route path="/index.html" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NaoEncontrada />} />
    </Routes>
  );
}
