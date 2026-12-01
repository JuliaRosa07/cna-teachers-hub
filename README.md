# CNA Teachers Hub

Plataforma web que centraliza, para uma unidade CNA, o controle de **horas extras** dos professores,
a **planilha de média** (reuniões, contabilizada por semestre), o gerenciamento de **reuniões**
pelo coordenador e a consulta de **plantões de dúvidas**. Há quatro perfis: Professor, Coordenador,
RH/Contabilidade e Administrador. É um **protótipo funcional acadêmico**.

Documentação completa do planejamento: [docs/PLANEJAMENTO.md](docs/PLANEJAMENTO.md).

**Tecnologias:** React + Vite (front-end), Node.js + Express (API de usuários), Firebase Authentication
e localStorage do navegador para os dados operacionais.

---

## Como rodar em outra máquina

### 1. Pré-requisitos
- [Node.js](https://nodejs.org) **versão 20.6 ou superior** (já inclui o npm). Confirme com `node -v`.
- Os arquivos do projeto (copie a pasta ou clone o repositório).

### 2. Instalar e iniciar o front-end
```bash
cd frontend
npm install
npm run dev
```
Abra o endereço mostrado no terminal (normalmente http://localhost:5173).

Sem configurar o Firebase, o sistema abre em **modo demonstração**: a autenticação é **simulada e não é
segura**, serve apenas para testes e apresentação. Contas de exemplo (senha `demo123`):

| Perfil | E-mail |
|---|---|
| Administrador | admin@demo.cna |
| Coordenador | coord@demo.cna |
| RH | rh@demo.cna |
| Professores | julia@demo.cna, bianca@demo.cna, kevin@demo.cna |

> Os dados (horas, reuniões) ficam no **localStorage do navegador**: não são compartilhados entre
> navegadores/computadores. Faça a demonstração inteira no mesmo navegador, trocando de conta.

### 3. (Opcional) Usar o Firebase Authentication real
1. No [Console do Firebase](https://console.firebase.google.com), crie um projeto, ative
   *Authentication > E-mail/senha* e registre um **app Web**.
2. Em `frontend/`, copie `.env.example` para `.env` e preencha as variáveis `VITE_FIREBASE_*`.
3. Em *Configurações do projeto > Contas de serviço*, gere uma chave privada e salve-a como
   `backend/serviceAccountKey.json`. Depois copie `backend/.env.example` para `backend/.env`.
4. Crie sua conta em *Authentication > Usuários* e torne-a administradora:
   ```bash
   cd backend
   npm install
   npm run criar-admin -- seu@email.com
   npm run dev          # API em http://localhost:3001
   ```
5. Com o front-end rodando, entre como administrador e cadastre os demais usuários. A tela mostra um link
   para cada pessoa definir a própria senha.

> **Atenção:** os arquivos `.env` e `serviceAccountKey.json` **não são versionados** (estão no `.gitignore`).
> Em outra máquina, recrie-os conforme acima e **nunca** os publique.

### 4. Outros comandos úteis
| Comando (em `frontend/`) | Para quê |
|---|---|
| `npm test` | Roda os testes das regras de negócio |
| `npm run build` | Gera a versão de produção em `frontend/dist` |

---

## Estrutura do projeto
```
frontend/src/
  domain/         regras de negócio puras (horas, lançamentos, reuniões, permissões) + testes
  repositories/   acesso aos dados (localStorage hoje; trocável por um banco depois)
  services/       Firebase, autenticação, cliente da API e exportação PDF/Excel
  pages/          telas de cada perfil      components/   peças visuais reutilizáveis
backend/src/      API Express: rotas, middlewares, validadores, serviços (gerenciamento de contas)
```
Cada arquivo começa com um comentário explicando sua função.

## Limitações assumidas
- O localStorage não é compartilhado nem seguro: as permissões sobre os registros são aplicadas só pela interface.
- Perfis são aplicados de forma real (claim do Firebase + API) apenas no modo Firebase.
- Os plantões usam dados de exemplo (`frontend/src/data/seedPlantoes.json`).
- O logo fica em `frontend/public/logo-cna.png` (para trocá-lo, substitua esse arquivo).
