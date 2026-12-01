/**
 * TESTES DAS REGRAS DE NEGÓCIO
 * ----------------------------
 * Verificam a camada `domain/` (cálculo de horas, separação extras × média, semestres,
 * reuniões sem duplicidade, visibilidade e permissões). Os nomes "CTxx" correspondem aos
 * cenários de teste do documento de planejamento. Rodar com: `npm test` (dentro de /frontend).
 */
import { describe, it, expect } from 'vitest';
import { calcularDuracaoMinutos, minutosParaDecimal, formatarHoras, deslocarMes, semestreDe, deslocarSemestre, nomeSemestre } from './horas.js';
import { controleDaCategoria } from './categorias.js';
import {
  validarAtividade, criarLancamento, atualizarLancamento, totalExtraDoMes, totalMediaDoSemestre, extrasDoProfessorNoMes,
} from './lancamentos.js';
import { separarAtribuiveis, gerarLancamentosDaReuniao, reuniaoVisivelPara, criarReuniao } from './reunioes.js';
import { podeEditarLancamento, podeExcluirLancamento } from './permissoes.js';

// Dados de apoio: um professor e um formulário de atividade válido (plantão 18:00–20:30).
const prof = { uid: 'p1', perfil: 'professor' };
const base = { categoria: 'PLANTAO_DUVIDAS', data: '2026-12-07', horaEntrada: '18:00', horaSaida: '20:30' };

describe('horas', () => {
  it('CT05: 18:00–20:30 = 150 min = 2,5 h', () => {
    expect(calcularDuracaoMinutos('18:00', '20:30')).toBe(150);
    expect(minutosParaDecimal(150)).toBe(2.5);
    expect(formatarHoras(150)).toContain('2,50');
  });
  it('CT07: saída antes da entrada é inválida', () => {
    expect(calcularDuracaoMinutos('20:00', '18:00')).toBeNull();
    expect(calcularDuracaoMinutos('18:00', '18:00')).toBeNull();
  });
  it('CT23: soma em minutos antes de arredondar (3 x 20 min = 1,00 h)', () => {
    expect(minutosParaDecimal(20 * 3)).toBe(1);
  });
  it('desloca meses atravessando o ano', () => {
    expect(deslocarMes('2026-12', 1)).toBe('2027-01');
    expect(deslocarMes('2026-01', -1)).toBe('2025-12');
  });
  it('semestres: jan–jun = S1, jul–dez = S2, e navegação entre anos', () => {
    expect(semestreDe('2026-06')).toBe('2026-S1');
    expect(semestreDe('2026-07')).toBe('2026-S2');
    expect(deslocarSemestre('2026-S2', 1)).toBe('2027-S1');
    expect(deslocarSemestre('2026-S1', -1)).toBe('2025-S2');
    expect(nomeSemestre('2026-S2')).toBe('2º semestre de 2026');
  });
});

describe('lançamentos', () => {
  it('CT06: reunião de pais vai para a média', () => {
    expect(controleDaCategoria('REUNIAO_PAIS')).toBe('MEDIA');
    expect(controleDaCategoria('PLANTAO_DUVIDAS')).toBe('EXTRA');
    const ls = [
      criarLancamento(base, prof),
      criarLancamento({ ...base, categoria: 'REUNIAO_PAIS', horaEntrada: '19:00', horaSaida: '20:00' }, prof),
    ];
    expect(totalExtraDoMes(ls, 'p1', '2026-12')).toBe(150);
    expect(totalMediaDoSemestre(ls, 'p1', '2026-S2')).toBe(60);
    expect(extrasDoProfessorNoMes(ls, 'p1', '2026-12')).toHaveLength(1); // folha mensal não lista a média
  });
  it('média é por semestre: dez/2026 (2º sem) não entra no 1º sem', () => {
    const ls = [criarLancamento({ ...base, categoria: 'REUNIAO_PAIS' }, prof)];
    expect(totalMediaDoSemestre(ls, 'p1', '2026-S1')).toBe(0);
    expect(totalMediaDoSemestre(ls, 'p1', '2026-S2')).toBe(150);
  });
  it('CT08: "Outros" exige especificação', () => {
    expect(validarAtividade({ ...base, categoria: 'OUTROS' }).especificacao).toBeTruthy();
    expect(validarAtividade({ ...base, categoria: 'OUTROS', especificacao: 'Feira' })).toEqual({});
  });
  it('professor não pode lançar reunião coletiva pelo formulário', () => {
    expect(validarAtividade({ ...base, categoria: 'REUNIAO_COLETIVA' }).categoria).toBeTruthy();
  });
  it('CT09: editar a categoria muda o controle', () => {
    const l = criarLancamento({ ...base, categoria: 'EVENTO_TEMATICO' }, prof);
    const e = atualizarLancamento(l, { ...base, categoria: 'REUNIAO_PAIS' }, prof);
    expect(e.controle).toBe('MEDIA');
    expect(e.atualizadoPor).toBe('p1');
  });
});

describe('reuniões', () => {
  const coord = { uid: 'c1', perfil: 'coordenador' };
  const r = criarReuniao(
    { modalidade: 'COLETIVA', titulo: 'Reunião', data: '2026-12-12', horaEntrada: '09:00', horaSaida: '11:00', mesReferencia: '2026-12' },
    coord,
  );
  it('CT10/CT11: atribui aos presentes e impede duplicidade', () => {
    const ls = gerarLancamentosDaReuniao(r, ['a', 'b', 'c'], 120, coord);
    expect(ls).toHaveLength(3);
    expect(ls.every((l) => l.controle === 'MEDIA' && l.reuniaoId === r.id)).toBe(true);
    const { novos, jaAtribuidos } = separarAtribuiveis(r, ls, ['a', 'b', 'c', 'd']);
    expect(novos).toEqual(['d']);
    expect(jaAtribuidos).toEqual(['a', 'b', 'c']);
  });
  it('CT13: reunião individual só é visível ao destinatário e ao coordenador', () => {
    const ind = { ...r, modalidade: 'INDIVIDUAL', professorDestinatarioId: 'bianca' };
    expect(reuniaoVisivelPara(ind, { uid: 'bianca', perfil: 'professor' })).toBe(true);
    expect(reuniaoVisivelPara(ind, { uid: 'kevin', perfil: 'professor' })).toBe(false);
    expect(reuniaoVisivelPara(ind, coord)).toBe(true);
    expect(reuniaoVisivelPara(r, { uid: 'kevin', perfil: 'professor' })).toBe(true);
  });
});

describe('permissões', () => {
  const l = criarLancamento(base, prof);
  it('professor edita/exclui apenas o próprio; RH só edita', () => {
    expect(podeEditarLancamento(prof, l)).toBe(true);
    expect(podeEditarLancamento({ uid: 'x', perfil: 'professor' }, l)).toBe(false);
    expect(podeEditarLancamento({ uid: 'h', perfil: 'rh' }, l)).toBe(true);
    expect(podeExcluirLancamento({ uid: 'h', perfil: 'rh' }, l)).toBe(false);
  });
  it('CT24: lançamento gerado por reunião não é editável pelo professor', () => {
    expect(podeEditarLancamento(prof, { ...l, origem: 'REUNIAO' })).toBe(false);
  });
});
