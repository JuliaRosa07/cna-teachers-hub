/**
 * EXPORTAÇÃO DE RELATÓRIOS (PDF e Excel)
 * --------------------------------------
 * Gera os arquivos no próprio navegador (os dados do protótipo residem nele).
 * Quatro exportações públicas (no final do arquivo):
 *   - exportarFolha:      folha de ponto MENSAL de um professor (só horas extras);
 *   - exportarGeral:      relatório geral MENSAL de horas extras de todos (RH);
 *   - exportarMedia:      planilha de média SEMESTRAL de um professor;
 *   - exportarMediaGeral: planilha de média SEMESTRAL de todos (RH).
 * Regra RN05/RN29: extras (mensal) e média (semestral) nunca aparecem somadas.
 * As bibliotecas jsPDF e ExcelJS são carregadas sob demanda (import dinâmico) para não pesar o início.
 */
import { rotuloCategoria } from '../domain/categorias.js';
import { formatarData, formatarHoras, minutosParaDecimal, nomeMes, nomeSemestre } from '../domain/horas.js';

const XLSX_TIPO = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const descricao = (l) => rotuloCategoria(l.categoria) + (l.especificacao ? ` — ${l.especificacao}` : '');
const soma = (ls) => ls.reduce((s, l) => s + l.duracaoMinutos, 0);
const slug = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase();
const COLUNAS = ['Data', 'Categoria', 'Entrada', 'Saída', 'Horas', 'Observação'];
const linhasDe = (ls) =>
  ls.map((l) => [formatarData(l.data), descricao(l), l.horaEntrada, l.horaSaida, formatarHoras(l.duracaoMinutos), l.observacao || '']);

// Dispara o download de um arquivo (cria um link temporário, clica nele e o remove).
function baixar(blob, nome) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Monta e baixa um PDF simples: título, linhas de subtítulo e uma tabela (com rodapé de total opcional).
async function pdfTabela({ nome, titulo, subtitulos, colunas, linhas, rodape }) {
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(titulo, 14, 16);
  doc.setFontSize(11);
  subtitulos.forEach((s, i) => doc.text(s, 14, 25 + i * 6));
  autoTable(doc, { startY: 25 + subtitulos.length * 6 + 3, head: [colunas], body: linhas, foot: rodape ? [rodape] : undefined });
  doc.save(nome);
}

// Monta e baixa uma planilha Excel equivalente. Horas vão como NÚMERO decimal (formato 0.00) para permitir somas.
async function excelTabela({ nome, planilha, titulo, subtitulos, colunas, linhas, rodape, larguras }) {
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(planilha);
  ws.addRow([titulo]).font = { bold: true, size: 14 };
  subtitulos.forEach((s) => ws.addRow(s));
  ws.addRow([]);
  ws.addRow(colunas).font = { bold: true };
  linhas.forEach((l) => ws.addRow(l));
  if (rodape) ws.addRow(rodape).font = { bold: true };
  ws.columns = larguras.map((width) => ({ width }));
  ws.eachRow((r) => r.eachCell((c) => { if (typeof c.value === 'number') c.numFmt = '0.00'; }));
  baixar(new Blob([await wb.xlsx.writeBuffer()], { type: XLSX_TIPO }), nome);
}

// Escolhe o gerador conforme o formato pedido ('pdf' ou 'xlsx'); `ext` dá a extensão do arquivo.
const executar = (formato, pdf, xlsx) => (formato === 'pdf' ? pdfTabela(pdf) : excelTabela(xlsx));
const ext = (f) => (f === 'pdf' ? 'pdf' : 'xlsx');

/** Folha de ponto mensal de um professor — recebe apenas lançamentos EXTRA. */
export function exportarFolha({ formato, professor, mes, lancamentos }) {
  const extras = lancamentos.filter((l) => l.controle === 'EXTRA');
  const comum = {
    nome: `folha-de-ponto-${slug(professor.nome)}-${mes}.${ext(formato)}`,
    titulo: 'CNA Teachers Hub — Folha de ponto (horas extras)',
    colunas: COLUNAS,
  };
  return executar(
    formato,
    { ...comum, subtitulos: [`Professor: ${professor.nome}`, `Mês de referência: ${nomeMes(mes)}`], linhas: linhasDe(extras), rodape: ['', '', '', 'Total', formatarHoras(soma(extras)), ''] },
    {
      ...comum, planilha: 'Folha de ponto',
      subtitulos: [['Professor', professor.nome], ['Mês de referência', nomeMes(mes)]],
      linhas: extras.map((l) => [formatarData(l.data), descricao(l), l.horaEntrada, l.horaSaida, minutosParaDecimal(l.duracaoMinutos), l.observacao || '']),
      rodape: ['', '', '', 'Total', minutosParaDecimal(soma(extras)), ''], larguras: [12, 38, 10, 10, 12, 40],
    },
  );
}

/** Relatório geral mensal de horas extras. linhas: [{ nome, extraMin }] */
export function exportarGeral({ formato, mes, linhas }) {
  const total = linhas.reduce((s, l) => s + l.extraMin, 0);
  const comum = { nome: `relatorio-geral-horas-extras-${mes}.${ext(formato)}`, titulo: 'CNA Teachers Hub — Relatório geral de horas extras' };
  return executar(
    formato,
    { ...comum, subtitulos: [`Mês de referência: ${nomeMes(mes)}`], colunas: ['Professor', 'Horas extras mensais'], linhas: linhas.map((l) => [l.nome, formatarHoras(l.extraMin)]), rodape: ['Total', formatarHoras(total)] },
    {
      ...comum, planilha: 'Horas extras', subtitulos: [['Mês de referência', nomeMes(mes)]],
      colunas: ['Professor', 'Horas extras mensais (decimal)'], linhas: linhas.map((l) => [l.nome, minutosParaDecimal(l.extraMin)]),
      rodape: ['Total', minutosParaDecimal(total)], larguras: [34, 30],
    },
  );
}

/** Planilha de média semestral de um professor. */
export function exportarMedia({ formato, professor, semestre, lancamentos }) {
  const media = lancamentos.filter((l) => l.controle === 'MEDIA');
  const comum = {
    nome: `planilha-de-media-${slug(professor.nome)}-${semestre}.${ext(formato)}`,
    titulo: 'CNA Teachers Hub — Planilha de média',
    colunas: COLUNAS,
  };
  return executar(
    formato,
    { ...comum, subtitulos: [`Professor: ${professor.nome}`, `Período: ${nomeSemestre(semestre)}`], linhas: linhasDe(media), rodape: ['', '', '', 'Total', formatarHoras(soma(media)), ''] },
    {
      ...comum, planilha: 'Planilha de média',
      subtitulos: [['Professor', professor.nome], ['Período', nomeSemestre(semestre)]],
      linhas: media.map((l) => [formatarData(l.data), descricao(l), l.horaEntrada, l.horaSaida, minutosParaDecimal(l.duracaoMinutos), l.observacao || '']),
      rodape: ['', '', '', 'Total', minutosParaDecimal(soma(media)), ''], larguras: [12, 38, 10, 10, 12, 40],
    },
  );
}

/** Planilha de média semestral de todos. linhas: [{ nome, col, ind, pais }] (minutos) */
export function exportarMediaGeral({ formato, semestre, linhas }) {
  const t = (k) => linhas.reduce((s, l) => s + l[k], 0);
  const tot = (l) => l.col + l.ind + l.pais;
  const colunas = ['Professor', 'Reuniões coletivas', 'Reuniões individuais', 'Reuniões de pais', 'Total da média'];
  const comum = { nome: `planilha-de-media-geral-${semestre}.${ext(formato)}`, titulo: 'CNA Teachers Hub — Planilha de média (geral)', colunas };
  return executar(
    formato,
    {
      ...comum, subtitulos: [`Período: ${nomeSemestre(semestre)}`],
      linhas: linhas.map((l) => [l.nome, formatarHoras(l.col), formatarHoras(l.ind), formatarHoras(l.pais), formatarHoras(tot(l))]),
      rodape: ['Total', formatarHoras(t('col')), formatarHoras(t('ind')), formatarHoras(t('pais')), formatarHoras(t('col') + t('ind') + t('pais'))],
    },
    {
      ...comum, planilha: 'Planilha de média', subtitulos: [['Período', nomeSemestre(semestre)]],
      linhas: linhas.map((l) => [l.nome, minutosParaDecimal(l.col), minutosParaDecimal(l.ind), minutosParaDecimal(l.pais), minutosParaDecimal(tot(l))]),
      rodape: ['Total', minutosParaDecimal(t('col')), minutosParaDecimal(t('ind')), minutosParaDecimal(t('pais')), minutosParaDecimal(t('col') + t('ind') + t('pais'))],
      larguras: [34, 20, 22, 18, 18],
    },
  );
}
