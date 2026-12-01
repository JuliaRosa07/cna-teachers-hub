/**
 * REUNIÕES (regras de negócio)
 * ----------------------------
 * Funções puras usadas pelo coordenador e pelo professor:
 *   - validar/criar/atualizar uma reunião (coletiva ou individual);
 *   - decidir quem enxerga cada reunião (RN14);
 *   - separar professores que já receberam as horas (RN12) dos que ainda podem receber;
 *   - gerar os lançamentos da planilha de média ao atribuir horas (RN11/RN13);
 *   - emitir avisos (não bloqueantes) de frequência acima do habitual (RN17).
 */
import { calcularDuracaoMinutos, mesDe } from './horas.js';
import { novoId } from './lancamentos.js';

// Textos exibidos para cada status/modalidade (as chaves são os valores guardados).
export const STATUS_REUNIAO = { AGENDADA: 'Agendada', REALIZADA: 'Realizada', CANCELADA: 'Cancelada' };
export const MODALIDADES = { COLETIVA: 'Coletiva', INDIVIDUAL: 'Individual' };

/** Valida o formulário de reunião. Retorna um objeto { campo: 'mensagem' } (vazio = válido). */
export function validarReuniao(d) {
  const erros = {};
  if (!d.titulo?.trim()) erros.titulo = 'Informe o título.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.data || '')) erros.data = 'Informe a data.';
  if (calcularDuracaoMinutos(d.horaEntrada, d.horaSaida) === null) erros.horaSaida = 'A saída deve ser posterior à entrada.';
  if (!/^\d{4}-\d{2}$/.test(d.mesReferencia || '')) erros.mesReferencia = 'Informe o mês de referência.';
  if (d.modalidade === 'INDIVIDUAL' && !d.professorDestinatarioId) erros.professorDestinatarioId = 'Selecione o professor.';
  return erros;
}

/** Monta uma nova reunião (status inicial AGENDADA; duração calculada pelos horários). */
export function criarReuniao(d, coordenador) {
  return {
    id: novoId(),
    modalidade: d.modalidade,
    titulo: d.titulo.trim(),
    descricao: d.descricao?.trim() || '',
    data: d.data,
    horaEntrada: d.horaEntrada,
    horaSaida: d.horaSaida,
    duracaoMinutos: calcularDuracaoMinutos(d.horaEntrada, d.horaSaida),
    mesReferencia: d.mesReferencia || mesDe(d.data),
    professorDestinatarioId: d.modalidade === 'INDIVIDUAL' ? d.professorDestinatarioId : null,
    status: 'AGENDADA',
    coordenadorId: coordenador.uid,
    criadoEm: new Date().toISOString(),
    atualizadoEm: null,
  };
}

/**
 * Aplica as edições do coordenador sobre uma reunião existente, mantendo id e status.
 * Atenção: não altera lançamentos já atribuídos (para corrigir, remover e atribuir de novo).
 */
export function atualizarReuniao(atual, d) {
  return {
    ...atual,
    modalidade: d.modalidade,
    titulo: d.titulo.trim(),
    descricao: d.descricao?.trim() || '',
    data: d.data,
    horaEntrada: d.horaEntrada,
    horaSaida: d.horaSaida,
    duracaoMinutos: calcularDuracaoMinutos(d.horaEntrada, d.horaSaida),
    mesReferencia: d.mesReferencia,
    professorDestinatarioId: d.modalidade === 'INDIVIDUAL' ? d.professorDestinatarioId : null,
    atualizadoEm: new Date().toISOString(),
  };
}

/** RN14 — coletiva: todos os professores; individual: só destinatário e coordenador. */
export function reuniaoVisivelPara(reuniao, usuario) {
  if (usuario.perfil === 'coordenador') return true;
  if (usuario.perfil !== 'professor') return false;
  return reuniao.modalidade === 'COLETIVA' || reuniao.professorDestinatarioId === usuario.uid;
}

/** RN12 — separa quem já recebeu as horas desta reunião de quem ainda pode receber. */
export function separarAtribuiveis(reuniao, lancamentos, professorIds) {
  const ja = new Set(lancamentos.filter((l) => l.reuniaoId === reuniao.id).map((l) => l.professorId));
  return {
    novos: professorIds.filter((id) => !ja.has(id)),
    jaAtribuidos: professorIds.filter((id) => ja.has(id)),
  };
}

/** RN11/RN13 — gera os lançamentos da planilha de média. */
export function gerarLancamentosDaReuniao(reuniao, professorIds, duracaoMinutos, coordenador) {
  const categoria = reuniao.modalidade === 'COLETIVA' ? 'REUNIAO_COLETIVA' : 'REUNIAO_INDIVIDUAL';
  return professorIds.map((professorId) => ({
    id: novoId(),
    professorId,
    categoria,
    controle: 'MEDIA',
    especificacao: null,
    data: reuniao.data,
    mesReferencia: reuniao.mesReferencia,
    horaEntrada: reuniao.horaEntrada,
    horaSaida: reuniao.horaSaida,
    duracaoMinutos,
    observacao: reuniao.titulo,
    origem: 'REUNIAO',
    reuniaoId: reuniao.id,
    criadoPor: coordenador.uid,
    criadoEm: new Date().toISOString(),
    atualizadoPor: null,
    atualizadoPorPerfil: null,
    atualizadoEm: null,
  }));
}

/** RN17 (recomendação provisória P01) — apenas avisos, nunca bloqueio. */
export function avisosDeFrequencia(reuniao, reunioes) {
  const avisos = [];
  const mesmas = reunioes.filter(
    (r) => r.id !== reuniao.id && r.status !== 'CANCELADA' && r.mesReferencia === reuniao.mesReferencia && r.modalidade === reuniao.modalidade,
  );
  if (reuniao.modalidade === 'COLETIVA' && mesmas.length >= 1) {
    avisos.push('Já existe outra reunião coletiva neste mês de referência (a frequência habitual é 1 por mês).');
  }
  if (reuniao.modalidade === 'INDIVIDUAL' && mesmas.some((r) => r.professorDestinatarioId === reuniao.professorDestinatarioId)) {
    avisos.push('Este professor já possui reunião individual neste mês de referência (a frequência habitual é 1 por mês).');
  }
  return avisos;
}
