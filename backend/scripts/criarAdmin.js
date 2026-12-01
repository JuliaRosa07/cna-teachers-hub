// SCRIPT DE PRIMEIRO ADMINISTRADOR (executado uma única vez, manualmente).
// Como não existe cadastro público, alguém precisa ser o primeiro admin: este script define o perfil
// "admin" para uma conta que JÁ existe no Firebase Authentication. Os demais usuários são cadastrados
// depois, pela tela de administração.
// Uso: npm run criar-admin -- email@exemplo.com
// (Crie antes a conta no Console do Firebase > Authentication > Usuários.)
import { auth } from '../src/config/firebaseAdmin.js';

const email = process.argv[2];
if (!email) {
  console.error('Informe o e-mail: npm run criar-admin -- email@exemplo.com');
  process.exit(1);
}

const u = await auth.getUserByEmail(email);
await auth.setCustomUserClaims(u.uid, { perfil: 'admin' });
await auth.revokeRefreshTokens(u.uid);
console.log(`Perfil "admin" definido para ${email}. Faça login novamente.`);
