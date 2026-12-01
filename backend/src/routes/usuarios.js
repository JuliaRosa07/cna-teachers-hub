/**
 * ROTAS DE USUÁRIOS (/api/usuarios)
 * ---------------------------------
 * Liga cada URL aos middlewares e ao controlador, na ordem: autenticar -> autorizar (perfil) ->
 * validar (corpo) -> controlador.
 *   GET    /                 admin, coordenador, rh   lista usuários
 *   POST   /                 admin                    cria usuário
 *   PATCH  /:uid             admin                    altera nome/perfil
 *   PATCH  /:uid/situacao    admin                    desativa/reativa
 */
import { Router } from 'express';
import * as c from '../controllers/usuarios.js';
import { autenticar, autorizar, validar } from '../middlewares/autenticacao.js';
import { atualizarUsuarioSchema, criarUsuarioSchema, situacaoSchema } from '../validators/usuarios.js';

const r = Router();
// Encaminha erros de funções assíncronas ao tratador de erros do Express (senão a requisição ficaria pendurada).
const assincrono =(fn) => (req, res, next) => fn(req, res).catch(next);

r.use(autenticar); // todas as rotas abaixo exigem login
r.get('/', autorizar('admin', 'coordenador', 'rh'), assincrono(c.listar));
r.post('/', autorizar('admin'), validar(criarUsuarioSchema), assincrono(c.criar));
r.patch('/:uid', autorizar('admin'), validar(atualizarUsuarioSchema), assincrono(c.atualizar));
r.patch('/:uid/situacao', autorizar('admin'), validar(situacaoSchema), assincrono(c.definirSituacao));

export default r;
