/**
 * HORAS, MESES E SEMESTRES
 * ------------------------
 * Funções puras (sem React, sem navegador) para:
 *   - calcular a duração entre entrada e saída (RN01) e converter para horas decimais (RN02);
 *   - formatar horas e datas em português;
 *   - navegar entre meses e semestres (formatos 'AAAA-MM' e 'AAAA-S1'/'AAAA-S2').
 * Regra de ouro (RN04): a duração é SEMPRE guardada em minutos inteiros; só viramos
 * decimal na hora de exibir/exportar. Assim, somas não acumulam erro de arredondamento.
 */

/** Converte "HH:mm" em minutos desde 00:00. Retorna null se o texto for inválido. */
export function paraMinutos(hhmm) {
  if (!/^\d{2}:\d{2}$/.test(hhmm || '')) return null;
  const [h, m] = hhmm.split(':').map(Number);
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

/** Retorna minutos entre entrada e saída, ou null se inválido (saída <= entrada). */
export function calcularDuracaoMinutos(entrada, saida) {
  const a = paraMinutos(entrada);
  const b = paraMinutos(saida);
  if (a === null || b === null || b <= a) return null;
  return b - a;
}

/** minutos -> horas decimais com 2 casas (150 -> 2.5). Usado em exibição e exportação (RN02). */
export const minutosParaDecimal = (min) => Math.round((min / 60) * 100) / 100;

/** Formata minutos como texto brasileiro com unidade. Ex.: 150 -> "2,50 h". */
export const formatarHoras = (min) =>
  minutosParaDecimal(min || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' h';

/** Extrai o mês de referência ('AAAA-MM') de uma data ISO ('AAAA-MM-DD') — RN22. */
export const mesDe = (dataISO) => dataISO.slice(0, 7);

/** Data de hoje no fuso local, em 'AAAA-MM-DD' (não usa UTC para não "virar o dia" antes da hora). */
export function hoje() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Mês atual no formato 'AAAA-MM'. */
export const mesAtual = () => mesDe(hoje());

/** Soma `delta` meses (pode ser negativo) a um mês 'AAAA-MM', atravessando virada de ano. */
export function deslocarMes(mes, delta) {
  const [a, m] = mes.split('-').map(Number);
  const d = new Date(a, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** 'AAAA-MM' -> "Dezembro de 2026". */
export function nomeMes(mes) {
  const [a, m] = mes.split('-').map(Number);
  const t = new Date(a, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return t.charAt(0).toUpperCase() + t.slice(1);
}

// Semestre da planilha de média. Premissa [PENDENTE P19]: 1º = jan–jun, 2º = jul–dez.
// Formato: 'AAAA-S1' | 'AAAA-S2'.
export const semestreDe = (mes) => `${mes.slice(0, 4)}-S${Number(mes.slice(5, 7)) <= 6 ? 1 : 2}`;
export const semestreAtual = () => semestreDe(mesAtual());

/** Soma `delta` semestres a 'AAAA-S1'/'AAAA-S2'. Internamente conta semestres como ano*2 + (0|1). */
export function deslocarSemestre(sem, delta) {
  const ano = Number(sem.slice(0, 4));
  const idx = ano * 2 + (sem.endsWith('S2') ? 1 : 0) + delta;
  return `${Math.floor(idx / 2)}-S${(idx % 2) + 1}`;
}

/** 'AAAA-S2' -> "2º semestre de 2026". */
export const nomeSemestre = (sem) => `${sem.endsWith('S2') ? '2º' : '1º'} semestre de ${sem.slice(0, 4)}`;

/** Lista de semestres para seleção: `antes` anteriores ao de referência e `depois` posteriores. */
export const listarSemestres = (ref = semestreAtual(), antes = 5, depois = 1) =>
  Array.from({ length: antes + depois + 1 }, (_, i) => deslocarSemestre(ref, i - antes)).reverse();

/** 'AAAA-MM-DD' -> 'DD/MM/AAAA' (separa pelo texto, sem criar Date, para evitar problemas de fuso). */
export function formatarData(dataISO) {
  if (!dataISO) return '';
  const [a, m, d] = dataISO.split('-');
  return `${d}/${m}/${a}`;
}
