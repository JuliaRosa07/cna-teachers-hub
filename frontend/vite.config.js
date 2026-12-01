// CONFIGURAÇÃO DO VITE (servidor de desenvolvimento e build do front-end).
// - plugin do React; - porta 5173 (a API aceita esta origem via CORS); - ambiente "node" para os testes.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  test: { environment: 'node' },
});
