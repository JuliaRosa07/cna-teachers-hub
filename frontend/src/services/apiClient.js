/**
 * CLIENTE DA API
 * --------------
 * Função única para chamar o back-end Express. Anexa automaticamente o token do usuário
 * (Authorization: Bearer ...) e transforma respostas de erro em exceções com mensagem legível.
 * Na v1 só é usada para gerenciar usuários (ver repositories/usuariosRepo.js).
 */
import { obterIdToken } from './auth.js';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'; // endereço da API

/** Ex.: api('/api/usuarios', { metodo: 'POST', corpo: { ... } }). Retorna o JSON da resposta. */
export async function api(caminho, { metodo = 'GET', corpo } = {}) {
  const token = await obterIdToken();
  let resp;
  try {
    resp = await fetch(`${BASE}${caminho}`, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique se a API está em execução.');
  }
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(dados.erro || 'Erro ao processar a requisição.');
  return dados;
}
