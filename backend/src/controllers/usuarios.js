/**
 * CONTROLADORES DE USUÁRIOS
 * -------------------------
 * Recebem a requisição HTTP, chamam o serviço e montam a resposta (status + JSON).
 * Não contêm regras de negócio pesadas: apenas orquestram.
 */
import * as servico from '../services/usuarios.js';

// GET /api/usuarios — admin vê todos; coordenador e RH recebem somente os professores.
export async function listar(req, res) {
  const todos = await servico.listar();
  // Coordenador e RH só precisam enxergar professores.
  res.json({ usuarios: req.usuario.perfil === 'admin' ? todos : todos.filter((u) => u.perfil === 'professor') });
}

// POST /api/usuarios — cria a conta; responde 201 com o usuário e o link para definir a senha.
export async function criar(req, res) {
  res.status(201).json(await servico.criar(req.body));
}

// Proteção: o admin não pode alterar/desativar a própria conta por aqui (evita ficar sem nenhum admin).
const bloquearAutoAlteracao = (req, res) =>
  req.params.uid === req.usuario.uid && res.status(400).json({ erro: 'Você não pode alterar a própria conta por aqui.' });

// PATCH /api/usuarios/:uid — atualiza nome e perfil (responde 204, sem corpo).
export async function atualizar(req, res) {
  if (bloquearAutoAlteracao(req, res)) return;
  await servico.atualizar(req.params.uid, req.body);
  res.status(204).end();
}

// PATCH /api/usuarios/:uid/situacao — desativa ou reativa (responde 204).
export async function definirSituacao(req, res) {
  if (bloquearAutoAlteracao(req, res)) return;
  await servico.definirSituacao(req.params.uid, req.body.ativo);
  res.status(204).end();
}
