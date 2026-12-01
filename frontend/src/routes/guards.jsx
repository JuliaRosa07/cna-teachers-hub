/**
 * PROTEÇÃO DE ROTAS
 * -----------------
 * Componentes que decidem se a pessoa pode ver uma página:
 *  - RotaPorPerfil: exige login E o perfil correto (autenticação ≠ autorização, RN21);
 *  - RedirecionarInicio: na raiz "/", envia cada um ao painel do seu perfil.
 * Enquanto a sessão está sendo verificada (`carregando`), mostra uma mensagem para não
 * "piscar" a tela de login indevidamente.
 */
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { ROTA_INICIAL } from '../domain/permissoes.js';

// Envolve um grupo de rotas: libera (<Outlet />) somente para o perfil informado.
export function RotaPorPerfil({ perfil }) {
  const { usuario, carregando } = useAuth();
  if (carregando) return <p style={{ padding: 24 }}>Carregando…</p>;
  if (!usuario) return <Navigate to="/login" replace />;
  if (usuario.perfil !== perfil) return <Navigate to="/acesso-negado" replace />;
  return <Outlet />;
}

// Rota "/": sem login vai ao /login; com login vai ao painel do perfil (ou "acesso negado" se não houver perfil).
export function RedirecionarInicio() {
  const { usuario, carregando } = useAuth();
  if (carregando) return <p style={{ padding: 24 }}>Carregando…</p>;
  if (!usuario) return <Navigate to="/login" replace />;
  return <Navigate to={ROTA_INICIAL[usuario.perfil] || '/acesso-negado'} replace />;
}
