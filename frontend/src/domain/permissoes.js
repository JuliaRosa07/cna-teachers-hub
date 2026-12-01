/**
 * PERMISSÕES SOBRE LANÇAMENTOS (RN18, RN19, RN21)
 * -----------------------------------------------
 * Define quem pode editar/excluir cada lançamento e para onde cada perfil vai ao entrar.
 * Observação: no protótipo estas regras só são aplicadas pela interface (os dados ficam
 * no navegador). Em uma versão com banco de dados, devem ser repetidas no servidor.
 */

/** Professor: só os próprios, e só os que ele mesmo lançou. RH: qualquer um. */
export function podeEditarLancamento(usuario, l) {
  if (usuario.perfil === 'rh') return true;
  return usuario.perfil === 'professor' && l.professorId === usuario.uid && l.origem === 'PROFESSOR';
}

// P10: o RH só edita; exclusão fica com o professor dono do registro.
export function podeExcluirLancamento(usuario, l) {
  return usuario.perfil === 'professor' && l.professorId === usuario.uid && l.origem === 'PROFESSOR';
}

// Página inicial de cada perfil: usada no redirecionamento após o login (RF01).
export const ROTA_INICIAL = {
  professor: '/professor',
  coordenador: '/coordenador',
  rh: '/rh',
  admin: '/admin',
};
