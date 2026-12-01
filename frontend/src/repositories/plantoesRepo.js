/**
 * REPOSITÓRIO DE PLANTÕES (dados de demonstração)
 * -----------------------------------------------
 * Nesta versão os plantões de dúvidas NÃO são cadastrados pelo sistema: usam dados de exemplo
 * vindos de `data/seedPlantoes.json` (professores, horários e alunos agendados).
 * O seed é copiado para o localStorage na primeira abertura e sempre que o campo "versao"
 * do JSON mudar (assim, atualizar os dados de exemplo substitui os antigos do navegador).
 */
import seed from '../data/seedPlantoes.json';
import { ler, gravar, SCHEMA_VERSION } from './storage.js';

// RN25 — dados de demonstração (não são alunos reais). Também usada pelo botão "Restaurar" do admin.
export function restaurarDadosDemonstracao() {
  gravar('plantoes', seed.plantoes);
  gravar('agendamentos', seed.agendamentos);
  gravar('meta', { schemaVersion: SCHEMA_VERSION, seedVersao: seed.versao, seedPlantoesCarregadoEm: new Date().toISOString() });
}

// Recarrega o seed na primeira execução ou quando a versão dos dados de demonstração muda.
export function garantirSeed() {
  if (ler('meta', null)?.seedVersao !== seed.versao) restaurarDadosDemonstracao();
}

// Somente leitura: blocos de plantão (professor + dia + horário) e atendimentos (aluno + status).
export const plantoesRepo = {
  listarPlantoes: () => ler('plantoes', []),
  listarAgendamentos: () => ler('agendamentos', []),
};
