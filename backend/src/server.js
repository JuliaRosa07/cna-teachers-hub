// INICIALIZAÇÃO DO SERVIDOR: lê a porta (variável PORT, padrão 3001) e começa a escutar requisições.
import app from './app.js';

const porta = process.env.PORT || 3001;
app.listen(porta, () => console.log(`API do CNA Teachers Hub em http://localhost:${porta}`));
