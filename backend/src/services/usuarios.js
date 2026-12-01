/**
 * SERVIÇO DE USUÁRIOS
 * -------------------
 * Lógica que conversa com o Firebase Authentication (via Admin SDK). O perfil de cada pessoa é
 * guardado como "custom claim" (`perfil`) no próprio login, o que o torna verificável no servidor
 * e disponível em qualquer dispositivo. Não conhece HTTP (isso é papel dos controladores).
 */
import { auth } from '../config/firebaseAdmin.js';

// Converte um usuário do Firebase no formato usado pelo front-end.
const paraUsuario = (u) => ({
  uid: u.uid,
  nome: u.displayName || u.email,
  email: u.email,
  perfil: u.customClaims?.perfil ?? null,
  ativo: !u.disabled,
});

// Lista todos os usuários (o Firebase entrega no máximo 1000 por vez, então repete até acabar as páginas).
export async function listar() {
  const usuarios = [];
  let token;
  do {
    const r = await auth.listUsers(1000, token);
    usuarios.push(...r.users.map(paraUsuario));
    token = r.pageToken;
  } while (token);
  return usuarios;
}

// P12 (recomendação): a conta é criada sem senha; o admin recebe um link para o usuário definir a senha.
export async function criar({ nome, email, perfil }) {
  const u = await auth.createUser({ email, displayName: nome });
  await auth.setCustomUserClaims(u.uid, { perfil });
  const linkDefinirSenha = await auth.generatePasswordResetLink(email);
  return { usuario: { uid: u.uid, nome, email, perfil, ativo: true }, linkDefinirSenha };
}

// Altera nome e perfil. Revoga as sessões abertas para o novo perfil valer no próximo login.
export async function atualizar(uid, { nome, perfil }) {
  await auth.updateUser(uid, { displayName: nome });
  await auth.setCustomUserClaims(uid, { perfil });
  await auth.revokeRefreshTokens(uid); // força novo login com o perfil atualizado
}

// Desativa ou reativa uma conta. Ao desativar, também derruba as sessões já abertas.
export async function definirSituacao(uid, ativo) {
  await auth.updateUser(uid, { disabled: !ativo });
  if (!ativo) await auth.revokeRefreshTokens(uid);
}
