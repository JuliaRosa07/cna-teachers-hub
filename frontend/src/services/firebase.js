/**
 * INICIALIZAÇÃO DO FIREBASE
 * -------------------------
 * Lê as credenciais públicas do app Web (arquivo frontend/.env, variáveis VITE_FIREBASE_*)
 * e cria a conexão com o Firebase Authentication.
 * Se as variáveis estiverem vazias, FIREBASE_CONFIGURADO fica false e o sistema usa o
 * "modo demonstração local" (ver services/auth.js).
 */
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const cfg = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// true somente se as três variáveis essenciais foram preenchidas.
export const FIREBASE_CONFIGURADO = Boolean(cfg.apiKey && cfg.projectId && cfg.appId);

// Objeto de autenticação do Firebase (null no modo demonstração).
export const firebaseAuth = FIREBASE_CONFIGURADO ? getAuth(initializeApp(cfg)) : null;
