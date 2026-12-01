/**
 * LAYOUT PRINCIPAL (moldura das telas internas)
 * ---------------------------------------------
 * Barra superior com logo, menu de navegação do perfil e avatar (iniciais do nome) que abre
 * um pequeno menu com dados do usuário e o botão "Sair". O conteúdo da página atual é
 * renderizado em <Outlet />. No modo demonstração, mostra um aviso fixo no topo.
 */
import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { PERFIS } from '../domain/categorias.js';
import { MODO_DEMO } from '../services/auth.js';
import { Marca } from './ui.jsx';

// Itens do menu de cada perfil: [caminho, texto, correspondência exata?].
const MENUS = {
  professor: [['/professor', 'Início', true], ['/professor/folha', 'Folha de ponto'], ['/professor/media', 'Planilha de média'], ['/professor/reunioes', 'Reuniões'], ['/professor/plantoes', 'Plantões de dúvidas']],
  coordenador: [['/coordenador', 'Início', true], ['/coordenador/reunioes', 'Reuniões']],
  rh: [['/rh', 'Início', true], ['/rh/relatorio-geral', 'Relatório geral'], ['/rh/folhas', 'Folhas individuais'], ['/rh/media', 'Planilha de média']],
  admin: [['/admin', 'Início', true], ['/admin/usuarios', 'Usuários']],
};

// "Júlia Cavalcante Silva" -> "J C" (até duas iniciais para o avatar).
const iniciais = (nome) =>
  nome.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join(' ');

export default function Layout() {
  const { usuario, sair } = useAuth();
  const [menuAberto, setMenuAberto] = useState(false);
  const area = useRef(null);
  const navegar = useNavigate();

  // Fecha o menu do avatar ao clicar em qualquer lugar fora dele.
  useEffect(() => {
    const fora = (e) => area.current && !area.current.contains(e.target) && setMenuAberto(false);
    document.addEventListener('mousedown', fora);
    return () => document.removeEventListener('mousedown', fora);
  }, []);

  async function aoSair() {
    await sair();
    navegar('/login');
  }

  return (
    <div className="app">
      {MODO_DEMO && (
        <div className="aviso-demo">
          Modo demonstração local: a autenticação é <strong>simulada e não é segura</strong> e os dados ficam apenas neste navegador.
        </div>
      )}
      <header className="topo">
        <Marca />
        <nav className="nav">
          {MENUS[usuario.perfil].map(([para, texto, fim]) => (
            <NavLink key={para} to={para} end={fim} className={({ isActive }) => (isActive ? 'ativo' : '')}>{texto}</NavLink>
          ))}
        </nav>
        <div className="avatar-area" ref={area}>
          <button className="avatar" onClick={() => setMenuAberto((a) => !a)} aria-label="Menu do usuário" aria-expanded={menuAberto}>
            {iniciais(usuario.nome)}
          </button>
          {menuAberto && (
            <div className="menu-usuario">
              <div className="nome">{usuario.nome}</div>
              <div className="suave">{PERFIS[usuario.perfil]}</div>
              <div className="suave">{usuario.email}</div>
              <button onClick={aoSair}>Sair</button>
            </div>
          )}
        </div>
      </header>
      <main className="conteudo"><Outlet /></main>
    </div>
  );
}
