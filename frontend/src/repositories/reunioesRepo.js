/**
 * REPOSITÓRIO DE REUNIÕES
 * -----------------------
 * Guarda as reuniões (coletivas e individuais) criadas pelo coordenador.
 * Os lançamentos de horas gerados por uma reunião ficam no repositório de lançamentos.
 */
import { ler, gravar } from './storage.js';

const CHAVE = 'reunioes';

export const reunioesRepo = {
  /** Retorna todas as reuniões (sem filtro de visibilidade; quem filtra é o domínio). */
  listar: () => ler(CHAVE, []),
  /** Busca uma reunião pelo id (ou null). */
  obter(id) {
    return this.listar().find((r) => r.id === id) ?? null;
  },
  /** Exclui a reunião. (As horas atribuídas são removidas à parte, em lancamentosRepo.removerDeReuniao.) */
  remover(id) {
    gravar(CHAVE, this.listar().filter((r) => r.id !== id));
  },
  /** Insere ou atualiza uma reunião (mesmo id). */
  salvar(reuniao) {
    const todas = this.listar();
    const i = todas.findIndex((r) => r.id === reuniao.id);
    if (i >= 0) todas[i] = reuniao;
    else todas.push(reuniao);
    gravar(CHAVE, todas);
    return reuniao;
  },
};
