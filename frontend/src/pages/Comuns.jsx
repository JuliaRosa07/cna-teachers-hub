/**
 * TELAS COMUNS (de erro)
 * ----------------------
 *  - AcessoNegado: mostrada quando o perfil não pode ver a página (ou a conta não tem perfil);
 *  - NaoEncontrada: mostrada para qualquer URL inexistente (erro 404).
 */
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { ROTA_INICIAL } from '../domain/permissoes.js';

// Oferece voltar ao painel do próprio perfil; sem perfil, só oferece "Sair".
export function AcessoNegado() {
  const { usuario, sair } = useAuth();
  const inicio = usuario && ROTA_INICIAL[usuario.perfil];
  return (
    <div className="login-pagina">
      <div className="login-caixa">
        <h1>Acesso negado</h1>
        <p className="suave">
          {usuario && !inicio ? 'Sua conta não possui um perfil de acesso. Procure o administrador.' : 'Seu perfil não tem permissão para acessar esta página.'}
        </p>
        {inicio ? <Link className="botao primario" to={inicio}>Ir para meu painel</Link> : <button onClick={sair}>Sair</button>}
      </div>
    </div>
  );
}

export function NaoEncontrada() {
  return (
    <div className="login-pagina">
      <div className="login-caixa">
        <h1>Página não encontrada</h1>
        <Link className="botao primario" to="/">Voltar ao início</Link>
      </div>
    </div>
  );
}
