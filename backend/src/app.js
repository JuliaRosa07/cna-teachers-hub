/**
 * APLICAÇÃO EXPRESS (definição da API)
 * ------------------------------------
 * Monta o app sem iniciar o servidor (isso fica em server.js, o que facilita testes).
 * Ordem importa: CORS -> leitura de JSON -> rotas -> "não encontrado" -> tratador de erros (sempre por último).
 * Rotas atuais:
 *   GET /api/health      verificação simples de que a API está no ar;
 *   /api/usuarios/...    gerenciamento de contas (ver routes/usuarios.js).
 */
import cors from 'cors';
import express from 'express';
import usuarios from './routes/usuarios.js';
import { tratarErros } from './middlewares/autenticacao.js';

const app = express();
// CORS: só o endereço do front-end (CORS_ORIGIN) pode chamar esta API pelo navegador.
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/usuarios', usuarios);
app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));
app.use(tratarErros);

export default app;
