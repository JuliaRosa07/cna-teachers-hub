/**
 * LANÇAMENTOS DE HORAS (regras de negócio)
 * ----------------------------------------
 * "Lançamento" é o registro unitário de horas de um professor. Serve tanto para
 * horas extras (controle EXTRA) quanto para horas da planilha de média (controle MEDIA).
 * Este arquivo contém, sem depender de React/navegador:
 *   - validação do formulário de atividade;
 *   - criação e atualização de lançamentos (cálculo da duração e do controle);
 *   - consultas/somas: extras por MÊS e média por SEMESTRE.
 * Totais NUNCA são armazenados: são sempre recalculados a partir dos lançamentos,
 * para não ficarem desatualizados após edições.
 */
import { CATEGORIAS, controleDaCategoria } from './categorias.js';
import { calcularDuracaoMinutos, mesDe, semestreDe } from './horas.js';

/** Gera um identificador único (UUID); usa um plano B simples se o navegador não suportar. */
export const novoId = () =>
  globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;

/**
 * Valida o formulário de atividade (RN01, RN03, RN07, RN09).
 * categoriaTravada: usado quando o RH edita um lançamento gerado por reunião.
 */
export function validarAtividade(d, { categoriaTravada = false } = {}) {
  const erros = {};
  const cat = CATEGORIAS[d.categoria];
  if (!cat || (!categoriaTravada && !cat.lancavelPeloProfessor)) erros.categoria = 'Selecione uma categoria.';
  if (cat?.exigeEspecificacao && !d.especificacao?.trim()) erros.especificacao = 'Especifique a atividade.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.data || '')) erros.data = 'Informe a data.';
  if (!d.horaEntrada) erros.horaEntrada = 'Informe o horário de entrada.';
  if (!d.horaSaida) erros.horaSaida = 'Informe o horário de saída.';
  if (d.horaEntrada && d.horaSaida && calcularDuracaoMinutos(d.horaEntrada, d.horaSaida) === null) {
    erros.horaSaida = 'A saída deve ser posterior à entrada.';
  }
  return erros;
}

/** Cria um lançamento feito pelo professor (RN06: o controle é derivado da categoria). */
export function criarLancamento(d, usuario) {
  return {
    id: novoId(),
    professorId: usuario.uid,
    categoria: d.categoria,
    controle: controleDaCategoria(d.categoria),
    especificacao: CATEGORIAS[d.categoria].exigeEspecificacao ? d.especificacao.trim() : null,
    data: d.data,
    mesReferencia: mesDe(d.data),
    horaEntrada: d.horaEntrada,
    horaSaida: d.horaSaida,
    duracaoMinutos: calcularDuracaoMinutos(d.horaEntrada, d.horaSaida),
    observacao: d.observacao?.trim() || null,
    origem: 'PROFESSOR',
    reuniaoId: null,
    criadoPor: usuario.uid,
    criadoEm: new Date().toISOString(),
    atualizadoPor: null,
    atualizadoPorPerfil: null,
    atualizadoEm: null,
  };
}

/** Atualiza um lançamento, recalculando duração e controle (RN19 — auditoria). */
export function atualizarLancamento(atual, d, usuario) {
  const doProfessor = atual.origem === 'PROFESSOR';
  const categoria = doProfessor ? d.categoria : atual.categoria;
  const duracao = calcularDuracaoMinutos(d.horaEntrada, d.horaSaida);
  return {
    ...atual,
    categoria,
    controle: controleDaCategoria(categoria),
    especificacao: CATEGORIAS[categoria]?.exigeEspecificacao ? d.especificacao?.trim() || null : null,
    data: d.data,
    mesReferencia: doProfessor ? mesDe(d.data) : atual.mesReferencia,
    horaEntrada: d.horaEntrada,
    horaSaida: d.horaSaida,
    duracaoMinutos: duracao,
    observacao: d.observacao?.trim() || null,
    atualizadoPor: usuario.uid,
    atualizadoPorPerfil: usuario.perfil,
    atualizadoEm: new Date().toISOString(),
  };
}

// Ordena lançamentos cronologicamente (data e depois horário de entrada).
const porDataHora = (a, b) => a.data.localeCompare(b.data) || a.horaEntrada.localeCompare(b.horaEntrada);
// Soma a duração (em minutos) de uma lista de lançamentos.
const somaMin = (ls) => ls.reduce((s, l) => s + l.duracaoMinutos, 0);

/** Folha de ponto mensal: SOMENTE horas extras (RN05/RN06). */
export const extrasDoProfessorNoMes = (lancamentos, professorId, mes) =>
  lancamentos.filter((l) => l.professorId === professorId && l.controle === 'EXTRA' && l.mesReferencia === mes).sort(porDataHora);

/** Planilha de média: contabilizada por SEMESTRE (RN05/RN29). */
export const mediaDoProfessorNoSemestre = (lancamentos, professorId, semestre) =>
  lancamentos.filter((l) => l.professorId === professorId && l.controle === 'MEDIA' && semestreDe(l.mesReferencia) === semestre).sort(porDataHora);

// Atalhos: total (em minutos) de extras de um mês / de média de um semestre.
export const totalExtraDoMes =(lancamentos, professorId, mes) => somaMin(extrasDoProfessorNoMes(lancamentos, professorId, mes));
export const totalMediaDoSemestre = (lancamentos, professorId, semestre) => somaMin(mediaDoProfessorNoSemestre(lancamentos, professorId, semestre));
export const somaMinutos = somaMin;
