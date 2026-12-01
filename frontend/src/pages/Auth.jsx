/**
 * TELAS DE AUTENTICAÇÃO
 * ---------------------
 *  - Login (RF01): e-mail + senha, com botão para mostrar/ocultar a senha. Não há cadastro público (RN20).
 *    No modo demonstração, lista as contas de exemplo e a senha.
 *  - RecuperarSenha (RF11): envia o e-mail de redefinição; a resposta é sempre neutra para não
 *    revelar se um e-mail está cadastrado.
 */
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { ROTA_INICIAL } from '../domain/permissoes.js';
import { Campo, Marca } from '../components/ui.jsx';
import { MODO_DEMO, SENHA_DEMO, USUARIOS_DEMO } from '../services/auth.js';

// Se já houver sessão ativa, nem mostra o formulário: vai direto ao painel do perfil.
export function Login() {
  const { usuario, entrar } = useAuth();
  const navegar = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [verSenha, setVerSenha] = useState(false);

  if (usuario) return <Navigate to={ROTA_INICIAL[usuario.perfil] || '/acesso-negado'} replace />;

  // Tenta autenticar; em caso de sucesso, a raiz "/" encaminha ao painel do perfil.
  async function enviar(e) {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      await entrar(email, senha);
      navegar('/');
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="login-pagina">
      <form className="login-caixa" onSubmit={enviar}>
        <div className="logo-centro"><Marca /></div>
        {erro && <div className="erro-geral" role="alert">{erro}</div>}
        <Campo rotulo="E-mail"><input type="email" placeholder="Digite seu e-mail" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required /></Campo>
        <Campo rotulo="Senha">
          <div className="campo-senha">
            <input type={verSenha ? 'text' : 'password'} placeholder="Digite sua senha" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" required />
            <button type="button" onClick={() => setVerSenha((v) => !v)} aria-label={verSenha ? 'Ocultar senha' : 'Mostrar senha'}>{verSenha ? 'Ocultar' : 'Mostrar'}</button>
          </div>
        </Campo>
        <button className="primario grande" type="submit" disabled={enviando} style={{ marginTop: 14 }}>{enviando ? 'Acessando…' : 'Acessar'}</button>
        <p className="link-centro"><Link to="/recuperar-senha">Esqueci minha senha</Link></p>
        {MODO_DEMO && (
          <div className="alerta">
            <strong>Modo demonstração</strong> (Firebase não configurado; autenticação simulada). Senha de todas as contas: <code>{SENHA_DEMO}</code>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              {USUARIOS_DEMO.map((u) => <li key={u.uid}>{u.email}</li>)}
            </ul>
          </div>
        )}
      </form>
    </div>
  );
}

// Formulário de uma única etapa: pede o e-mail e mostra a mensagem neutra de confirmação.
export function RecuperarSenha() {
  const { recuperarSenha } = useAuth();
  const [email, setEmail] = useState('');
  const [enviado, setEnviado] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    await recuperarSenha(email);
    setEnviado(true);
  }

  return (
    <div className="login-pagina">
      <form className="login-caixa" onSubmit={enviar}>
        <div className="logo-centro"><Marca /></div>
        <h1 className="simples">Recuperar senha</h1>
        {enviado ? (
          <p className="ok-geral">Se o e-mail estiver cadastrado, você receberá as instruções para redefinir a senha.</p>
        ) : (
          <>
            <Campo rotulo="E-mail"><input type="email" placeholder="Digite seu e-mail" value={email} onChange={(e) => setEmail(e.target.value)} required /></Campo>
            <button className="primario grande" type="submit">Enviar</button>
          </>
        )}
        <p className="link-centro"><Link to="/login">Voltar ao login</Link></p>
      </form>
    </div>
  );
}
