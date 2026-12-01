/**
 * CONTEXTO DE AUTENTICAÇÃO
 * ------------------------
 * Disponibiliza para qualquer tela, via `useAuth()`:
 *   - usuario:    { uid, nome, email, perfil } ou null (não logado);
 *   - carregando: true enquanto a sessão salva ainda está sendo verificada;
 *   - entrar / sair / recuperarSenha: ações (implementadas em services/auth.js).
 */
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { entrar, observarSessao, recuperarSenha, sair } from '../services/auth.js';

const AuthContext = createContext(null);

// Envolve o app (ver main.jsx). Passa a "escutar" a sessão assim que é montado.
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(
    () =>
      observarSessao((u) => {
        setUsuario(u);
        setCarregando(false);
      }),
    [],
  );

  const valor = useMemo(() => ({ usuario, carregando, entrar, sair, recuperarSenha }), [usuario, carregando]);
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

// Atalho para usar o contexto: const { usuario } = useAuth();
export const useAuth =() => useContext(AuthContext);
