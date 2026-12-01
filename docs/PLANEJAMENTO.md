# CNA Teachers Hub — Planejamento Técnico e Funcional

> Documento de referência do projeto, da concepção à entrega do protótipo funcional.
> Versão 1.0 — dezembro de 2026.
>
> **Convenções deste documento**
> - **[DEFINIDO]**: regra ou decisão fornecida pela especificação do projeto.
> - **[RECOMENDAÇÃO]**: proposta técnica deste planejamento, não é regra de negócio do CNA.
> - **[PENDENTE Pxx]**: decisão em aberto, listada no capítulo 22 (Pendências). Até ser validada, vale a recomendação indicada, apenas como premissa provisória.

> **Revisão 1.1 (após validação da demo)** — prevalece sobre o texto original onde houver conflito:
> - **RN29 (nova):** a planilha de média é contabilizada e exportada **por semestre**, em tela própria; a folha de ponto é **mensal** e contém **apenas horas extras** (RN05/RN06 inalteradas quanto à separação).
> - O relatório geral mensal do RH passa a trazer só horas extras; a média tem relatório geral e individual **semestrais** (PDF/Excel).
> - **[PENDENTE P19]** Definição de semestre: premissa atual 1º = jan–jun e 2º = jul–dez, derivado do mês de referência do lançamento. Confirmar com o CNA (as turmas de ~6 meses podem não coincidir com o semestre civil).
> - Dados de demonstração dos plantões usam nomes e turmas com aparência realista (ex.: "Master 2 - 0167"); continuam sendo dados de exemplo, não alunos reais.
> - Interface redesenhada com a paleta (vermelho/azul) e o layout (barra superior, avatar) da plataforma do CNA; logo oficial depende de autorização (P17).

---

## Sumário

1. Apresentação do projeto
2. Contextualização do problema
3. Justificativa
4. Objetivo geral
5. Objetivos específicos
6. Escopo
7. Perfis de usuários
8. Funcionalidades
9. Requisitos funcionais
10. Requisitos não funcionais
11. Regras de negócio
12. Fluxos de funcionamento
13. Mapa de telas
14. Modelagem de dados
15. Arquitetura
16. Planejamento técnico
17. Backlog
18. Sprints
19. Testes
20. Critérios de aceitação
21. Riscos e limitações
22. Pendências (pontos que precisam de definição)
23. Melhorias e funcionalidades futuras
24. Suposições assumidas

---

## 1. Apresentação do projeto

O **CNA Teachers Hub** é uma plataforma web que centraliza o controle das atividades administrativas dos professores de uma unidade CNA que **não** são cobertas pela plataforma oficial de chamadas:

- **Horas extras mensais** (plantões de dúvidas, eventos temáticos, outras atividades);
- **Horas da planilha de média** (reuniões pedagógicas coletivas, reuniões individuais e reuniões de pais), destinadas ao cálculo de valores recebidos nas férias;
- **Consulta aos plantões de dúvidas** (com dados demonstrativos nesta versão).

A primeira versão é um **protótipo funcional para apresentação acadêmica**, restrito a uma única unidade, mas estruturado para permitir uso real e expansão futura.

| Item | Valor |
|---|---|
| Nome | CNA Teachers Hub |
| Natureza | Protótipo funcional acadêmico |
| Abrangência | Uma unidade CNA |
| Usuários | Professor, Coordenador, RH/Contabilidade, Administrador |
| Front-end | React.js, HTML5, CSS3, JavaScript |
| Back-end | Node.js + Express.js (API REST) |
| Autenticação | Firebase Authentication |
| Dados operacionais | localStorage do navegador (v1) |

---

## 2. Contextualização do problema

### 2.1. O que já funciona (fora do escopo)

Os professores do CNA são **horistas**. As aulas regulares são registradas na plataforma própria do CNA no momento da chamada; a plataforma identifica o professor e contabiliza as horas. No fim do mês, o RH extrai um relatório e calcula a remuneração (horas × valor individual da hora-aula).

**Esse processo funciona e não será alterado nem integrado.**

### 2.2. Problema 1 — Horas extras

Atividades além das aulas (plantões, eventos, reuniões etc.) são registradas manualmente em **planilhas individuais de folha de ponto**, preenchidas pelo professor no fim do mês.

| Para o professor | Para o RH/contabilidade |
|---|---|
| Precisa lembrar de preencher todo mês | Envia lembretes coletivos por WhatsApp |
| Precisa controlar as atividades por conta própria | Cobra individualmente quem não preencheu |
| Pode esquecer atividades ou errar horários | Acessa diversas planilhas |
| Não tem visão centralizada das suas horas | Confere e soma horas manualmente |
| | Não tem relatório consolidado |

### 2.3. Problema 2 — Reuniões

- **Coletivas (mensais):** lista de presença em papel → coordenador confere → lança manualmente a duração na planilha de cada presente.
- **Individuais:** mesmo lançamento manual, sem lista de presença.
- As horas de reuniões (coletivas, individuais e de pais) **não entram nas horas extras mensais**; vão para a **planilha de média**, usada para valores de férias.

### 2.4. Problema 3 — Plantões de dúvidas

1. Aluno solicita o plantão na secretaria.
2. Secretaria consulta pasta com planilhas impressas.
3. Verifica disponibilidade dos professores.
4. Informa dias e horários ao aluno.
5. Aluno escolhe.
6. Secretaria anota nome, turma e observação.

O professor só vê os agendados quando chega à unidade; cancelamentos e confirmações (feitos pela secretaria horas antes) nem sempre chegam ao professor a tempo.

---

## 3. Justificativa

- **Redução de retrabalho:** o lançamento ocorre uma única vez, no momento da atividade, e os totais são calculados automaticamente.
- **Confiabilidade:** a duração é calculada pelo sistema a partir dos horários, eliminando erros de soma manual.
- **Separação correta dos controles:** horas extras e horas da média são tratadas como controles independentes, refletindo a forma como já são usadas (pagamento mensal × férias).
- **Visibilidade:** professores acompanham suas horas e reuniões; o RH tem relatório individual e geral; o coordenador atribui horas a vários professores de uma vez.
- **Base para evolução:** a digitalização dos plantões, mesmo com dados fictícios, demonstra a viabilidade de substituir as planilhas impressas.

---

## 4. Objetivo geral

Desenvolver um protótipo funcional de plataforma web que centralize o registro e a consulta de horas extras, horas da planilha de média, reuniões e plantões de dúvidas de uma unidade CNA, reduzindo processos manuais e fornecendo relatórios ao RH/contabilidade.

## 5. Objetivos específicos

1. Permitir que o professor registre atividades extras com cálculo automático de duração em horas decimais.
2. Separar automaticamente as horas em dois controles: **horas extras mensais** e **planilha de média**.
3. Permitir que o coordenador crie reuniões, registre presenças e atribua horas à planilha de média dos presentes, sem duplicidade.
4. Exibir aos professores suas reuniões futuras e anteriores.
5. Demonstrar a consulta de plantões de dúvidas com dados fictícios, com filtro por professor e por dia.
6. Oferecer ao RH relatórios individuais e gerais por mês, exportáveis em PDF e Excel.
7. Controlar o acesso por perfil, com contas criadas exclusivamente pelo administrador.
8. Estruturar o código de forma que o armazenamento local possa ser substituído por um banco de dados persistente sem reescrever a interface.

---

## 6. Escopo

### 6.1. Dentro do escopo (v1)

| Módulo | Conteúdo |
|---|---|
| Autenticação e usuários | Login, recuperação de senha, logout, sessão persistente, controle de acesso por perfil, cadastro e gerenciamento de contas pelo administrador |
| Folha de ponto | Registro, edição, exclusão e consulta de atividades extras; navegação mensal; totais separados (extras × média); exportação PDF/Excel |
| Reuniões | Criação (coletiva/individual), listagem/calendário, registro de presença, atribuição de horas à média, visualização pelo professor |
| Plantões | Consulta com dados fictícios, por professor e dia da semana, com alunos e status |
| Relatórios RH | Relatório individual e geral por mês, edição de registros, planilha de média, exportação PDF/Excel |
| Painéis | Painel inicial por perfil |

### 6.2. Fora do escopo (v1)

- Integração com a plataforma de chamadas do CNA.
- Cálculo de horas de aulas regulares e de salário.
- Cálculo de valores em reais (hora extra, média de férias).
- Perfil de secretaria; cadastro real de disponibilidade e agendamentos de plantões; alteração de status de agendamentos.
- Múltiplos perfis por usuário.
- Múltiplas unidades.
- Cadastro público de contas.
- Fluxo de aprovação de horas pelo RH.
- Fechamento automático de mês.
- Banco de dados compartilhado (os dados operacionais ficam no navegador — ver capítulo 21).
- Notificações (e-mail, WhatsApp, push).

---

## 7. Perfis de usuários

Cada usuário possui **exatamente um** perfil. **[DEFINIDO]**

| Ação | Professor | Coordenador | RH | Admin |
|---|:-:|:-:|:-:|:-:|
| Login / logout / recuperar senha | ✔ | ✔ | ✔ | ✔ |
| Registrar atividade extra | ✔ (própria) | | | |
| Editar atividade extra | ✔ (própria) | | ✔ (qualquer professor) | |
| Excluir atividade extra | ✔ (própria) | | [PENDENTE P10] | |
| Consultar folha de ponto | ✔ (própria) | | ✔ (todos) | |
| Consultar planilha de média | ✔ (própria) | | ✔ (todos) | |
| Exportar folha individual | ✔ (própria) | | ✔ (qualquer) | |
| Exportar relatório geral | | | ✔ | |
| Criar reuniões | | ✔ | | |
| Registrar presença / atribuir horas | | ✔ | | |
| Ver reuniões coletivas | ✔ | ✔ | | |
| Ver reunião individual | ✔ (só a sua) | ✔ | | |
| Consultar plantões | ✔ (de qualquer professor) | | | |
| Gerenciar usuários | | | | ✔ |

> Observação: a especificação não atribui ao coordenador, RH ou administrador acesso aos plantões, nem ao RH acesso às reuniões. Essas permissões não foram incluídas.

---

## 8. Funcionalidades

### 8.1. Autenticação e contas
- Login com e-mail e senha; recuperação de senha por e-mail; logout; sessão persistente.
- Redirecionamento ao painel do perfil após login.
- Proteção de rotas por autenticação **e** por perfil.
- Administrador: cadastrar (nome, e-mail, perfil), listar, editar, desativar/reativar contas.

### 8.2. Folha de ponto (professor)
- Botão **"Adicionar atividade extra"** → formulário (categoria, data, entrada, saída, duração calculada, observação; campo "especifique" quando categoria = Outros).
- Lista mensal com navegação por setas (mês anterior/próximo).
- Indicadores separados: **Total de horas extras do mês** e **Total de horas da média do mês**.
- Editar e excluir os próprios registros.
- Exportar folha do mês selecionado em PDF ou Excel.

### 8.3. Reuniões
- Coordenador: botão **"Criar reunião"** (coletiva ou individual), lista/calendário, cards, registro de presença, confirmação com duração ajustável, botão **"Atribuir horas"**.
- Professor: próximas reuniões e reuniões anteriores (coletivas + individuais em que é destinatário).

### 8.4. Plantões de dúvidas (dados fictícios)
- Seleção de professor, filtro por dia da semana, agenda semanal/cards com alunos, horário, duração, turma, observação e status (Pendente, Confirmado, Cancelado).

### 8.5. Relatórios (RH)
- Relatório geral: Professor | Horas extras mensais | Horas da média, por mês, com acesso ao detalhe.
- Relatório individual: atividades detalhadas + totais separados.
- Planilha de média consolidada.
- Edição de registros.
- Exportação PDF/Excel (individual e geral).

### 8.6. Painéis iniciais
Conforme capítulo 13.

---

## 9. Requisitos funcionais

Formato: **Código — Nome** · Perfil · Descrição · Pré-condições · Fluxo principal · Resultado esperado.
Prioridade MoSCoW: **M** (Must — obrigatório para a demonstração), **S** (Should), **C** (Could).

### Autenticação e usuários

**RF01 — Realizar login** · Todos · **M**
- **Descrição:** autenticar o usuário com e-mail e senha via Firebase Authentication.
- **Pré-condições:** conta criada pelo administrador e ativa.
- **Fluxo principal:** 1) usuário acessa `/login`; 2) informa e-mail e senha; 3) sistema autentica no Firebase; 4) sistema lê o perfil do usuário (custom claim); 5) redireciona ao painel do perfil.
- **Fluxos alternativos:** credenciais inválidas → mensagem genérica "E-mail ou senha incorretos"; conta desativada → "Conta desativada. Procure o administrador."; conta sem perfil atribuído → acesso negado com orientação.
- **Resultado esperado:** usuário autenticado no painel correspondente.

**RF02 — Cadastrar usuários** · Administrador · **M**
- **Descrição:** criar conta de professor, coordenador ou RH informando nome, e-mail e perfil.
- **Pré-condições:** administrador autenticado; e-mail ainda não cadastrado.
- **Fluxo principal:** 1) admin clica em "Novo usuário"; 2) preenche nome, e-mail e perfil; 3) sistema envia à API; 4) API cria o usuário no Firebase (Admin SDK) e grava o perfil como custom claim; 5) conta aparece na lista.
- **Fluxos alternativos:** e-mail já existente → erro; e-mail inválido → validação no formulário.
- **Resultado esperado:** conta criada e apta a acessar o sistema (definição de senha inicial: [PENDENTE P12]).

**RF11 — Recuperar senha** · Todos · **M**
- **Pré-condições:** conta existente.
- **Fluxo:** 1) usuário clica em "Esqueci minha senha"; 2) informa o e-mail; 3) sistema solicita ao Firebase o envio do e-mail de redefinição; 4) exibe mensagem neutra ("Se o e-mail estiver cadastrado, você receberá as instruções").
- **Resultado:** e-mail de redefinição enviado pelo Firebase.

**RF12 — Encerrar sessão (logout)** · Todos · **M**
- **Fluxo:** usuário clica em "Sair" → sessão do Firebase encerrada → redirecionamento a `/login`.
- **Resultado:** rotas protegidas deixam de ser acessíveis.

**RF13 — Controlar acesso por perfil** · Sistema · **M**
- **Descrição:** cada rota e cada ação verificam se o perfil do usuário é permitido; na API, o token é validado e o perfil conferido em cada requisição.
- **Fluxo:** usuário acessa rota → sistema verifica autenticação (senão, `/login`) → verifica perfil (senão, tela "Acesso negado").
- **Resultado:** nenhum usuário acessa funcionalidade incompatível com seu perfil pela interface ou pela API.

**RF14 — Gerenciar usuários** · Administrador · **M**
- **Descrição:** listar, buscar, filtrar por perfil, editar nome e perfil, desativar/reativar contas.
- **Pré-condições:** admin autenticado.
- **Fluxo:** 1) admin acessa "Usuários"; 2) filtra/busca; 3) seleciona ação (editar / desativar / reativar); 4) confirma; 5) API aplica a alteração no Firebase.
- **Resultado:** lista atualizada. Exclusão definitiva e mudança de perfil de quem já possui registros: [PENDENTE P13].

**RF14b — Sessão persistente** · Todos · **M**
- **Descrição:** a sessão permanece ativa ao recarregar a página ou reabrir o navegador, até o logout.
- **Resultado:** usuário não precisa logar novamente a cada acesso.

### Folha de ponto

**RF03 — Registrar atividade extra** · Professor · **M**
- **Pré-condições:** professor autenticado.
- **Fluxo principal:** 1) clica em "Adicionar atividade extra"; 2) seleciona categoria (Plantão de dúvidas, Eventos temáticos, Reunião de pais, Outros); 3) se "Outros", informa a especificação; 4) informa data, entrada e saída; 5) sistema calcula e exibe a duração em horas decimais; 6) informa observação (opcional); 7) salva.
- **Fluxos alternativos:** saída ≤ entrada → erro de validação; "Outros" sem especificação → erro.
- **Resultado:** registro salvo, contabilizado imediatamente no controle correto (extras ou média, conforme RN05/RN06), sem aprovação.

**RF04 — Editar atividade extra** · Professor (próprias) · **M**
- **Fluxo:** 1) clica em "Editar" na linha; 2) formulário abre preenchido; 3) altera campos; 4) sistema recalcula a duração e o controle (se a categoria mudar); 5) salva.
- **Resultado:** registro atualizado e totais recalculados.

**RF15 — Excluir atividade extra** · Professor (próprias) · **M**
- **Fluxo:** clica em "Excluir" → modal de confirmação → confirma.
- **Resultado:** registro removido e totais recalculados.

**RF05 — Consultar folha de ponto** · Professor · **M**
- **Fluxo:** 1) acessa "Folha de ponto"; 2) sistema exibe o mês atual; 3) professor navega com as setas ◀ ▶.
- **Resultado:** tabela do mês (data, categoria, entrada, saída, horas, observação, ações) e indicadores separados de horas extras e horas da média.

**RF16 — Consultar planilha de média** · Professor · **M**
- **Descrição:** visualizar registros de média do mês (reuniões coletivas, individuais e de pais) com total próprio.
- **Resultado:** seção/aba separada, com total que **não** é somado ao total de horas extras.

**RF06 — Exportar folha de ponto individual** · Professor · **M**
- **Fluxo:** 1) clica em "Exportar"; 2) seleciona o mês e o formato (PDF ou Excel); 3) sistema gera o arquivo.
- **Resultado:** arquivo com dados do professor, mês de referência, atividades (categoria, data, horários, horas) e totais, com seções separadas para horas extras e planilha de média.

### Reuniões

**RF07 — Criar reunião** · Coordenador · **M**
- **Fluxo:** 1) clica em "Criar reunião"; 2) escolhe a modalidade (coletiva/individual); 3) informa título, descrição, data, entrada, saída, mês de referência (duração calculada); 4) se individual, seleciona o professor destinatário; 5) salva.
- **Resultado:** reunião criada com status "Agendada" [PENDENTE P02] e visível aos professores conforme RN14.

**RF18 — Consultar reuniões (coordenador)** · Coordenador · **M**
- **Descrição:** visualizar todas as reuniões em lista cronológica ou calendário, com cards (título, data, horário, modalidade, status) e filtros por modalidade, status e mês.

**RF19 — Editar ou cancelar reunião** · Coordenador · **S** · [PENDENTE P02]
- **Descrição:** alterar dados ou cancelar uma reunião ainda sem horas atribuídas.
- **Resultado:** reunião atualizada; reuniões canceladas não permitem atribuição de horas.

**RF08 — Registrar presença** · Coordenador · **M**
- **Fluxo (coletiva):** 1) abre a reunião; 2) sistema lista todos os professores ativos; 3) coordenador marca os presentes (com opção "selecionar todos"); 4) avança para confirmação.
- **Fluxo (individual):** o professor destinatário já vem selecionado; coordenador apenas confirma.
- **Resultado:** lista de presentes pronta para atribuição. Professores que já receberam as horas aparecem marcados e bloqueados.

**RF09 — Atribuir horas à planilha de média** · Coordenador · **M**
- **Fluxo:** 1) tela de confirmação exibe professores selecionados, início, término e duração; 2) coordenador ajusta a duração se necessário; 3) clica em "Atribuir horas"; 4) sistema cria um registro de média para cada presente que ainda não o possua; 5) reunião passa a "Realizada".
- **Resultado:** horas lançadas na planilha de média de cada presente, sem duplicidade (RN12).

**RF17 — Consultar reuniões (professor)** · Professor · **M**
- **Descrição:** abas "Próximas" e "Anteriores", com título, descrição, data, horário e modalidade; inclui as coletivas e as individuais em que é destinatário.

### Plantões de dúvidas

**RF21 — Carregar dados demonstrativos** · Sistema · **M**
- **Descrição:** na primeira execução (ou ao acionar "Restaurar dados de demonstração"), carregar professores, horários e agendamentos fictícios.
- **Resultado:** módulo de plantões preenchido para a apresentação.

**RF10 — Consultar plantões** · Professor · **M**
- **Fluxo:** 1) acessa "Plantões"; 2) seleciona um professor (por padrão, todos ou ele mesmo — ver RN22); 3) sistema exibe a agenda semanal.
- **Resultado:** horários de plantão com os alunos agendados (nome, turma, professor, dia, horário, duração, observação, status) e destaque visual por status.

**RF20 — Filtrar plantões por dia da semana** · Professor · **M**
- **Resultado:** exibição restrita ao dia escolhido, combinável com o filtro de professor.

### RH / Relatórios

**RF22 — Relatório geral** · RH · **M**
- **Fluxo:** 1) acessa "Relatório geral"; 2) navega pelo mês; 3) sistema lista todos os professores com total de horas extras e total de horas da média; 4) RH clica em um professor para ver o detalhe.
- **Resultado:** tabela consolidada do mês (professores sem registros aparecem com 0,00).

**RF23 — Relatório individual** · RH · **M**
- **Fluxo:** seleciona professor e mês → sistema exibe atividades extras (categoria, data, horários, horas), registros de média e os dois totais separados.

**RF24 — Editar registros de professores** · RH · **M**
- **Fluxo:** no relatório individual, clica em "Editar" → altera → salva.
- **Resultado:** registro atualizado com indicação de quem e quando alterou (RN19). Tratamento detalhado: [PENDENTE P06].

**RF25 — Consultar planilha de média (RH)** · RH · **M**
- **Descrição:** visão por mês de todos os professores com suas horas da média e respectivos registros.

**RF26 — Exportar relatório individual (RH)** · RH · **M**
- **Resultado:** PDF/Excel equivalente ao RF06, para qualquer professor.

**RF27 — Exportar relatório geral** · RH · **M**
- **Resultado:** PDF/Excel com todos os professores, mês de referência, horas extras e horas da média (colunas separadas).

### Painéis

| Código | Nome | Perfil | Conteúdo / resultado esperado | Prior. |
|---|---|---|---|:-:|
| RF28 | Painel do professor | Professor | Cards: horas extras do mês, horas da média do mês; lista das próximas reuniões; atalhos para Folha de ponto e Plantões | M |
| RF29 | Painel do coordenador | Coordenador | Próximas reuniões; total de reuniões cadastradas; quantidade de reuniões pendentes de realização (status Agendada); atalho para Reuniões; mini-calendário | M |
| RF30 | Painel do RH | RH | Quantidade de professores ativos; total de horas extras e da média do mês (todos); atalhos para folhas individuais, relatório geral e planilha de média | M |
| RF31 | Painel do administrador | Admin | Quantidade de usuários por perfil; atalhos para gerenciamento e cadastro | M |

---

## 10. Requisitos não funcionais

| Código | Categoria | Requisito |
|---|---|---|
| RNF01 | Usabilidade | Qualquer ação principal deve ser alcançável em no máximo 3 cliques a partir do painel. |
| RNF02 | Usabilidade | Formulários devem validar campos em tempo real e exibir mensagens claras em português. |
| RNF03 | Usabilidade | Ações destrutivas (excluir, desativar, atribuir horas) exigem confirmação. |
| RNF04 | Usabilidade | Horas exibidas no formato decimal brasileiro com duas casas (ex.: `2,50 h`); datas em `dd/mm/aaaa`. |
| RNF05 | Responsividade | Layout funcional de 360 px (celular) a 1920 px; menu lateral recolhível em telas pequenas; tabelas com rolagem horizontal ou formato de cards no celular. |
| RNF06 | Desempenho | Telas devem renderizar em até 2 s em conexão comum; operações locais (salvar/editar) com resposta perceptível em até 300 ms. |
| RNF07 | Desempenho | Exportação de um mês de um professor em até 3 s; relatório geral (até ~50 professores) em até 5 s. |
| RNF08 | Segurança | Autenticação exclusivamente via Firebase Authentication; senhas nunca armazenadas pela aplicação. |
| RNF09 | Segurança | Toda rota da API valida o ID token do Firebase e o perfil do usuário (custom claim) no servidor. |
| RNF10 | Segurança | Credenciais do Firebase Admin SDK ficam apenas no back-end, em variáveis de ambiente, fora do controle de versão. |
| RNF11 | Segurança | Sem cadastro público; nenhum endpoint de criação de conta acessível a perfis que não sejam administrador. |
| RNF12 | Segurança (transparência) | O sistema não deve simular segurança inexistente: a limitação de que dados no localStorage são acessíveis a quem usa o navegador deve estar documentada (cap. 21). |
| RNF13 | Manutenibilidade | Regras de negócio em módulo de domínio puro (sem React), testável isoladamente. |
| RNF14 | Manutenibilidade | Acesso a dados somente via camada de repositórios; trocar localStorage por API não deve exigir alterações nas páginas. |
| RNF15 | Manutenibilidade | Código padronizado com ESLint + Prettier; nomes de domínio em português, consistentes com este documento. |
| RNF16 | Compatibilidade | Últimas duas versões de Chrome, Edge e Firefox; Safari recente. |
| RNF17 | Organização dos dados | Todo registro possui identificador único (UUID), `professorId`, `mesReferencia` (`AAAA-MM`) e campos de auditoria (`criadoEm`, `criadoPor`, `atualizadoEm`, `atualizadoPor`). |
| RNF18 | Organização dos dados | Dados locais versionados (`schemaVersion`) para permitir migrações de estrutura. |
| RNF19 | Organização dos dados | Durações armazenadas em minutos inteiros; conversão para decimal somente na exibição/exportação (evita erros de arredondamento acumulados). |
| RNF20 | Acessibilidade | Contraste mínimo WCAG AA, rótulos em todos os campos, navegação por teclado nos formulários e modais. |

---

## 11. Regras de negócio

### 11.1. Cálculo de horas

| Código | Regra | Origem |
|---|---|---|
| **RN01** | A duração de uma atividade é calculada automaticamente: `duração = horário de saída − horário de entrada`. O professor não digita a duração. | [DEFINIDO] |
| **RN02** | Os cálculos usam horas decimais: `horas = minutos ÷ 60`. Ex.: 18:00–20:30 → 150 min → **2,5 h**. | [DEFINIDO] |
| **RN03** | O horário de saída deve ser posterior ao de entrada no mesmo dia. Atividades que atravessam a meia-noite não são suportadas. | [RECOMENDAÇÃO] · [PENDENTE P09] |
| **RN04** | A duração é armazenada em minutos inteiros. Totais são calculados pela soma dos minutos e só então convertidos para decimal, com duas casas. Ex.: 3 atividades de 20 min = 60 min = 1,00 h (e não 0,99 h). | [RECOMENDAÇÃO] · [PENDENTE P08] |

### 11.2. Controles de horas

| Código | Regra | Origem |
|---|---|---|
| **RN05** | Existem dois controles independentes: **Horas extras mensais** e **Planilha de média**. Os totais nunca são somados entre si automaticamente, nem em telas nem em exportações. | [DEFINIDO] |
| **RN06** | Mapeamento de categorias para controle:<br>• Plantão de dúvidas → Horas extras<br>• Eventos temáticos → Horas extras<br>• Outros → Horas extras<br>• Reunião de pais → **Planilha de média**<br>• Reunião pedagógica coletiva → Planilha de média<br>• Reunião individual → Planilha de média | [DEFINIDO] |
| **RN07** | O professor lança pelo formulário apenas: Plantão de dúvidas, Eventos temáticos, Reunião de pais e Outros. Reuniões coletivas e individuais não aparecem nesse formulário. | [DEFINIDO] |
| **RN08** | Ao selecionar "Reunião de pais", o sistema direciona o registro automaticamente à planilha de média. O formulário informa isso ao professor ("Estas horas serão lançadas na planilha de média"). | [DEFINIDO] (aviso: [RECOMENDAÇÃO]) |
| **RN09** | Categoria "Outros" exige o preenchimento do campo de especificação da atividade. | [DEFINIDO] |
| **RN10** | Registros entram nos totais imediatamente, sem aprovação do RH. | [DEFINIDO] |

### 11.3. Reuniões

| Código | Regra | Origem |
|---|---|---|
| **RN11** | Horas de reuniões coletivas são atribuídas pelo coordenador **somente aos professores marcados como presentes**; horas de reuniões individuais, somente ao professor destinatário. | [DEFINIDO] |
| **RN12** | Uma mesma reunião não pode gerar mais de um registro de média para o mesmo professor (chave única: reunião + professor). Tentativas de duplicidade são ignoradas e informadas ao coordenador. | [DEFINIDO] |
| **RN13** | A duração atribuída é, por padrão, a calculada pelos horários da reunião, podendo ser ajustada pelo coordenador na confirmação. O valor ajustado é aplicado a todos os presentes daquela atribuição. | [DEFINIDO] |
| **RN14** | Reunião coletiva é visível a todos os professores; reunião individual é visível somente ao professor destinatário e ao coordenador. | [DEFINIDO] (confirmação: P03) |
| **RN15** | O registro de média gerado por reunião usa o **mês de referência** informado na reunião. Por padrão, o mês de referência é preenchido com o mês da data da reunião, podendo ser alterado. | Campo [DEFINIDO]; preenchimento padrão [RECOMENDAÇÃO] · [PENDENTE P07] |
| **RN16** | Horas só são atribuídas após confirmação de realização e presença; ao atribuir, a reunião passa a "Realizada". Reuniões "Canceladas" não permitem atribuição. | [RECOMENDAÇÃO da especificação] · [PENDENTE P02] |
| **RN17** | As frequências habituais (coletiva: 1/mês; individual: 1/mês por professor; reunião de pais: 2/semestre) são usadas apenas como referência: o sistema exibe um **aviso** ao ultrapassá-las, sem bloquear. | [PENDENTE P01] — recomendação provisória |
| **RN18** | Registros de média gerados por reunião não podem ser editados nem excluídos pelo professor (pertencem ao lançamento do coordenador). | [RECOMENDAÇÃO] · [PENDENTE P11] |

### 11.4. Permissões e registros

| Código | Regra | Origem |
|---|---|---|
| **RN19** | O professor pode editar e excluir apenas os próprios registros lançados por ele. O RH pode editar registros de qualquer professor. Toda edição registra autor, perfil e data/hora. | Permissões [DEFINIDO]; auditoria [RECOMENDAÇÃO] · [PENDENTE P06] |
| **RN20** | Contas são criadas somente pelo administrador; não existe cadastro público. Cada conta tem exatamente um perfil (Professor, Coordenador, RH ou Administrador). | [DEFINIDO] |
| **RN21** | Autorização é independente da autenticação: estar logado não dá acesso a funcionalidades de outro perfil. | [DEFINIDO] |

### 11.5. Organização mensal

| Código | Regra | Origem |
|---|---|---|
| **RN22** | Atividades extras são organizadas por professor e por mês de referência, derivado da data da atividade (`AAAA-MM`). | [DEFINIDO] (derivação: [RECOMENDAÇÃO]) |
| **RN23** | Não há fechamento automático do mês: registros de meses anteriores continuam visíveis e editáveis. | [DEFINIDO] |

### 11.6. Escopo e dados

| Código | Regra | Origem |
|---|---|---|
| **RN24** | O sistema não importa nem calcula horas de aulas regulares e não calcula salários ou valores em reais. | [DEFINIDO] |
| **RN25** | O módulo de plantões utiliza exclusivamente dados fictícios pré-carregados; não há cadastro de disponibilidade, agendamento nem alteração de status na v1. | [DEFINIDO] |
| **RN26** | Os status de agendamento de plantão são: Pendente, Confirmado, Cancelado. Atendimentos têm duração de 30 min ou 1 h. | [DEFINIDO] |
| **RN27** | A consulta aos plantões não gera lançamento de horas automaticamente; o professor continua registrando "Plantão de dúvidas" na folha de ponto. | [RECOMENDAÇÃO] · [PENDENTE P15] |
| **RN28** | Qualquer professor pode consultar os plantões de qualquer outro professor. | [DEFINIDO] |

---

## 12. Fluxos de funcionamento

### 12.1. Autenticação e roteamento

```mermaid
flowchart TD
  A[Acessa o sistema] --> B{Sessão Firebase ativa?}
  B -- Não --> C[Tela de login]
  C --> D[E-mail + senha]
  D --> E{Firebase autentica?}
  E -- Não --> C
  E -- Sim --> F[Lê perfil no token]
  B -- Sim --> F
  F --> G{Perfil}
  G -- professor --> P[/professor]
  G -- coordenador --> Q[/coordenador]
  G -- rh --> R[/rh]
  G -- admin --> S[/admin]
  G -- sem perfil --> X[Acesso negado]
```

### 12.2. Registro de atividade extra

```mermaid
flowchart TD
  A[Folha de ponto] --> B[Adicionar atividade extra]
  B --> C[Seleciona categoria]
  C --> D{Outros?}
  D -- Sim --> E[Exige especificação]
  D -- Não --> F
  E --> F[Data, entrada, saída]
  F --> G[Sistema calcula duração em decimal]
  G --> H{Saída > entrada?}
  H -- Não --> F
  H -- Sim --> I{Categoria = Reunião de pais?}
  I -- Sim --> J[controle = MÉDIA]
  I -- Não --> K[controle = EXTRA]
  J --> L[Salva e atualiza totais]
  K --> L
```

### 12.3. Reunião: criação → presença → atribuição

```mermaid
sequenceDiagram
  actor Coord as Coordenador
  participant UI as Interface
  participant Dom as Regras de domínio
  participant Repo as Repositório (localStorage)
  Coord->>UI: Criar reunião (coletiva/individual)
  UI->>Dom: validar e calcular duração
  Dom->>Repo: salvar reunião (status Agendada)
  Coord->>UI: Abrir reunião e marcar presentes
  UI->>Repo: buscar atribuições existentes da reunião
  UI-->>Coord: professores já atribuídos aparecem bloqueados
  Coord->>UI: Confirmar (ajusta duração) e "Atribuir horas"
  UI->>Dom: atribuirHoras(reunião, presentes, duração)
  Dom->>Dom: remove professores já atribuídos (RN12)
  Dom->>Repo: criar lançamentos MÉDIA (origem REUNIÃO)
  Dom->>Repo: reunião → Realizada
  UI-->>Coord: "Horas atribuídas a N professores (M já possuíam)"
```

### 12.4. Consulta de plantões

1. Professor acessa **Plantões**.
2. Seleciona um professor na lista (ou "Todos").
3. Opcionalmente filtra por dia da semana.
4. Sistema exibe a agenda semanal: cada bloco de plantão com os atendimentos (30 min/1 h) e badge de status.
5. Clique em um atendimento abre o detalhe (aluno, turma, observação).

### 12.5. Relatório do RH

1. RH acessa **Relatório geral** → mês atual.
2. Navega para o mês desejado.
3. Visualiza a tabela Professor | Horas extras | Horas da média.
4. Exporta (PDF/Excel) ou clica em um professor → **Relatório individual**.
5. No individual, pode editar um registro ou exportar.

### 12.6. Cadastro de usuário (administrador)

```mermaid
sequenceDiagram
  actor Admin
  participant UI as React
  participant API as Express
  participant FB as Firebase Auth (Admin SDK)
  Admin->>UI: Novo usuário (nome, e-mail, perfil)
  UI->>API: POST /api/usuarios + ID token
  API->>API: middleware: verifica token e perfil admin
  API->>API: validator: dados válidos
  API->>FB: createUser + setCustomUserClaims({perfil})
  FB-->>API: uid
  API-->>UI: 201 { uid, nome, email, perfil }
  UI-->>Admin: usuário listado
```

---

## 13. Mapa de telas

### 13.1. Estrutura geral

- **Layout autenticado:** barra lateral (menu do perfil) + cabeçalho (nome do usuário, perfil, botão Sair) + área de conteúdo. Em telas pequenas, a barra lateral vira menu recolhível (ícone ☰).
- **Componentes padrão:** cards de indicadores, tabelas para registros, calendário para reuniões, modais para formulários e confirmações, toasts para feedback.
- **Seletor de mês padrão** (componente reutilizado): `◀  Dezembro de 2026  ▶`.

### 13.2. Telas comuns

| Tela | Rota | Conteúdo |
|---|---|---|
| Login | `/login` | Logo/nome do sistema, e-mail, senha, "Entrar", link "Esqueci minha senha". Sem link de cadastro. |
| Recuperar senha | `/recuperar-senha` | Campo e-mail, "Enviar", mensagem neutra, voltar ao login. |
| Acesso negado | `/acesso-negado` | Mensagem e botão "Ir para meu painel". |
| Página não encontrada | `*` | Mensagem e botão de retorno. |

### 13.3. Professor

**Menu:** Painel · Folha de ponto · Reuniões · Plantões · Sair

| Tela | Rota | Elementos |
|---|---|---|
| Painel | `/professor` | Cards: "Horas extras — dez/2026" e "Horas da média — dez/2026"; lista "Próximas reuniões" (até 3); atalhos: Folha de ponto, Plantões |
| Folha de ponto | `/professor/folha` | Seletor de mês; cards de total (extras e média, separados); botão "Adicionar atividade extra"; botão "Exportar"; abas **Horas extras** / **Planilha de média**; tabela: Data, Categoria, Entrada, Saída, Horas, Observação, Ações (Editar/Excluir). Na aba média, registros de reunião aparecem com selo "Lançado pelo coordenador" e sem ações (RN18) |
| Modal: Adicionar/Editar atividade | — | Categoria (select), Especificação (se Outros), Data, Entrada, Saída, Duração (somente leitura, calculada), Observação, aviso de direcionamento à média (se Reunião de pais), Cancelar/Salvar |
| Modal: Confirmar exclusão | — | Resumo do registro, Cancelar/Excluir |
| Modal: Exportar folha | — | Mês (pré-preenchido com o mês visualizado), formato (PDF/Excel), Gerar |
| Reuniões | `/professor/reunioes` | Abas Próximas / Anteriores; cards: título, data, horário, modalidade (badge Coletiva/Individual), status |
| Modal: Detalhe da reunião | — | Título, descrição, data, horário, duração, modalidade |
| Plantões | `/professor/plantoes` | Filtros: Professor (select, inclui "Todos"), Dia da semana (chips Seg–Sáb); agenda semanal (colunas por dia) com blocos de plantão e atendimentos; legenda de status (Pendente = amarelo, Confirmado = verde, Cancelado = cinza riscado); no celular, lista de cards por dia |
| Modal: Detalhe do atendimento | — | Aluno, turma, professor, dia, horário, duração, observação, status |

### 13.4. Coordenador

**Menu:** Painel · Reuniões · Sair

| Tela | Rota | Elementos |
|---|---|---|
| Painel | `/coordenador` | Cards: Reuniões cadastradas, Pendentes de realização; lista "Próximas reuniões"; mini-calendário do mês; atalho "Criar reunião" |
| Reuniões | `/coordenador/reunioes` | Alternância Lista / Calendário; filtros: modalidade, status, mês; botão "Criar reunião"; cards: título, data, horário, modalidade, status, nº de professores com horas atribuídas |
| Modal: Criar/Editar reunião | — | Modalidade (Coletiva/Individual), Professor destinatário (se Individual), Título, Descrição, Data, Entrada, Saída, Duração (calculada), Mês de referência |
| Detalhe da reunião | `/coordenador/reunioes/:id` | Dados da reunião; ações: Editar, Cancelar [P02], **Registrar presença**; lista de professores que já receberam horas |
| Registro de presença | `/coordenador/reunioes/:id/presenca` | Lista de professores ativos com checkbox, busca, "Selecionar todos"; já atribuídos aparecem marcados e desabilitados; botão "Continuar" (individual: só o destinatário) |
| Modal: Confirmar atribuição | — | Professores selecionados, início, término, duração (editável), botão **"Atribuir horas"** |

### 13.5. RH/Contabilidade

**Menu:** Painel · Relatório geral · Folhas individuais · Planilha de média · Sair

| Tela | Rota | Elementos |
|---|---|---|
| Painel | `/rh` | Cards: Professores cadastrados, Horas extras do mês (todos), Horas da média do mês (todos); atalhos |
| Relatório geral | `/rh/relatorio-geral` | Seletor de mês; tabela Professor / Horas extras mensais / Horas da média / "Ver detalhes"; linha de totais; botões Exportar PDF / Excel |
| Folha individual | `/rh/folhas/:professorId` | Select de professor + seletor de mês; cards de totais separados; tabelas de extras e de média; Editar por linha; exportar |
| Modal: Editar registro (RH) | — | Mesmos campos do formulário do professor; indicação "Última alteração por … em …" |
| Planilha de média | `/rh/media` | Seletor de mês; tabela Professor / Reuniões coletivas / Reuniões individuais / Reuniões de pais / Total da média; expandir linha para ver registros |

### 13.6. Administrador

**Menu:** Painel · Usuários · Sair

| Tela | Rota | Elementos |
|---|---|---|
| Painel | `/admin` | Cards: total de usuários e por perfil; atalhos "Novo usuário" e "Gerenciar usuários" |
| Usuários | `/admin/usuarios` | Busca por nome/e-mail; filtro por perfil e situação; tabela Nome / E-mail / Perfil / Situação / Ações (Editar, Desativar/Reativar) |
| Modal: Novo/Editar usuário | — | Nome, E-mail (não editável na edição), Perfil (select único) |
| Modal: Confirmar desativação | — | Aviso de que o usuário perderá o acesso |

### 13.7. Fluxos de navegação por perfil

- **Professor:** Login → Painel → (Folha de ponto → Adicionar/Editar/Exportar) | (Reuniões → Detalhe) | (Plantões → filtros → Detalhe).
- **Coordenador:** Login → Painel → Reuniões → Criar reunião | Detalhe → Registrar presença → Confirmar → Atribuir horas.
- **RH:** Login → Painel → Relatório geral → (Exportar) | (Ver detalhes → Folha individual → Editar/Exportar) | Planilha de média.
- **Administrador:** Login → Painel → Usuários → Novo/Editar/Desativar.

---

## 14. Modelagem de dados

### 14.1. Análise de agrupamento das entidades sugeridas

| Entidade sugerida | Decisão | Justificativa |
|---|---|---|
| Usuários + Professores | **Agrupar** em `Usuario` | A especificação não define atributos exclusivos de professor; "professor" é um perfil. Se surgirem atributos específicos (ex.: turmas), cria-se `PerfilProfessor` no futuro. |
| Atividades extras + Registros da planilha de média | **Agrupar** em `LancamentoHoras` com campo `controle` (`EXTRA`/`MEDIA`) | Têm os mesmos atributos (data, horários, duração, categoria). A reunião de pais é lançada pelo mesmo formulário e vai para a média: uma única entidade evita duplicar lógica. A separação é garantida pelo campo `controle` derivado da categoria (RN06) e por consultas sempre filtradas por ele. |
| Presenças + Professores participantes | **Agrupar** dentro de `LancamentoHoras` (origem `REUNIAO`, com `reuniaoId`) | A presença só tem efeito ao gerar horas. A chave única `(reuniaoId, professorId)` implementa a prevenção de duplicidade (RN12). O destinatário de reunião individual fica em `Reuniao.professorDestinatarioId`. Se no futuro for necessário registrar presença sem horas (ou ausências justificadas), cria-se `PresencaReuniao`. |
| Reuniões | **Separada** | Ciclo de vida próprio (status, modalidade, destinatário). |
| Plantões | **Separada** (`Plantao` = bloco de disponibilidade) | |
| Agendamentos de alunos | **Separada** (`Agendamento`, filho de `Plantao`) | Um plantão contém vários atendimentos. |
| Categorias de atividades | **Catálogo fixo no código** (constante), não armazenado | Categorias e seu mapeamento para controle são regras de negócio estáveis e não editáveis na v1. Armazenar permitiria edição indevida da regra RN06. |

### 14.2. Diagrama de entidades

```mermaid
erDiagram
  USUARIO ||--o{ LANCAMENTO_HORAS : "possui (professorId)"
  USUARIO ||--o{ REUNIAO : "cria (coordenadorId)"
  USUARIO |o--o{ REUNIAO : "destinatário (individual)"
  REUNIAO ||--o{ LANCAMENTO_HORAS : "gera (origem REUNIAO)"
  CATEGORIA ||--o{ LANCAMENTO_HORAS : "classifica"
  PLANTAO ||--o{ AGENDAMENTO : "contém"
```

### 14.3. Entidades

#### Usuario
**Finalidade:** identificar quem acessa o sistema e seu perfil. **Armazenamento:** Firebase Authentication (compartilhado entre dispositivos), com perfil em *custom claim*.

| Atributo | Tipo | Observação |
|---|---|---|
| `uid` | string | Gerado pelo Firebase; chave primária |
| `nome` | string | `displayName` |
| `email` | string | Único |
| `perfil` | enum `professor` \| `coordenador` \| `rh` \| `admin` | Custom claim |
| `ativo` | boolean | Inverso de `disabled` no Firebase |
| `criadoEm` | string ISO 8601 | Metadado do Firebase |

**Relacionamentos:** 1:N com `LancamentoHoras` (professor); 1:N com `Reuniao` (coordenador criador); 0..1:N com `Reuniao` (destinatário).

#### Categoria (constante)
| Atributo | Tipo | Observação |
|---|---|---|
| `codigo` | enum | `PLANTAO_DUVIDAS`, `EVENTO_TEMATICO`, `REUNIAO_PAIS`, `OUTROS`, `REUNIAO_COLETIVA`, `REUNIAO_INDIVIDUAL` |
| `rotulo` | string | Texto exibido |
| `controle` | enum `EXTRA` \| `MEDIA` | RN06 |
| `lancavelPeloProfessor` | boolean | `false` para reuniões coletiva/individual (RN07) |
| `exigeEspecificacao` | boolean | `true` para `OUTROS` (RN09) |

```js
export const CATEGORIAS = {
  PLANTAO_DUVIDAS:    { rotulo: 'Plantão de dúvidas',          controle: 'EXTRA', lancavelPeloProfessor: true,  exigeEspecificacao: false },
  EVENTO_TEMATICO:    { rotulo: 'Eventos temáticos',           controle: 'EXTRA', lancavelPeloProfessor: true,  exigeEspecificacao: false },
  OUTROS:             { rotulo: 'Outros',                      controle: 'EXTRA', lancavelPeloProfessor: true,  exigeEspecificacao: true  },
  REUNIAO_PAIS:       { rotulo: 'Reunião de pais',             controle: 'MEDIA', lancavelPeloProfessor: true,  exigeEspecificacao: false },
  REUNIAO_COLETIVA:   { rotulo: 'Reunião pedagógica coletiva', controle: 'MEDIA', lancavelPeloProfessor: false, exigeEspecificacao: false },
  REUNIAO_INDIVIDUAL: { rotulo: 'Reunião individual',          controle: 'MEDIA', lancavelPeloProfessor: false, exigeEspecificacao: false },
};
```

#### LancamentoHoras
**Finalidade:** registro unitário de horas de um professor, seja hora extra ou hora da média.

| Atributo | Tipo | Observação |
|---|---|---|
| `id` | string (UUID) | PK |
| `professorId` | string | FK → `Usuario.uid` |
| `categoria` | enum (Categoria) | |
| `controle` | enum `EXTRA` \| `MEDIA` | Derivado de `categoria` (nunca informado pelo usuário) |
| `especificacao` | string \| null | Obrigatório se `OUTROS` |
| `data` | string `AAAA-MM-DD` | |
| `mesReferencia` | string `AAAA-MM` | Derivado da data (atividades) ou da reunião |
| `horaEntrada` | string `HH:mm` | |
| `horaSaida` | string `HH:mm` | |
| `duracaoMinutos` | integer | Calculado (atividades) ou atribuído (reuniões) |
| `observacao` | string \| null | |
| `origem` | enum `PROFESSOR` \| `REUNIAO` | |
| `reuniaoId` | string \| null | FK → `Reuniao.id`; único junto com `professorId` |
| `criadoPor` / `criadoEm` | string / ISO | Auditoria |
| `atualizadoPor` / `atualizadoPorPerfil` / `atualizadoEm` | string / enum / ISO \| null | Auditoria (RN19) |

#### Reuniao
| Atributo | Tipo | Observação |
|---|---|---|
| `id` | string (UUID) | PK |
| `modalidade` | enum `COLETIVA` \| `INDIVIDUAL` | |
| `titulo` | string | |
| `descricao` | string | |
| `data` | string `AAAA-MM-DD` | |
| `horaEntrada` / `horaSaida` | string `HH:mm` | |
| `duracaoMinutos` | integer | Calculada pelos horários |
| `mesReferencia` | string `AAAA-MM` | [DEFINIDO] como campo do formulário |
| `professorDestinatarioId` | string \| null | Obrigatório se `INDIVIDUAL` |
| `status` | enum `AGENDADA` \| `REALIZADA` \| `CANCELADA` | [PENDENTE P02] |
| `coordenadorId` | string | FK → `Usuario.uid` |
| `criadoEm` / `atualizadoEm` | ISO | |

#### Plantao (dados fictícios)
| Atributo | Tipo | Observação |
|---|---|---|
| `id` | string | PK |
| `professorRef` | string | Identificador do professor fictício (ver P14) |
| `professorNome` | string | Ex.: "Teacher Júlia" |
| `diaSemana` | integer 1–6 | 1 = segunda … 6 = sábado |
| `horaInicio` / `horaFim` | string `HH:mm` | |

#### Agendamento (dados fictícios)
| Atributo | Tipo | Observação |
|---|---|---|
| `id` | string | PK |
| `plantaoId` | string | FK → `Plantao.id` (dá professor e dia) |
| `alunoNome` | string | Fictício |
| `turma` | string | Fictício |
| `horaInicio` | string `HH:mm` | Dentro do intervalo do plantão |
| `duracaoMinutos` | 30 \| 60 | RN26 |
| `observacao` | string | Dúvida do aluno |
| `status` | enum `PENDENTE` \| `CONFIRMADO` \| `CANCELADO` | RN26 |

### 14.4. Organização por professor e mês

- Todo `LancamentoHoras` carrega `professorId` e `mesReferencia`. A folha de um professor em um mês é a consulta `professorId = X AND mesReferencia = 'AAAA-MM'`, separada por `controle`.
- Totais **não são armazenados**: são sempre calculados a partir dos lançamentos (evita inconsistência após edições).
- Atividades: `mesReferencia = data.substring(0, 7)`. Reuniões: `mesReferencia` da reunião (RN15).
- No banco futuro: índice composto `(professorId, mesReferencia, controle)` e índice único `(reuniaoId, professorId)`.

### 14.5. Estrutura no localStorage

Chaves com prefixo e versão, cada uma contendo um array JSON:

| Chave | Conteúdo |
|---|---|
| `cth:v1:meta` | `{ "schemaVersion": 1, "seedPlantoesCarregadoEm": "..." }` |
| `cth:v1:lancamentos` | `LancamentoHoras[]` (todos os professores daquele navegador) |
| `cth:v1:reunioes` | `Reuniao[]` |
| `cth:v1:plantoes` | `Plantao[]` (seed) |
| `cth:v1:agendamentos` | `Agendamento[]` (seed) |

Usuários **não** ficam no localStorage: vêm do Firebase pela API.

### 14.6. Exemplos JSON

**Atividade extra (Horas extras):**
```json
{
  "id": "6f1c2a9e-4b7d-4e1a-9a3e-2c1f0b7d8e11",
  "professorId": "uid_prof_julia",
  "categoria": "PLANTAO_DUVIDAS",
  "controle": "EXTRA",
  "especificacao": null,
  "data": "2026-12-07",
  "mesReferencia": "2026-12",
  "horaEntrada": "18:00",
  "horaSaida": "20:30",
  "duracaoMinutos": 150,
  "observacao": "Plantão de revisão para a prova final",
  "origem": "PROFESSOR",
  "reuniaoId": null,
  "criadoPor": "uid_prof_julia",
  "criadoEm": "2026-12-07T23:41:10.000Z",
  "atualizadoPor": null,
  "atualizadoPorPerfil": null,
  "atualizadoEm": null
}
```

**Reunião de pais (direcionada à média):**
```json
{
  "id": "a2d4...",
  "professorId": "uid_prof_julia",
  "categoria": "REUNIAO_PAIS",
  "controle": "MEDIA",
  "data": "2026-12-10",
  "mesReferencia": "2026-12",
  "horaEntrada": "19:00",
  "horaSaida": "20:00",
  "duracaoMinutos": 60,
  "observacao": null,
  "origem": "PROFESSOR",
  "reuniaoId": null
}
```

**Reunião coletiva:**
```json
{
  "id": "r-2026-12-coletiva",
  "modalidade": "COLETIVA",
  "titulo": "Reunião pedagógica de dezembro",
  "descricao": "Planejamento do semestre e avaliação das turmas",
  "data": "2026-12-12",
  "horaEntrada": "09:00",
  "horaSaida": "11:00",
  "duracaoMinutos": 120,
  "mesReferencia": "2026-12",
  "professorDestinatarioId": null,
  "status": "REALIZADA",
  "coordenadorId": "uid_coord",
  "criadoEm": "2026-12-01T13:00:00.000Z",
  "atualizadoEm": "2026-12-12T11:15:00.000Z"
}
```

**Lançamento de média gerado pela reunião:**
```json
{
  "id": "c91e...",
  "professorId": "uid_prof_bianca",
  "categoria": "REUNIAO_COLETIVA",
  "controle": "MEDIA",
  "data": "2026-12-12",
  "mesReferencia": "2026-12",
  "horaEntrada": "09:00",
  "horaSaida": "11:00",
  "duracaoMinutos": 120,
  "origem": "REUNIAO",
  "reuniaoId": "r-2026-12-coletiva",
  "criadoPor": "uid_coord",
  "criadoEm": "2026-12-12T11:15:00.000Z"
}
```

**Seed de plantões:**
```json
{
  "plantoes": [
    { "id": "p1", "professorRef": "julia",  "professorNome": "Teacher Júlia",  "diaSemana": 1, "horaInicio": "18:00", "horaFim": "20:00" },
    { "id": "p2", "professorRef": "julia",  "professorNome": "Teacher Júlia",  "diaSemana": 3, "horaInicio": "18:00", "horaFim": "20:00" },
    { "id": "p3", "professorRef": "bianca", "professorNome": "Teacher Bianca", "diaSemana": 2, "horaInicio": "17:00", "horaFim": "20:00" },
    { "id": "p4", "professorRef": "kevin",  "professorNome": "Teacher Kevin",  "diaSemana": 4, "horaInicio": "18:00", "horaFim": "21:00" }
  ],
  "agendamentos": [
    { "id": "a1", "plantaoId": "p1", "alunoNome": "Aluno Fictício 1", "turma": "Turma Demo A", "horaInicio": "18:00", "duracaoMinutos": 30, "observacao": "Dúvida em Present Perfect",      "status": "CONFIRMADO" },
    { "id": "a2", "plantaoId": "p1", "alunoNome": "Aluno Fictício 2", "turma": "Turma Demo B", "horaInicio": "18:30", "duracaoMinutos": 60, "observacao": "Revisão de listening",         "status": "PENDENTE" },
    { "id": "a3", "plantaoId": "p3", "alunoNome": "Aluno Fictício 3", "turma": "Turma Demo C", "horaInicio": "17:00", "duracaoMinutos": 60, "observacao": "Preparação para speaking test", "status": "CANCELADO" }
  ]
}
```
> Nomes de turmas e alunos devem ser claramente fictícios, sem reproduzir nomenclaturas internas do CNA.

### 14.7. Carga inicial dos dados demonstrativos

- Arquivo `frontend/src/data/seedPlantoes.json` versionado no projeto.
- Na inicialização, se `cth:v1:meta.seedPlantoesCarregadoEm` não existir, o repositório grava plantões e agendamentos.
- Botão discreto (painel do admin ou rodapé em modo demo) **"Restaurar dados de demonstração"** para resetar antes da apresentação. [RECOMENDAÇÃO]

### 14.8. Mapeamento para banco futuro

| Entidade | Firestore | MySQL |
|---|---|---|
| Usuario | Firebase Auth + coleção `usuarios/{uid}` | tabela `usuarios` |
| LancamentoHoras | `lancamentos/{id}` com índice composto | tabela `lancamentos_horas` + `UNIQUE(reuniao_id, professor_id)` |
| Reuniao | `reunioes/{id}` | tabela `reunioes` |
| Plantao / Agendamento | `plantoes/{id}` e subcoleção `agendamentos` | tabelas `plantoes`, `agendamentos` |

---

## 15. Arquitetura

### 15.1. Visão geral

```mermaid
flowchart LR
  subgraph Navegador
    UI[React: pages / components / layouts]
    CTX[contexts + hooks]
    DOM[domain: regras de negócio puras]
    REPO[repositories]
    LS[(localStorage)]
    EXP[exporters PDF/Excel]
    UI --> CTX --> DOM
    CTX --> REPO --> LS
    UI --> EXP
  end
  subgraph Servidor Node
    API[Express: routes → middlewares → controllers → services]
  end
  FBA[(Firebase Authentication)]
  UI -- login / reset / sessão --> FBA
  REPO -- usuários (fetch + ID token) --> API
  API -- Admin SDK: criar usuário, claims --> FBA
```

### 15.2. Responsabilidades por camada

| Camada | Responsabilidade | Não deve |
|---|---|---|
| **pages** | Compor telas, ligar componentes a hooks | Conter regras de negócio ou acessar localStorage |
| **components** | Elementos visuais reutilizáveis (tabela, card, modal, seletor de mês) | Conhecer a fonte dos dados |
| **layouts** | Estrutura com menu lateral por perfil | |
| **contexts** | `AuthContext` (usuário, perfil, login/logout) | |
| **hooks** | `useLancamentos(professorId, mes)`, `useReunioes()`, `usePlantoes(filtros)`; orquestram domínio + repositório | Implementar regras |
| **domain** | Funções puras: `calcularDuracaoMinutos`, `minutosParaDecimal`, `controleDaCategoria`, `validarLancamento`, `filtrarAtribuiveis` (RN12), `totaisDoMes`, `podeEditar(usuario, lancamento)` | Depender de React, navegador ou rede |
| **repositories** | Interface única de dados (`listar`, `salvar`, `remover`…). Implementação v1: `localStorage`; futura: `api` | Validar regras de negócio |
| **services** | `firebase.js` (init + auth), `apiClient.js` (fetch com ID token), `exporters/` (PDF/Excel) | |
| **Back-end** | Operações que exigem privilégio de servidor: Admin SDK do Firebase (contas e perfis) | Simular persistência dos dados operacionais |

**Princípio:** as regras ficam em `domain/`, escrito em JavaScript puro e sem dependências. Isso permite, no futuro, mover o mesmo módulo para o back-end (ou compartilhá-lo) quando os dados forem para o servidor; nesse momento, a validação passa a ser feita **também** no servidor, que é onde ela tem valor de segurança.

### 15.3. O que passa pela API na v1 e o que opera localmente

| Funcionalidade | v1 | Motivo |
|---|---|---|
| Login, logout, recuperação de senha, sessão | **Firebase SDK no cliente** | Fluxo padrão do Firebase; não requer servidor |
| Criar usuário com perfil | **API** | Criar conta pelo SDK de cliente faz login automático na conta nova (derrubando a sessão do admin) e não permite definir perfil seguro. O Admin SDK só pode rodar no servidor |
| Definir/alterar perfil (custom claim) | **API** | Só o Admin SDK pode gravar claims; o perfil fica no token e é **compartilhado entre dispositivos** |
| Listar usuários / professores | **API** | Necessário para coordenador (presença), RH (relatórios) e admin |
| Desativar/reativar conta | **API** | Admin SDK |
| Lançamentos, reuniões, presenças | **Local** | Decisão do projeto: localStorage na v1 |
| Plantões (seed) | **Local** | Dados fictícios |
| Exportação PDF/Excel | **Local (navegador)** | Os dados estão no navegador; o servidor não tem acesso a eles |

Assim, o Node.js tem papel real e justificável (gerenciamento seguro de contas e perfis), sem endpoints fictícios para dados que não estão no servidor.

### 15.4. Endpoints da API (v1)

| Método | Rota | Perfis | Descrição |
|---|---|---|---|
| GET | `/api/health` | público | Verificação de funcionamento |
| GET | `/api/usuarios?perfil=professor&ativo=true` | admin, coordenador, rh | Listar usuários (coordenador e RH recebem apenas professores) |
| POST | `/api/usuarios` | admin | Criar usuário `{ nome, email, perfil }` |
| PATCH | `/api/usuarios/:uid` | admin | Alterar nome/perfil |
| PATCH | `/api/usuarios/:uid/situacao` | admin | `{ ativo: boolean }` |

**Pipeline de cada requisição:** `autenticar` (verifica ID token com `admin.auth().verifyIdToken`) → `autorizar(...perfis)` (confere claim) → `validar(schema)` → controller → service → resposta. Erros centralizados em `tratarErros`.

**Primeiro administrador:** script `backend/scripts/criarAdmin.js` executado uma vez, que define a claim `perfil: 'admin'` em uma conta existente. Não há rota pública para isso.

### 15.5. Estrutura de pastas

```
cnaTeachersHub/
├── docs/
│   └── PLANEJAMENTO.md
├── frontend/                       # Vite + React
│   ├── index.html
│   ├── .env.example                # VITE_FIREBASE_*, VITE_API_URL
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── routes/                 # definição das rotas e guards
│       │   ├── AppRoutes.jsx
│       │   ├── RotaProtegida.jsx   # exige autenticação
│       │   └── RotaPorPerfil.jsx   # exige perfil
│       ├── layouts/                # LayoutAutenticado, LayoutPublico
│       ├── pages/
│       │   ├── auth/               # Login, RecuperarSenha
│       │   ├── professor/          # Painel, FolhaPonto, Reunioes, Plantoes
│       │   ├── coordenador/        # Painel, Reunioes, DetalheReuniao, Presenca
│       │   ├── rh/                 # Painel, RelatorioGeral, FolhaIndividual, PlanilhaMedia
│       │   ├── admin/              # Painel, Usuarios
│       │   └── comum/              # AcessoNegado, NaoEncontrada
│       ├── components/
│       │   ├── ui/                 # Botao, Card, Modal, Tabela, Badge, Toast
│       │   ├── SeletorMes.jsx
│       │   ├── FormAtividade.jsx
│       │   ├── FormReuniao.jsx
│       │   └── AgendaSemanal.jsx
│       ├── contexts/               # AuthContext
│       ├── hooks/                  # useAuth, useLancamentos, useReunioes, usePlantoes, useUsuarios
│       ├── domain/                 # regras de negócio puras + testes
│       │   ├── categorias.js
│       │   ├── horas.js
│       │   ├── lancamentos.js
│       │   ├── reunioes.js
│       │   └── permissoes.js
│       ├── repositories/
│       │   ├── index.js            # escolhe a implementação (local | api)
│       │   ├── local/              # lancamentosRepo, reunioesRepo, plantoesRepo, storage.js
│       │   └── api/                # usuariosRepo (v1); demais no futuro
│       ├── services/
│       │   ├── firebase.js
│       │   ├── apiClient.js
│       │   └── exporters/          # pdfFolha, excelFolha, pdfGeral, excelGeral
│       ├── data/seedPlantoes.json
│       ├── utils/                  # formatarData, formatarHoras, uuid
│       └── styles/                 # variáveis CSS (tokens), global.css
└── backend/                        # Node + Express
    ├── .env.example                # FIREBASE_PROJECT_ID, credenciais, CORS_ORIGIN, PORT
    ├── scripts/criarAdmin.js
    └── src/
        ├── server.js
        ├── app.js
        ├── config/                 # firebaseAdmin.js, env.js
        ├── routes/                 # usuarios.routes.js, health.routes.js
        ├── controllers/            # usuarios.controller.js
        ├── services/               # usuarios.service.js (Admin SDK)
        ├── middlewares/            # autenticar.js, autorizar.js, validar.js, tratarErros.js
        └── validators/             # usuarios.validator.js
```

### 15.6. Bibliotecas sugeridas [RECOMENDAÇÃO]

| Uso | Biblioteca |
|---|---|
| Build do front | Vite |
| Rotas | React Router |
| Calendário | FullCalendar (React) ou componente próprio simples de mês |
| PDF | jsPDF + jspdf-autotable |
| Excel | ExcelJS (ou SheetJS a partir do CDN oficial — a versão no npm está desatualizada) |
| Testes de domínio | Vitest |
| Testes de componentes | React Testing Library |
| API | Express, firebase-admin, cors, zod (validação), dotenv |
| Testes da API | Vitest/Jest + Supertest |

Estilização: CSS3 com variáveis (tokens de cor, espaçamento) e CSS Modules — atende ao requisito de HTML5/CSS3 sem framework visual pesado.

---

## 16. Planejamento técnico

### 16.1. Decisões técnicas principais

| # | Decisão | Motivo |
|---|---|---|
| D1 | Perfil armazenado como custom claim no Firebase | Compartilhado entre dispositivos, verificável no servidor, não editável pelo usuário |
| D2 | Back-end restrito a gerenciamento de contas na v1 | Única operação que exige privilégio de servidor; evita API fictícia |
| D3 | Regras em `domain/` puro | Testável, reaproveitável no back-end futuro |
| D4 | Padrão Repository | Troca localStorage → API sem alterar telas |
| D5 | Durações em minutos inteiros | Precisão nos totais |
| D6 | Entidade única `LancamentoHoras` com `controle` | Simplicidade sem misturar totais |
| D7 | Exportação no navegador | Dados residem no navegador na v1 |
| D8 | Totais sempre calculados | Consistência após edições |

### 16.2. Estratégia de demonstração

Como os dados operacionais ficam no navegador, **toda a demonstração deve ocorrer no mesmo navegador e computador**, alternando entre as contas (professor → coordenador → RH → admin). Contas de demonstração recomendadas:

| Conta | Perfil |
|---|---|
| admin.demo@… | Administrador |
| coord.demo@… | Coordenador |
| rh.demo@… | RH |
| julia.demo@…, bianca.demo@…, kevin.demo@… | Professores |

Roteiro sugerido: (1) admin cadastra um professor; (2) professor lança plantão 18:00–20:30 e reunião de pais; (3) coordenador cria reunião coletiva e atribui a 3 professores; tenta atribuir de novo e é bloqueado; (4) professor vê totais separados e reuniões; consulta plantões de outro professor; (5) RH vê relatório geral, detalha, edita e exporta.

### 16.3. Padrões de código
- Componentes em PascalCase; hooks `useX`; funções de domínio em camelCase em português.
- Commits pequenos por funcionalidade; branch por sprint.
- Testes unitários obrigatórios para `domain/`.

---

## 17. Backlog

| ID | História de usuário | RF | Prior. | Sprint |
|---|---|---|:-:|:-:|
| US01 | Como usuário, quero fazer login com e-mail e senha para acessar meu painel | RF01, RF13, RF14b | M | 2 |
| US02 | Como usuário, quero recuperar minha senha | RF11 | M | 2 |
| US03 | Como usuário, quero sair do sistema | RF12 | M | 2 |
| US04 | Como admin, quero cadastrar colaboradores com perfil | RF02 | M | 2 |
| US05 | Como admin, quero editar e desativar contas | RF14 | M | 2 |
| US06 | Como professor, quero registrar uma atividade extra com duração calculada | RF03 | M | 3 |
| US07 | Como professor, quero editar e excluir minhas atividades | RF04, RF15 | M | 3 |
| US08 | Como professor, quero ver minha folha por mês com totais separados | RF05, RF16 | M | 3 |
| US09 | Como professor, quero que a reunião de pais vá para a média | RF03 (RN08) | M | 3 |
| US10 | Como coordenador, quero criar reuniões coletivas e individuais | RF07 | M | 4 |
| US11 | Como coordenador, quero ver reuniões em lista e calendário | RF18 | M | 4 |
| US12 | Como coordenador, quero registrar presença e atribuir horas sem duplicidade | RF08, RF09 | M | 4 |
| US13 | Como professor, quero ver minhas próximas reuniões e as anteriores | RF17 | M | 4 |
| US14 | Como coordenador, quero editar/cancelar reuniões | RF19 | S | 4 |
| US15 | Como professor, quero consultar plantões de qualquer professor, filtrando por dia | RF10, RF20, RF21 | M | 5 |
| US16 | Como RH, quero ver o relatório geral do mês | RF22 | M | 5 |
| US17 | Como RH, quero ver e editar a folha de um professor | RF23, RF24 | M | 5 |
| US18 | Como RH, quero consultar a planilha de média | RF25 | M | 5 |
| US19 | Como professor, quero exportar minha folha em PDF e Excel | RF06 | M | 6 |
| US20 | Como RH, quero exportar relatórios individual e geral | RF26, RF27 | M | 6 |
| US21 | Como usuário, quero um painel inicial com o resumo do meu perfil | RF28–RF31 | M | 3–6 (incremental) |
| US22 | Como apresentador, quero restaurar os dados de demonstração | RF21 | S | 5 |
| US23 | Aviso ao exceder frequência habitual de reuniões | RN17 | C | 7 (se P01 aprovada) |

---

## 18. Sprints

Duração sugerida: **1 semana por sprint** (ajustar ao calendário acadêmico — ver P16). A ordem minimiza retrabalho: base e autenticação primeiro; folha de ponto antes de reuniões (reuniões geram lançamentos); relatórios por último (consomem todos os dados).

| Sprint | Etapa | Objetivo | Atividades | Entregáveis | Critério de conclusão |
|---|---|---|---|---|---|
| **0** | 1 — Planejamento | Validar o planejamento | Revisar este documento; decidir pendências P01–P16; protótipo de baixa fidelidade das telas | Documento aprovado; wireframes | Pendências críticas (P02, P06, P11, P12) decididas |
| **1** | 2 — Configuração | Esqueleto executável | Criar Vite+React; Express; projeto Firebase; `.env.example`; ESLint/Prettier; layouts e menu por perfil; rotas vazias; módulo `storage.js` com versionamento; `domain/horas.js` com testes | Repositório rodando front e back; navegação entre telas vazias | `npm run dev` sobe ambos; testes de `horas.js` passam |
| **2** | 3 — Autenticação | Acesso seguro por perfil | Login, reset, logout, persistência; `AuthContext`; guards; middlewares `autenticar`/`autorizar`; rotas `/api/usuarios`; script do 1º admin; tela de usuários | Login funcional com 4 perfis; admin cria contas | CT01–CT04 e CT17 passam |
| **3** | 4 — Folha de ponto | Registro completo de atividades | `FormAtividade`; repositório de lançamentos; navegação mensal; totais separados; editar/excluir; painel do professor (cards) | Folha de ponto funcional | CT05–CT09 passam |
| **4** | 5 — Reuniões | Ciclo da reunião | CRUD de reuniões; lista e calendário; presença; confirmação; atribuição sem duplicidade; reuniões no painel do professor; painel do coordenador | Módulo de reuniões funcional | CT10–CT13 passam |
| **5** | 6 + 7a — Plantões e relatórios | Consulta e visão do RH | Seed + carga; agenda semanal; filtros; relatório geral; folha individual RH; edição RH; planilha de média; painel do RH | Plantões e telas do RH | CT14–CT16, CT18 passam |
| **6** | 7b — Exportações | Arquivos de saída | PDF/Excel individual (professor e RH) e geral; painel do admin | Exportações funcionais | CT19–CT20 passam; arquivos abrem no Excel/LibreOffice e leitor de PDF |
| **7** | 8 — Finalização | Qualidade e apresentação | Testes de regressão; correções; responsividade; acessibilidade básica; dados de demo; roteiro e slides da apresentação | Versão de apresentação | Todos os CTs passam; roteiro ensaiado em navegador limpo |

---

## 19. Testes

### 19.1. Estratégia
- **Unitários (Vitest):** todo o módulo `domain/` (cálculo, conversão, mapeamento de categorias, duplicidade, permissões).
- **API (Supertest):** autenticação/autorização de cada rota com tokens de perfis diferentes (Firebase Emulator Suite recomendado para não usar o projeto real).
- **Manuais/aceitação:** cenários abaixo, executados ao final de cada sprint.

### 19.2. Cenários de teste

| ID | Cenário | Pré-condições | Ação | Resultado esperado |
|---|---|---|---|---|
| CT01 | Login válido | Conta de professor ativa | Informa e-mail e senha corretos | Redirecionado a `/professor` |
| CT02 | Login inválido | — | Senha errada | Mensagem genérica; permanece no login |
| CT03 | Sessão persistente | Professor logado | Fecha e reabre o navegador | Continua logado |
| CT04 | Acesso sem permissão (interface) | Professor logado | Digita `/rh/relatorio-geral` na URL | Tela "Acesso negado" |
| CT05 | Cálculo 2h30 | Professor logado | Lança Plantão 18:00–20:30 | Duração exibida **2,50 h**; total de horas extras do mês +2,50 |
| CT06 | Reunião de pais → média | Professor logado | Lança Reunião de pais 19:00–20:00 | Total da média +1,00; total de extras inalterado |
| CT07 | Saída antes da entrada | Professor logado | Entrada 20:00, saída 18:00 | Erro de validação; não salva |
| CT08 | Outros sem especificação | Professor logado | Seleciona Outros e salva sem especificar | Erro "Especifique a atividade" |
| CT09 | Edição altera controle | Registro "Eventos temáticos" 2 h | Edita categoria para Reunião de pais | Extras −2,00; média +2,00 |
| CT10 | Atribuição coletiva | Reunião coletiva 2 h; 5 professores ativos | Marca 3 presentes e atribui | Os 3 têm +2,00 na média do mês de referência; os outros 2 inalterados; reunião "Realizada" |
| CT11 | Duplicidade bloqueada | CT10 executado | Abre a mesma reunião e tenta atribuir de novo aos mesmos 3 | Os 3 aparecem bloqueados; nenhum lançamento novo |
| CT12 | Atribuição parcial com já atribuídos | CT10 executado | Marca mais 1 professor (novo) e atribui | Só o novo recebe horas; mensagem informa os já atribuídos |
| CT13 | Visibilidade de reunião individual | Reunião individual para Bianca | Kevin acessa Reuniões | Kevin não vê a reunião; Bianca vê |
| CT14 | Plantões de outro professor | Seed carregado; Júlia logada | Seleciona "Teacher Kevin" | Exibe quinta 18:00–21:00 com alunos e status |
| CT15 | Filtro por dia | Seed carregado | Filtra "Segunda-feira" | Somente plantões de segunda |
| CT16 | Relatório geral do RH | 3 professores com lançamentos em dez/2026 | RH abre relatório geral de dez/2026 | Tabela com os professores e colunas separadas de extras e média; totais conferem com as folhas |
| CT17 | Acesso sem permissão (API) | Token de professor | `POST /api/usuarios` | HTTP 403 |
| CT18 | Edição pelo RH | Lançamento da Júlia | RH edita horário de saída | Total recalculado; registro mostra "alterado por RH em …" |
| CT19 | Exportação PDF individual | Professor com lançamentos em dez/2026 | Exporta dez/2026 em PDF | PDF com nome, mês, atividades, seções separadas e totais corretos |
| CT20 | Exportação Excel individual | Idem | Exporta em Excel | Arquivo abre corretamente; valores numéricos em decimal; totais separados |
| CT21 | Sem fechamento de mês | Lançamento em nov/2026 | Em dez/2026, professor navega a nov e edita | Edição permitida |
| CT22 | Conta desativada | Admin desativa conta | Usuário tenta logar | Login recusado |
| CT23 | Arredondamento | Três lançamentos de 20 min | Consulta total | **1,00 h** |
| CT24 | Professor não edita média de reunião | CT10 executado | Professor visualiza a aba média | Lançamento de reunião sem botões de editar/excluir |

---

## 20. Critérios de aceitação

| Funcionalidade | Critérios |
|---|---|
| Login e perfis | Dado um usuário ativo com perfil X, quando ele faz login, então é levado ao painel de X e o menu mostra apenas itens de X. Rotas de outros perfis retornam "Acesso negado" (interface) e 403 (API). |
| Cadastro de usuários | Somente o admin vê a tela; e-mail duplicado é recusado; o usuário criado consegue logar e cai no painel correto. |
| Registro de atividade | Duração calculada automaticamente e não editável; categoria "Outros" exige especificação; registro aparece imediatamente no mês da data e no controle correto. |
| Separação extras × média | Em nenhuma tela ou exportação aparece um total que some extras e média; reunião de pais nunca aparece no total de extras. |
| Navegação mensal | Setas trocam o mês e atualizam tabela e totais; meses anteriores continuam editáveis. |
| Reuniões | Reunião individual só aparece ao destinatário e ao coordenador; atribuição cria exatamente um lançamento por professor presente; reatribuição não duplica. |
| Plantões | Dados fictícios presentes na primeira execução; filtros por professor e dia funcionam combinados; status visualmente distinguíveis. |
| Relatórios RH | Totais do relatório geral iguais à soma das folhas individuais; detalhe acessível a partir da linha. |
| Exportações | PDF e Excel contêm: nome do professor, mês, atividades com categoria/data/horários/horas, totais de extras e de média separados; relatório geral contém todos os professores ativos. |
| Responsividade | Todas as telas utilizáveis em 360 px sem rolagem horizontal da página. |

---

## 21. Riscos e limitações

### 21.1. Limitações da arquitetura (v1)

| Limitação | Consequência | Mitigação na v1 |
|---|---|---|
| **localStorage é por navegador e dispositivo** | Um lançamento feito pelo professor no celular **não aparece** para o RH no computador da unidade. Reuniões criadas pelo coordenador só aparecem aos professores no mesmo navegador. | Demonstração em um único navegador alternando contas (16.2). Documentar claramente na apresentação. |
| **localStorage não é seguro nem isolado por usuário** | Qualquer pessoa usando aquele navegador pode ler/alterar os dados via ferramentas do desenvolvedor; as permissões de edição são aplicadas só pela interface. | Não há mitigação real no cliente — **é uma limitação assumida**, e não deve ser apresentada como segurança. A segurança real exige que os dados estejam no servidor (v2). |
| **Dados podem ser apagados** | Limpeza de dados do navegador, modo anônimo ou outro perfil do navegador perdem tudo. | Botão de restaurar seed (plantões); evitar modo anônimo na demo. |
| **Capacidade ~5 MB** | Suficiente para o protótipo (milhares de registros). | — |
| **Contas (Firebase) são compartilhadas, dados não** | Os usuários existem em qualquer dispositivo, mas seus registros não. | Explicar a divisão na apresentação. |

### 21.2. Riscos do projeto

| Risco | Prob. | Impacto | Resposta |
|---|:-:|:-:|---|
| Pendências não decididas atrasam o desenvolvimento | Média | Média | Seguir as recomendações provisórias e registrar a decisão |
| Escopo crescer (ex.: secretaria, valores em R$) | Média | Alta | Itens fora do escopo vão para o cap. 23 |
| Dificuldade com Firebase Admin/claims | Baixa | Alta | Fazer na Sprint 2; usar Emulator Suite |
| Exportação com layout ruim | Média | Baixa | Modelo simples em tabela; validar na Sprint 6 |
| Perda dos dados no dia da apresentação | Baixa | Alta | Seed + roteiro de recriação rápida; testar em navegador limpo |
| Uso indevido da marca CNA | Baixa | Média | Usar identidade neutra; confirmar autorização antes de usar logotipo (P17) |
| Credenciais do Firebase expostas no repositório | Média | Alta | `.env` no `.gitignore`; apenas `.env.example` versionado |

---

## 22. Pendências (pontos que precisam de definição)

Cada pendência mantém a **recomendação** como premissa provisória até ser validada.

| ID | Questão | Recomendação provisória | Impacto se mudar |
|---|---|---|---|
| **P01** | Frequências de reuniões (coletiva 1/mês, individual 1/mês por professor, pais 2/semestre) devem ser **bloqueadas** ou só **referência**? | Apenas referência, com **aviso não bloqueante**. Bloqueio rígido impediria registrar situações excepcionais legítimas. | Baixo (validação no domínio) |
| **P02** | Quais **status** de reunião e quando ocorre a atribuição? | Usar Agendada / Realizada / Cancelada. Atribuir horas apenas no fluxo de presença; ao atribuir, status → Realizada. Cancelada não permite atribuição. Edição de dados livre enquanto Agendada. | Médio (fluxo de reuniões) |
| **P03** | Reuniões individuais visíveis só ao coordenador e ao professor selecionado? | Sim (já descrito na seção 6.3 da especificação); confirmar se o RH também deve vê-las (hoje não vê). | Baixo |
| **P04** | Como distribuir os dados entre dispositivos ao abandonar o localStorage? | Mover lançamentos, reuniões e plantões para o servidor (Firestore ou MySQL), acessados exclusivamente pela API Express com os mesmos middlewares de autenticação/autorização. O cliente passa a usar `repositories/api`. Sem sincronização offline na v2. | Alto, mas isolado na camada de repositórios |
| **P05** | Como integrar um banco persistente? | **Firestore** se a prioridade for rapidez (mesmo ecossistema do Firebase, sem servidor de banco); **MySQL** se a instituição exigir modelo relacional/SQL. Em ambos: regras do `domain/` executadas no servidor, índice único `(reuniaoId, professorId)`, script de migração que lê um export JSON do localStorage. | Alto, isolado |
| **P06** | Como tratar alterações do RH nos registros dos professores? | Registrar autor/perfil/data da última alteração (já previsto no modelo) e exibir "alterado por RH". Definir: (a) se o professor pode reeditar um registro alterado pelo RH; (b) se precisa ser notificado; (c) se é necessário histórico completo (valor anterior). | Médio |
| **P07** | O "mês de referência" da reunião pode diferir do mês da data? Em que casos? | Preencher automaticamente com o mês da data e permitir alteração. | Baixo |
| **P08** | Regra de arredondamento oficial (ex.: 20 min = 0,33 h) | Armazenar minutos; exibir 2 casas; somar antes de arredondar. Confirmar com o RH se há outra prática (ex.: frações de 15 min). | Baixo |
| **P09** | Atividades que atravessam a meia-noite, datas futuras e sobreposição de horários | Não permitir atravessar a meia-noite; permitir datas futuras? → recomenda-se **não** (registro de algo realizado); sobreposição com outro lançamento → aviso não bloqueante. | Baixo |
| **P10** | O RH pode **excluir** ou **criar** registros em nome do professor? | A especificação concede apenas edição. Manter só edição até confirmação. | Baixo |
| **P11** | O professor pode editar/excluir registros de média gerados por reunião? E o coordenador pode **desfazer** uma atribuição (professor marcado por engano)? | Professor não pode. Coordenador pode remover a atribuição de um professor específico (ex.: marcado por engano), com confirmação; como não há fechamento de mês, a remoção é possível a qualquer tempo. | Médio |
| **P12** | Como o usuário recém-cadastrado define a senha inicial? | Admin cadastra sem senha; o usuário usa "Esqueci minha senha" no primeiro acesso (ou a API gera o link de definição para o admin repassar). Evita que o admin conheça senhas. | Baixo |
| **P13** | Exclusão de usuários e mudança de perfil de quem já tem registros | Não excluir; apenas desativar (preserva histórico). Mudança de perfil permitida, mantendo os registros antigos visíveis ao RH. Professores desativados aparecem nos relatórios apenas nos meses em que têm registros. | Médio |
| **P14** | Professores dos plantões fictícios devem corresponder às contas de demonstração? | Manter independentes na v1 (`professorRef` próprio); opcionalmente usar os mesmos nomes das contas demo para coerência na apresentação. | Baixo |
| **P15** | Os plantões (no futuro, reais) devem gerar horas extras automaticamente? | Não na v1; avaliar quando o módulo real existir (o horário de plantão disponível pode não coincidir com o efetivamente cumprido). | Alto no futuro |
| **P16** | Prazo da entrega acadêmica e tamanho da equipe | Necessário para ajustar a duração das sprints. | Cronograma |
| **P17** | Uso da marca/logotipo CNA na interface e nos PDFs | Identidade visual neutra até autorização. | Baixo |
| **P18** | Layout exigido para as exportações (se o RH já usa um modelo de planilha) | Seguir o modelo atual do RH, se fornecido; senão, tabela simples. | Baixo |

---

## 23. Melhorias e funcionalidades futuras

| Prioridade | Melhoria |
|:-:|---|
| Alta | Persistência centralizada (Firestore/MySQL) via API, com regras de negócio e autorização no servidor (P04/P05) |
| Alta | Perfil de **secretaria**: cadastro de disponibilidade, agendamento de alunos e alteração de status dos plantões |
| Alta | Notificações (e-mail/push) de cancelamentos de plantão e lembretes de lançamento — substitui as mensagens de WhatsApp |
| Média | Histórico completo de alterações (auditoria) |
| Média | Painel do professor com agenda do dia (reuniões + plantões) |
| Média | Fechamento/conferência mensal opcional pelo RH (se o negócio passar a exigir) |
| Média | Lista de presença digital por QR Code na reunião coletiva |
| Baixa | Múltiplas unidades |
| Baixa | Múltiplos perfis por usuário |
| Baixa | Cálculo de valores (R$) de horas extras e média, se o RH desejar |
| Baixa | Aplicativo PWA / mobile |
| Baixa | Integração com a plataforma de chamadas do CNA (dependente de autorização e API oficial) |

---

## 24. Suposições assumidas

Itens não definidos na especificação e adotados provisoriamente neste planejamento (todos rastreáveis às pendências):

1. A unidade funciona de segunda a sábado (dias exibidos na agenda de plantões).
2. Uma atividade ocorre dentro de um único dia (P09).
3. O mês de referência de uma atividade extra é o mês da sua data.
4. O coordenador lista apenas professores **ativos** para presença.
5. O RH não acessa os módulos de reuniões e plantões (não previsto).
6. O coordenador não lança atividades extras próprias (não previsto).
7. Os valores monetários não fazem parte do sistema.
8. A especificação lista "Reunião de pais" como categoria lançável pelo professor **e** como parte da planilha de média; ambas as condições são atendidas pelo direcionamento automático (RN08).
