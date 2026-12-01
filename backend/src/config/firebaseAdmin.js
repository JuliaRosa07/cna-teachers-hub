/**
 * CONEXÃO COM O FIREBASE ADMIN
 * ----------------------------
 * O Admin SDK tem poderes totais sobre as contas (criar usuários, definir perfis, desativar),
 * por isso só roda no servidor. Exporta `auth`, usado pelos serviços e pelo middleware de autenticação.
 */
import admin from 'firebase-admin';

// Usa a chave de conta de serviço apontada pela variável GOOGLE_APPLICATION_CREDENTIALS (arquivo JSON, nunca versionado).
if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.applicationDefault() });

export const auth = admin.auth();
