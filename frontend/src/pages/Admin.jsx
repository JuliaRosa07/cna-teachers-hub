/**
 * TELAS DO ADMINISTRADOR
 * ----------------------
 *  - PainelAdmin: contagem de usuários por perfil e botão para restaurar os dados de demonstração dos plantões;
 *  - Usuarios (RF02, RF14): lista com busca/filtro, criação, edição e desativação/reativação de contas;
 *  - FormUsuario: janela de criação/edição (nome, e-mail e UM perfil).
 * Não há exclusão de usuários (só desativar) para preservar o histórico de horas (P13).
 */
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { PERFIS } from '../domain/categorias.js';
import { usuariosRepo } from '../repositories/usuariosRepo.js';
import { restaurarDadosDemonstracao } from '../repositories/plantoesRepo.js';
import { Badge, Campo, Cartao, ConfirmarModal, Modal } from '../components/ui.jsx';
import { MODO_DEMO } from '../services/auth.js';

// Carrega todos os usuários; devolve também `carregar` para atualizar a lista após uma alteração.
function useUsuarios() {
  const [estado, setEstado] = useState({ lista: [], carregando: true, erro: '' });
  const carregar = useCallback(() => {
    usuariosRepo
      .listar()
      .then((lista) => setEstado({ lista, carregando: false, erro: '' }))
      .catch((e) => setEstado({ lista: [], carregando: false, erro: e.message }));
  }, []);
  useEffect(carregar, [carregar]);
  return { ...estado, carregar };
}

// Indicadores (apenas contas ativas por perfil) e atalho para gerenciar usuários.
export function PainelAdmin() {
  const { lista, erro } = useUsuarios();
  const [restaurado, setRestaurado] = useState(false);
  const por = (p) => lista.filter((u) => u.perfil === p && u.ativo).length;
  return (
    <>
      <h1>Painel do administrador</h1>
      {erro && <div className="erro-geral">{erro}</div>}
      <div className="cartoes">
        <Cartao rotulo="Usuários cadastrados" valor={lista.length} />
        <Cartao rotulo="Professores" valor={por('professor')} />
        <Cartao rotulo="Coordenadores" valor={por('coordenador')} />
        <Cartao rotulo="RH" valor={por('rh')} />
      </div>
      <div className="linha">
        <Link className="botao primario" to="/admin/usuarios">Gerenciar usuários</Link>
        <button onClick={() => { restaurarDadosDemonstracao(); setRestaurado(true); }}>Restaurar dados de demonstração dos plantões</button>
      </div>
      {restaurado && <p className="ok-geral" style={{ marginTop: 12 }}>Dados de plantões restaurados.</p>}
    </>
  );
}

// Tabela de usuários. O próprio admin não pode desativar a si mesmo nem trocar o próprio perfil.
export function Usuarios() {
  const { usuario } = useAuth();
  const { lista, carregando, erro, carregar } = useUsuarios();
  const [busca, setBusca] = useState('');
  const [perfil, setPerfil] = useState('');
  const [form, setForm] = useState(null); // null | 'novo' | usuário
  const [alternando, setAlternando] = useState(null);
  const [aviso, setAviso] = useState('');

  const filtrados = lista.filter(
    (u) => (!perfil || u.perfil === perfil) && `${u.nome} ${u.email}`.toLowerCase().includes(busca.toLowerCase()),
  );

  return (
    <>
      <h1>Usuários</h1>
      {erro && <div className="erro-geral">{erro}</div>}
      {aviso && <div className="ok-geral">{aviso}</div>}
      <div className="barra">
        <div className="linha">
          <input placeholder="Buscar por nome ou e-mail" value={busca} onChange={(e) => setBusca(e.target.value)} style={{ width: 260 }} />
          <select value={perfil} onChange={(e) => setPerfil(e.target.value)} style={{ width: 'auto' }}>
            <option value="">Todos os perfis</option>
            {Object.entries(PERFIS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <button className="primario" onClick={() => { setForm('novo'); setAviso(''); }}>Novo usuário</button>
      </div>
      <div className="painel tabela-wrap">
        {carregando ? <p>Carregando…</p> : (
          <table>
            <thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Situação</th><th>Ações</th></tr></thead>
            <tbody>
              {filtrados.map((u) => (
                <tr key={u.uid}>
                  <td>{u.nome}</td><td>{u.email}</td><td>{PERFIS[u.perfil] || 'Sem perfil'}</td>
                  <td><Badge tipo={u.ativo ? 'CONFIRMADO' : 'CANCELADO'}>{u.ativo ? 'Ativo' : 'Desativado'}</Badge></td>
                  <td className="acoes">
                    <button className="pequeno" onClick={() => setForm(u)}>Editar</button>
                    {u.uid !== usuario.uid && (
                      <button className={`pequeno ${u.ativo ? 'perigo' : ''}`} onClick={() => setAlternando(u)}>{u.ativo ? 'Desativar' : 'Reativar'}</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {form && (
        <FormUsuario
          inicial={form === 'novo' ? null : form}
          proprio={form !== 'novo' && form.uid === usuario.uid}
          onFechar={() => setForm(null)}
          onSalvo={(msg) => { setForm(null); setAviso(msg || ''); carregar(); }}
        />
      )}
      {alternando && (
        <ConfirmarModal
          titulo={alternando.ativo ? 'Desativar usuário' : 'Reativar usuário'}
          mensagem={alternando.ativo ? `${alternando.nome} perderá o acesso ao sistema. Os registros são preservados.` : `${alternando.nome} voltará a ter acesso.`}
          rotuloConfirmar={alternando.ativo ? 'Desativar' : 'Reativar'}
          perigo={alternando.ativo}
          onFechar={() => setAlternando(null)}
          onConfirmar={async () => {
            try { await usuariosRepo.definirSituacao(alternando.uid, !alternando.ativo); } catch (e) { setAviso(''); alert(e.message); }
            setAlternando(null);
            carregar();
          }}
        />
      )}
    </>
  );
}

// Janela de novo/editar usuário. `inicial` ausente = criar. E-mail só pode ser definido na criação.
function FormUsuario({ inicial, proprio, onSalvo, onFechar }) {
  const [d, setD] = useState({ nome: inicial?.nome || '', email: inicial?.email || '', perfil: inicial?.perfil || '' });
  const [erros, setErros] = useState({});
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value });

  // Valida, chama o repositório e devolve uma mensagem de sucesso. Na criação (Firebase), a mensagem
  // inclui o link para o novo usuário definir a própria senha (o admin nunca vê a senha — P12).
  async function salvar(e) {
    e.preventDefault();
    const er = {};
    if (!d.nome.trim()) er.nome = 'Informe o nome.';
    if (!inicial && !/^\S+@\S+\.\S+$/.test(d.email)) er.email = 'Informe um e-mail válido.';
    if (!PERFIS[d.perfil]) er.perfil = 'Selecione o perfil.';
    setErros(er);
    if (Object.keys(er).length) return;
    setEnviando(true);
    setErro('');
    try {
      if (inicial) {
        await usuariosRepo.atualizar(inicial.uid, { nome: d.nome.trim(), perfil: d.perfil });
        onSalvo('Usuário atualizado.');
      } else {
        const r = await usuariosRepo.criar({ nome: d.nome.trim(), email: d.email.trim(), perfil: d.perfil });
        onSalvo(
          MODO_DEMO
            ? 'Usuário criado (modo demonstração: senha demo123).'
            : `Usuário criado. Envie este link para o usuário definir a senha: ${r.linkDefinirSenha}`,
        );
      }
    } catch (err) {
      setErro(err.message);
      setEnviando(false);
    }
  }

  return (
    <Modal titulo={inicial ? 'Editar usuário' : 'Novo usuário'} onFechar={onFechar}>
      <form onSubmit={salvar} noValidate>
        {erro && <div className="erro-geral">{erro}</div>}
        <Campo rotulo="Nome" erro={erros.nome}><input value={d.nome} onChange={set('nome')} /></Campo>
        <Campo rotulo="E-mail" erro={erros.email}><input type="email" value={d.email} onChange={set('email')} disabled={Boolean(inicial)} /></Campo>
        <Campo rotulo="Perfil de acesso" erro={erros.perfil}>
          <select value={d.perfil} onChange={set('perfil')} disabled={proprio}>
            <option value="">Selecione…</option>
            {Object.entries(PERFIS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Campo>
        <div className="modal-acoes">
          <button type="button" onClick={onFechar}>Cancelar</button>
          <button type="submit" className="primario" disabled={enviando}>{enviando ? 'Salvando…' : 'Salvar'}</button>
        </div>
      </form>
    </Modal>
  );
}
