/**
 * CATEGORIAS DE ATIVIDADE E PERFIS
 * --------------------------------
 * Catálogo fixo (não é editável pelo usuário) com todas as categorias de horas do sistema.
 * Cada categoria pertence a UM de dois controles independentes (RN05/RN06):
 *   - EXTRA: horas extras mensais  -> aparecem na Folha de ponto (mensal)
 *   - MEDIA: planilha de média     -> aparecem na Planilha de média (semestral)
 * Campos:
 *   - lancavelPeloProfessor: se aparece no formulário "Adicionar atividade extra" (RN07).
 *     Reuniões coletivas/individuais só são lançadas pelo coordenador.
 *   - exigeEspecificacao: se obriga o campo "Especifique a atividade" (RN09, só "Outros").
 */
export const CATEGORIAS = {
  PLANTAO_DUVIDAS: { rotulo: 'Plantão de dúvidas', controle: 'EXTRA', lancavelPeloProfessor: true, exigeEspecificacao: false },
  EVENTO_TEMATICO: { rotulo: 'Eventos temáticos', controle: 'EXTRA', lancavelPeloProfessor: true, exigeEspecificacao: false },
  OUTROS: { rotulo: 'Outros', controle: 'EXTRA', lancavelPeloProfessor: true, exigeEspecificacao: true },
  REUNIAO_PAIS: { rotulo: 'Reunião de pais', controle: 'MEDIA', lancavelPeloProfessor: true, exigeEspecificacao: false },
  REUNIAO_COLETIVA: { rotulo: 'Reunião pedagógica coletiva', controle: 'MEDIA', lancavelPeloProfessor: false, exigeEspecificacao: false },
  REUNIAO_INDIVIDUAL: { rotulo: 'Reunião individual', controle: 'MEDIA', lancavelPeloProfessor: false, exigeEspecificacao: false },
};

// Lista (em array) apenas das categorias que o professor pode escolher no formulário.
export const CATEGORIAS_DO_PROFESSOR = Object.entries(CATEGORIAS)
  .filter(([, c]) => c.lancavelPeloProfessor)
  .map(([codigo, c]) => ({ codigo, ...c }));

// Dado o código de uma categoria, devolve em qual controle ela entra: 'EXTRA' ou 'MEDIA' (RN06).
export const controleDaCategoria = (codigo) => CATEGORIAS[codigo]?.controle ?? null;
// Texto amigável da categoria para exibir em telas e exportações.
export const rotuloCategoria = (codigo) => CATEGORIAS[codigo]?.rotulo ?? codigo;

// Perfis de acesso (RN20). Cada usuário possui exatamente um. Chave = valor guardado no Firebase.
export const PERFIS = {
  professor: 'Professor',
  coordenador: 'Coordenador',
  rh: 'RH/Contabilidade',
  admin: 'Administrador',
};
