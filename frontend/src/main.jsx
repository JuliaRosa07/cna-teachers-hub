/**
 * PONTO DE ENTRADA DA APLICAÇÃO
 * -----------------------------
 * Primeiro arquivo executado no navegador. Ele:
 *  1. garante que os dados de demonstração dos plantões estejam no localStorage;
 *  2. monta o React na <div id="root"> envolvendo o app com o roteador (BrowserRouter)
 *     e com o provedor de autenticação (AuthProvider), disponível para todas as telas.
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { garantirSeed } from './repositories/plantoesRepo.js';
import './styles/global.css';

garantirSeed(); // dados fictícios dos plantões (RN25)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
