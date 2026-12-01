/**
 * MIDDLEWARES (etapas executadas antes dos controladores)
 * -------------------------------------------------------
 *  - autenticar:     confirma QUEM está chamando (token do Firebase válido);
 *  - autorizar:      confirma se o PERFIL dessa pessoa pode usar a rota (autorização ≠ autenticação);
 *  - validar:        confere se o corpo da requisição tem o formato esperado (schemas em validators/);
 *  - tratarErros:    converte qualquer erro em uma resposta JSON { erro: "mensagem" } amigável.
 */
import { auth } from '../config/firebaseAdmin.js';

/** Valida o ID token do Firebase (inclusive se a conta foi desativada/revogada). */
export async function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization || '';
  const token = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : null;
  if (!token) return res.status(401).json({ erro: 'Não autenticado.' });
  try {
    const dec = await auth.verifyIdToken(token, true);
    req.usuario = { uid: dec.uid, perfil: dec.perfil ?? null };
    next();
  } catch {
    res.status(401).json({ erro: 'Sessão inválida ou expirada.' });
  }
}

/** Autorização por perfil — independente da autenticação. */
export const autorizar = (...perfis) => (req, res, next) =>
  perfis.includes(req.usuario?.perfil) ? next() : res.status(403).json({ erro: 'Acesso negado para o seu perfil.' });

// Valida o corpo da requisição com um schema zod; em caso de erro responde 400 com as mensagens.
export const validar = (schema) => (req, res, next) => {
  const r = schema.safeParse(req.body);
  if (!r.success) return res.status(400).json({ erro: r.error.issues.map((i) => i.message).join(' ') });
  req.body = r.data;
  next();
};

// Último middleware: traduz códigos de erro do Firebase (ex.: e-mail já existe -> 409) e esconde
// detalhes internos (erros inesperados viram "Erro interno" e são registrados no console).
// eslint-disable-next-line no-unused-vars
export function tratarErros(err, req, res, next) {
  const mapa = {
    'auth/email-already-exists': [409, 'E-mail já cadastrado.'],
    'auth/invalid-email': [400, 'E-mail inválido.'],
    'auth/user-not-found': [404, 'Usuário não encontrado.'],
  };
  const [status, erro] = mapa[err.code] || [500, 'Erro interno do servidor.'];
  if (status === 500) console.error(err);
  res.status(status).json({ erro });
}
