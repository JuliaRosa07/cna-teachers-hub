import { MODO_DEMO, usuariosDemo } from '../services/auth.js';
import { api } from '../services/apiClient.js';
import { gravar } from './storage.js';
import { novoId } from '../domain/lancamentos.js';

/**
 * REPOSITÓRIO DE USUÁRIOS
 * -----------------------
 * Esconde de onde vêm os usuários:
 *   - Firebase configurado -> API Express (que usa o Firebase Admin SDK);
 *   - Modo demonstração     -> lista guardada no localStorage.
 * As telas (Admin, Coordenador, RH) só chamam estes métodos e não sabem qual modo está ativo.
 * Todos os métodos são assíncronos porque, no modo Firebase, dependem de rede.
 */
export const usuariosRepo = {
  /** Lista todos os usuários (a API só devolve professores para coordenador e RH). */
  async listar() {
    if (MODO_DEMO) return usuariosDemo();
    return (await api('/api/usuarios')).usuarios;
  },

  /** Somente professores — usada em presença de reuniões, relatórios e seleção de destinatário. */
  async listarProfessores() {
    const todos = await this.listar();
    return todos.filter((u) => u.perfil === 'professor');
  },

  /** Cria uma conta (RF02). No Firebase devolve também `linkDefinirSenha` para o novo usuário criar a senha. */
  async criar({ nome, email, perfil }) {
    if (MODO_DEMO) {
      const todos = usuariosDemo();
      if (todos.some((u) => u.email.toLowerCase() === email.toLowerCase())) throw new Error('E-mail já cadastrado.');
      const novo = { uid: `demo-${novoId()}`, nome, email, perfil, ativo: true };
      gravar('demoUsuarios', [...todos, novo]);
      return { usuario: novo };
    }
    return api('/api/usuarios', { metodo: 'POST', corpo: { nome, email, perfil } });
  },

  /** Altera nome e perfil de uma conta existente. */
  async atualizar(uid, { nome, perfil }) {
    if (MODO_DEMO) {
      gravar('demoUsuarios', usuariosDemo().map((u) => (u.uid === uid ? { ...u, nome, perfil } : u)));
      return;
    }
    await api(`/api/usuarios/${uid}`, { metodo: 'PATCH', corpo: { nome, perfil } });
  },

  /** Desativa (ativo=false) ou reativa uma conta. Não há exclusão para preservar o histórico. */
  async definirSituacao(uid, ativo) {
    if (MODO_DEMO) {
      gravar('demoUsuarios', usuariosDemo().map((u) => (u.uid === uid ? { ...u, ativo } : u)));
      return;
    }
    await api(`/api/usuarios/${uid}/situacao`, { metodo: 'PATCH', corpo: { ativo } });
  },
};
