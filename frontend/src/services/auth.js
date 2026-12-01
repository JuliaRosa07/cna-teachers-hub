// Fachada de autenticação.
//  - Firebase configurado  -> Firebase Authentication (real). O perfil vem do custom claim "perfil".
//  - Sem configuração      -> MODO DEMONSTRAÇÃO LOCAL: autenticação SIMULADA, sem segurança real.
//    Existe apenas para desenvolvimento/apresentação sem projeto Firebase e é sinalizada na interface.
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { FIREBASE_CONFIGURADO, firebaseAuth } from './firebase.js';
import { ler, gravar, remover } from '../repositories/storage.js';

// true quando o Firebase não está configurado (autenticação simulada, sem segurança real).
export const MODO_DEMO = !FIREBASE_CONFIGURADO;
export const SENHA_DEMO = 'demo123'; // senha única das contas do modo demonstração

// Contas de exemplo do modo demonstração (um usuário de cada perfil + três professores).
export const USUARIOS_DEMO = [
  { uid: 'demo-admin', nome: 'Admin Demo', email: 'admin@demo.cna', perfil: 'admin', ativo: true },
  { uid: 'demo-coord', nome: 'Coordenador Demo', email: 'coord@demo.cna', perfil: 'coordenador', ativo: true },
  { uid: 'demo-rh', nome: 'RH Demo', email: 'rh@demo.cna', perfil: 'rh', ativo: true },
  { uid: 'demo-julia', nome: 'Teacher Júlia', email: 'julia@demo.cna', perfil: 'professor', ativo: true },
  { uid: 'demo-bianca', nome: 'Teacher Bianca', email: 'bianca@demo.cna', perfil: 'professor', ativo: true },
  { uid: 'demo-kevin', nome: 'Teacher Kevin', email: 'kevin@demo.cna', perfil: 'professor', ativo: true },
];

// Lê a lista de usuários do modo demo; na primeira vez, grava a lista de exemplo.
export const usuariosDemo = () => {
  const salvos = ler('demoUsuarios', null);
  if (salvos) return salvos;
  gravar('demoUsuarios', USUARIOS_DEMO);
  return USUARIOS_DEMO;
};

// No modo demo, quem "escuta" a sessão é registrado aqui e avisado quando alguém entra/sai.
const ouvintesDemo = new Set();
const notificarDemo = () => {
  const uid = ler('demoSessao', null);
  const u = usuariosDemo().find((x) => x.uid === uid && x.ativo);
  ouvintesDemo.forEach((cb) => cb(u ? { uid: u.uid, nome: u.nome, email: u.email, perfil: u.perfil } : null));
};

/**
 * Avisa `callback` com o usuário logado ({ uid, nome, email, perfil }) ou null, agora e a cada
 * mudança. No Firebase, o perfil vem do "custom claim" gravado no token do usuário.
 * Retorna uma função para parar de observar. Também é o que mantém a sessão ao recarregar a página.
 */
export function observarSessao(callback) {
  if (MODO_DEMO) {
    ouvintesDemo.add(callback);
    notificarDemo();
    return () => ouvintesDemo.delete(callback);
  }
  return onAuthStateChanged(firebaseAuth, async (u) => {
    if (!u) return callback(null);
    const token = await u.getIdTokenResult();
    callback({ uid: u.uid, nome: u.displayName || u.email, email: u.email, perfil: token.claims.perfil ?? null });
  });
}

/** Login com e-mail e senha (RF01). Lança Error com mensagem genérica se as credenciais forem inválidas. */
export async function entrar(email, senha) {
  if (MODO_DEMO) {
    const u = usuariosDemo().find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u || senha !== SENHA_DEMO) throw new Error('E-mail ou senha incorretos.');
    if (!u.ativo) throw new Error('Conta desativada. Procure o administrador.');
    gravar('demoSessao', u.uid);
    notificarDemo();
    return;
  }
  try {
    await signInWithEmailAndPassword(firebaseAuth, email.trim(), senha);
  } catch (e) {
    if (e.code === 'auth/user-disabled') throw new Error('Conta desativada. Procure o administrador.');
    throw new Error('E-mail ou senha incorretos.');
  }
}

/** Encerra a sessão (RF12). */
export async function sair() {
  if (MODO_DEMO) {
    remover('demoSessao');
    notificarDemo();
    return;
  }
  await signOut(firebaseAuth);
}

/** Resposta neutra: nunca revela se o e-mail existe. */
export async function recuperarSenha(email) {
  if (MODO_DEMO) return;
  try {
    await sendPasswordResetEmail(firebaseAuth, email.trim());
  } catch {
    /* resposta neutra */
  }
}

/** Token de identidade do usuário logado; é enviado à API para ela saber quem está chamando. */
export async function obterIdToken() {
  return firebaseAuth?.currentUser ? firebaseAuth.currentUser.getIdToken() : null;
}
