# Scheduler

Aplicação web de agendamento adaptada para um cenário de consultas odontológicas, desenvolvida como projeto para a disciplina **Desenvolvimento Front-end Avançado** (PUC-Rio). Pacientes marcam e cancelam consultas escolhendo dia, tipo de atendimento, profissional e horário. Profissionais acompanham a própria agenda e gerenciam as permissões das contas.

O projeto é **somente frontend**: o backend é simulado por *mocks* injetados na aplicação. Os dados iniciais são lidos de arquivos JSON, como se viessem de um servidor, e as alterações ficam guardadas no navegador. Assim, tudo funciona sem servidor e pode ser trocado por uma API real sem alterar as telas.


## Funcionalidades

**Página inicial**
- Apresentação da clínica, com uma ilustração de calendário e atalhos para entrar ou criar conta.

**Cadastro e login**
- Cadastro com validação em tempo real: mensagens em vermelho embaixo de cada campo e máscara automática de telefone.
- Login com um painel expansível de contas de demonstração (uma de paciente e uma de profissional), com botão que preenche e-mail e senha.
- Botão para mostrar ou ocultar a senha.

**Agenda do paciente** (`/calendar`)
- Calendário do mês, com navegação entre meses. Dias passados e fins de semana ficam bloqueados.
- O dia escolhido fica no endereço (`/calendar/2026-12-29`), então pode ser recarregado ou compartilhado.
- Agendamento em três etapas, no mesmo painel:
  1. Tipo de consulta: **Rotina**, **Retorno** ou **Urgência**.
  2. Profissional.
  3. Horário, com os horários ocupados visíveis e desabilitados.
- Lista "Minhas consultas", com a cor de cada consulta definida pelo tipo. O cancelamento pede confirmação.

**Agenda do profissional** (`/calendar`)
- Lista das consultas que os pacientes marcaram com ele.
- Ao clicar em um dia do calendário, a lista mostra só as consultas daquele dia.

**Configurações** (`/settings`)
- Menu lateral fixo que leva a cada seção.
- Alteração de nome e de senha, com confirmação antes de salvar.
- **Permissões** (apenas profissionais): tabela de usuários com ordenação por coluna. A função de cada conta (Paciente ou Profissional) é alterada por um seletor, e as mudanças só são aplicadas ao salvar.
- Os botões de salvar ficam desabilitados enquanto não há alterações.

**Em toda a aplicação**
- Notificações (*toasts*) de sucesso no topo da tela.
- Dicas (*tooltips*) nos botões de ícone.
- Mensagens de carregamento, de lista vazia e de erro ao carregar dados, com opção de tentar novamente.
- Página 404 para endereços inexistentes. O link "Contate-nos" da página inicial leva a ela, como demonstração.
- Janela de confirmação própria, no lugar do `confirm` do navegador.
- Tema claro e escuro, seguindo a preferência do sistema.
- Layout responsivo para celular.


## Tecnologias

| Ferramenta | Uso |
|---|---|
| [React 19](https://react.dev) | Interface |
| [Vite 8](https://vite.dev) | Servidor de desenvolvimento e build |
| [React Router](https://reactrouter.com) | Rotas |
| [react-icons](https://react-icons.github.io/react-icons) | Ícones (conjuntos Lucide e Tabler) |
| CSS puro com variáveis | Estilos, tema claro e escuro |
| ESLint | Padronização do código |


## Como executar

**Requisito:** Node.js **20.19+** ou **22.12+**. O arquivo `.nvmrc` indica a versão. Com o [nvm](https://github.com/nvm-sh/nvm), basta rodar `nvm use`.

```bash
npm install      # instala as dependências
npm run dev      # inicia em http://localhost:5173
```

Outros comandos:

```bash
npm run build    # gera a versão de produção em dist/
npm run preview  # serve a versão de produção localmente
npm run lint     # verifica o código com o ESLint
```

### Contas de demonstração

A tela de login mostra duas contas prontas para uso. Outras contas de exemplo, de pacientes e de profissionais, estão em `public/data/users.json`:

| Tipo de conta | E-mail | Senha |
|---|---|---|
| Paciente | marcelo.barbosa@exemplo.com | `demo1234` |
| Profissional | isabela.silva@sorriclinic.com | `prof1234` |

Os pacientes de exemplo já começam com consultas marcadas com todos os profissionais (`public/data/appointments.json`), para demonstrar a agenda e o filtro por dia.

### Reiniciar os dados

Contas, consultas e sessão ficam salvas no `localStorage` do navegador. Para voltar ao estado inicial, abra o console do navegador (F12) e rode:

```js
localStorage.clear()
```


## Estrutura do projeto

```
public/data/             Dados de exemplo em JSON (contas e consultas)
src/
├── App.jsx              Rotas e injeção dos serviços (mocks)
├── index.css            Variáveis de cores, tema escuro e estilos globais
├── components/          Componentes reutilizáveis em qualquer tela
│   ├── common/          Marca (logo)
│   ├── layout/          Cabeçalho e rodapé
│   └── ui/              Button, Input, Toast, ConfirmDialog, Tooltip, StatusMessage
├── features/            Regras e componentes de cada área do sistema
│   ├── auth/            Login, cadastro, sessão, menu do usuário
│   ├── calendar/        Calendário, agendamento, lista de consultas
│   └── settings/        Formulários de conta e permissões
├── pages/               Uma pasta por página (inclui a página 404); montam os componentes das features
├── hooks/               Hooks compartilhados (ex.: useFormFields)
└── utils/               Funções utilitárias (ex.: máscara de telefone, leitura de JSON)
```

Cada feature segue a mesma organização interna: `components/`, `services/` e `utils/`.


## Arquitetura

### Backend simulado e injetado

Cada feature tem um **serviço** com a mesma interface que uma API real teria:

- `mockAuthService`: login, cadastro, contas e permissões.
- `mockCalendarService`: consultas e horários disponíveis.

Os serviços são entregues às telas pelo contexto do React, em `App.jsx`:

```jsx
<AuthServiceContext value={mockAuthService}>
  <CalendarServiceContext value={mockCalendarService}>
    ...
```

As telas usam apenas `useAuthService()` e `useCalendarService()`, sem saber se os dados vêm de um mock ou de uma API. Para conectar um backend real, basta criar um serviço com os mesmos métodos e trocá-lo nessas duas linhas. Os métodos esperados estão descritos no comentário do início de cada arquivo de mock.

Na primeira leitura, os mocks buscam os dados de exemplo em `public/data/` com `fetch` (função `fetchJson`) e depois guardam as alterações no `localStorage`. Eles simulam um tempo de resposta e devolvem erros com mensagens prontas para exibir. Quando o erro é de um campo específico, como "Este e-mail já está cadastrado.", ele indica o campo em `error.field`, para a mensagem aparecer embaixo dele.
