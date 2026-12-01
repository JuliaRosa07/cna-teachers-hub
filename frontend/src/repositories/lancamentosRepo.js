/**
 * REPOSITÓRIO DE LANÇAMENTOS
 * --------------------------
 * Guarda todos os lançamentos de horas (extras e média) de todos os professores deste navegador.
 * As telas usam apenas estes métodos; nunca mexem no localStorage diretamente. Para migrar
 * para um banco, basta reimplementar estes métodos chamando a API.
 * Este repositório NÃO valida regras de negócio (isso fica em `domain/`).
 */
import { ler, gravar } from './storage.js';

const CHAVE = 'lancamentos';

export const lancamentosRepo = {
  /** Retorna todos os lançamentos. */
  listar: () => ler(CHAVE, []),

  /** Insere um lançamento novo ou substitui um existente (mesmo id). */
  salvar(lancamento) {
    const todos = this.listar();
    const i = todos.findIndex((l) => l.id === lancamento.id);
    if (i >= 0) todos[i] = lancamento;
    else todos.push(lancamento);
    gravar(CHAVE, todos);
    return lancamento;
  },

  /** Exclui um lançamento pelo id. */
  remover(id) {
    gravar(CHAVE, this.listar().filter((l) => l.id !== id));
  },

  /** Remove os lançamentos de média gerados por uma reunião (usado ao excluí-la). */
  removerDeReuniao(reuniaoId) {
    gravar(CHAVE, this.listar().filter((l) => l.reuniaoId !== reuniaoId));
  },

  /** RN12 — garante a unicidade (reuniaoId, professorId) também na camada de dados. */
  adicionarDeReuniao(novos) {
    const todos = this.listar();
    const existentes = new Set(todos.filter((l) => l.reuniaoId).map((l) => `${l.reuniaoId}|${l.professorId}`));
    const aceitos = novos.filter((l) => !existentes.has(`${l.reuniaoId}|${l.professorId}`));
    gravar(CHAVE, [...todos, ...aceitos]);
    return aceitos;
  },
};
