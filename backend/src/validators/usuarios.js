/**
 * VALIDADORES DE USUÁRIOS (schemas zod)
 * -------------------------------------
 * Descrevem o formato aceito no corpo de cada requisição. Rejeitam dados inválidos (nome vazio,
 * e-mail malformado, perfil desconhecido) antes de chegarem ao serviço.
 */
import { z } from 'zod';

const perfil = z.enum(['professor', 'coordenador', 'rh', 'admin'], { message: 'Perfil inválido.' });
const nome = z.string({ message: 'Informe o nome.' }).trim().min(2, 'Informe o nome.').max(120);

// POST /api/usuarios — corpo: { nome, email, perfil }.
export const criarUsuarioSchema = z.object({
  nome,
  email: z.string({ message: 'Informe o e-mail.' }).trim().email('E-mail inválido.'),
  perfil,
});

// PATCH /api/usuarios/:uid — corpo: { nome, perfil } (o e-mail não pode ser alterado).
export const atualizarUsuarioSchema = z.object({ nome, perfil });

// PATCH /api/usuarios/:uid/situacao — corpo: { ativo: true|false }.
export const situacaoSchema = z.object({ ativo: z.boolean({ message: 'Situação inválida.' }) });
