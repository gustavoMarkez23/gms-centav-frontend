# Frontend Roadmap — Cash Hub

> **Dinâmica de trabalho:** Checklist estrito de uma sub-etapa por vez.
> Nenhum código é gerado sem autorização explícita do responsável.

---

## Fase 0 — Setup Base e Estrutura

> **Status: Pendente de verificação**
>
> A camada `presentation/` está criada e aprovada visualmente.
> Os aliases específicos abaixo **ainda não foram configurados** — atualmente
> apenas `@/*` → `src/*` existe em `tsconfig.app.json` e `vite.config.ts`.

- [ ] **0.1** Adicionar aliases no `tsconfig.app.json` e `vite.config.ts`:
  - `@domain`      → `src/domain`
  - `@application` → `src/application`
  - `@infra`       → `src/infra`
  - `@presentation`→ `src/presentation`

> **Decisão:** podemos pular os aliases e continuar usando `@/domain`, `@/application`,
> etc. via o alias `@/*` existente. Aguardando sua preferência antes de avançar.

---

## Fase 1 — Domínio e Tipagem de Contratos

> Fonte de verdade: interfaces TypeScript puras, sem dependência de framework.
> Espelham exatamente os contratos do back-end.

- [x] **1.1 [IMPL]** Criar as interfaces de domínio em `src/domain/models/`:
  - `Expense` — mapeamento 1:1 com `ExpenseProps` do back-end
  - `Category` — extraída do campo `category` da entidade
  - `ExpenseStatus` — union type `'PAID' | 'PENDING'`
  - `ExpenseSummary` — modelo de domínio para o endpoint `/summary`

- [x] **1.2 [IMPL]** Criar os tipos de contrato de API em `src/domain/contracts/`:
  - `GetExpensesRequest` / `GetExpensesResponse` (paginação + filtros de data)
  - `GetExpensesSummaryRequest` / `GetExpensesSummaryResponse`
  - `CreateExpenseRequest`
  - `UpdateExpenseStatusRequest`
  - `GetCategoriesResponse` / `CreateCategoryRequest`
  - `ExpenseApiShape` / `ExpenseSummaryApiShape` / `CategoryApiShape` (shapes raw da API)

---

## Fase 2 — Infraestrutura e Adaptação de Dados

> Isola todos os detalhes de rede. A camada `presentation` nunca importa Axios.

- [x] **2.1 [IMPL]** Criar `src/infra/http/api-client.ts`:
  - Instância Axios com `baseURL` configurável via variável de ambiente (`VITE_API_BASE_URL`, default `/api`)
  - Interceptor de response para normalizar erros da API em `Error` padrão

- [x] **2.2 [IMPL]** Criar os Mappers em `src/infra/mappers/`:
  - `ExpenseMapper.toDomain(raw)` — converte `amount` de centavos para reais (float)
  - `ExpenseMapper.toSummary(raw)` — converte `{ total, paid, pending }` de centavos para reais
  - `CategoryMapper.toDomain(raw)`

- [x] **2.3 [IMPL]** Criar os Gateways em `src/infra/gateways/`:
  - `ExpenseGateway` — métodos `list()`, `getSummary()`, `create()`, `updateStatus()`, `remove()`
  - `CategoryGateway` — método `list()`

---

## Fase 3 — Camada de Aplicação (Custom Hooks Orquestradores)

> Orquestra estado, efeitos colaterais e comunicação com a infra.
> A `presentation` só consome o que esses hooks expõem.

- [x] **3.1 [IMPL]** Criar `src/application/hooks/useExpenses.ts`:
  - Estado: `expenses`, `summary`, `isLoading`, `error`
  - Estado de filtro: `currentDate` — alimenta o `MonthSelector`
  - Handlers: `goToPreviousMonth`, `goToNextMonth`, `refetch`
  - Dispara `GET /expenses` e `GET /expenses/summary` em paralelo via `Promise.all` quando mês muda
  - Formato de data seguro contra fuso horário (sem `toISOString`)

- [x] **3.2 [IMPL]** Criar hooks de mutação em `src/application/hooks/`:
  - `useCreateExpense` — encapsula `POST /expenses` com estado `isSubmitting`
  - `useUpdateExpenseStatus` — encapsula `PATCH /expenses/:id/status`
  - `useDeleteExpense` — encapsula `DELETE /expenses/:id`
  - Todos aceitam `onSuccess?: () => void` para receber `refetch` da página

---

## Fase 4 — Refatoração da Apresentação (Conectar a UI)

> **Regra:** zero alteração de estilização. Apenas substituição de mocks por dados reais.

- [x] **4.1 [IMPL]** Refatorar `src/presentation/pages/expenses/ExpensesPage.tsx`:
  - Removido `mockExpenses` e todos os valores hardcoded
  - Consumindo `useExpenses` para `expenses`, `summary`, `currentDate` e handlers de navegação
  - Cards de sumário alimentados com `summary.total`, `summary.paid`, `summary.pending` em tempo real
  - `useDeleteExpense(refetch)` conectado ao `onRemove` da tabela — ao deletar, lista e sumário re-carregam
  - Corrigido `ExpensesTable`: removido `/ 100` de `formatCurrency` (conversão feita pelo mapper) e alinhado interface `ExpenseItem` ao tipo `Expense` do domínio

---

## Fase 5 — Modal de Cadastro de Despesa

> Segue a mesma ordem de camadas: Domínio → Infra → Apresentação.
> O `Modal.tsx` genérico é independente do domínio e pode ser revisado isoladamente.

- [x] **5.1 [IMPL]** Criar `src/presentation/components/common/Modal.tsx`:
  - Componente genérico, agnóstico a conteúdo (`children`)
  - Fecha ao clicar no backdrop ou pressionar ESC
  - Desktop: dialog centralizado (max-width 520px, animação scale-in)
  - Mobile: bottom-sheet (desliza de baixo, drag handle visual)
  - Gerencia `overflow: hidden` no `body` e restaura foco ao fechar

- [x] **5.2 [IMPL]** Criar validadores de domínio em `src/domain/validators/expense.validators.ts`:
  - `validateCreateExpenseForm(data)` — regras puras, sem dependência de framework
  - Regra de parcelamento: `totalInstallments ≥ 2` se `isInstallment === true`, máx 360
  - Retorna `{ valid: boolean; errors: FormErrors }`

- [x] **5.3 [IMPL]** Adicionar `ExpenseMapper.fromForm()` em `src/infra/mappers/expense.mapper.ts`:
  - Converte valor do formulário (`"15,20"` ou `"15.20"`) → inteiro em centavos (`1520`)
  - Data já vem no formato `'YYYY-MM-DD'` do input nativo
  - Se `status === 'PAID'` → inclui `paidAt: new Date().toISOString()`

- [x] **5.4 [IMPL]** Criar `src/presentation/components/expenses/CreateExpenseModal.tsx`:
  - Consome `Modal` genérico via Portal
  - Criado `useCategories` em `src/application/hooks/` para popular o Select
  - Campos: Descrição, Valor (R$), Data, Categoria, Status (toggle Pago/Pendente)
  - Checkbox "Esta despesa é parcelada?" com campo numérico condicional
  - Erros por campo via `validateCreateExpenseForm`; form reseta ao abrir
  - Botão desabilitado durante `isSubmitting`

- [x] **5.6 [IMPL]** Botão "+ Nova" de categoria integrado ao formulário de despesa:
  - [x] Visual: cabeçalho do campo Categoria com botão "+ Nova" que abre `CreateCategoryModal`
  - [x] Lógica: `useCreateCategory` → `POST /categories` + atualização otimista do Select + pré-seleção automática da categoria criada

- [x] **5.5 [IMPL]** Conectar o modal à `ExpensesPage.tsx`:
  - Botão "Nova Despesa" na barra de controle (ao lado do MonthSelector)
  - `onSuccess={refetch}` — ao salvar, lista e sumário re-carregam automaticamente

---

## Fase 6 — Evolução Visual da Listagem de Despesas

> Layout estilo "extrato bancário" com agrupamento por data, responsividade mobile-first e badge de status interativo.
> Paleta e identidade visual estritamente preservadas.

- [x] **6.1 [IMPL]** Criar `src/domain/utils/groupExpensesByDate.ts`:
  - Função pura `groupExpensesByDate(expenses: Expense[]): ExpenseGroup[]`
  - Agrupa a lista linear por `date` (YYYY-MM-DD), ordena decrescente
  - Cada grupo: `{ date: string; expenses: Expense[]; dayTotal: number }` — soma dos valores do dia em reais

- [x] **6.2 [IMPL]** Substituir tabela por blocos diários em `ExpensesPage.tsx`:
  - Cabeçalho por grupo: data formatada (ex: "25/06/2026") + soma do dia alinhada à direita
  - Cada linha: badge/nome de categoria, descrição, badge de status interativo, valor, ações
  - Badge de status é botão clicável — alternância visual otimista imediata (sem API ainda)
  - Layout 100% responsivo (Mobile-First): em telas menores, linha vira layout vertical compacto

- [x] **6.3 [IMPL]** UX de ações no mobile — `ChevronRight` + `MobileExpenseActionsModal`:
  - Botões de editar/remover ocultos em mobile para evitar cliques acidentais
  - Ícone `ChevronRight` (lucide) na extrema direita de cada linha — único gatilho de ações no mobile
  - Toque no chevron abre `MobileExpenseActionsModal`, que reutiliza o `Modal.tsx` genérico
  - Modal exibe duas opções espaçadas ("Editar Lançamento" e "Excluir Lançamento") com ícones
  - Estado `mobileActionExpense: Expense | null` gerenciado no nível do `ExpensesList`
  - ESC e clique no backdrop fecham o modal (comportamento herdado do `Modal` genérico)

---

## Fase 7 — Refatoração Mobile do Topo da Página de Despesas

> Experiência mobile limpa e moderna: sumário unificado e FAB substituem os elementos de topo fragmentados.
> Zero alteração na lógica de negócio ou na camada de dados.

- [x] **7.1 [IMPL]** `SummaryCard` unificado em `ExpensesPage.tsx`:
  - Substituídos os 3 cards brancos independentes (`Grid` + `Card`) por um único `SummaryCardWrapper`
  - **Mobile:** layout em coluna — `TotalBlock` (linha inteira, valor em destaque `1.65rem`) acima de `SubSummaryRow` (linha dividida 50/50 com Pago | Pendente)
  - **Desktop (≥ 768px):** `SubSummaryRow` usa `display: contents` para dissolver o wrapper no flex do pai — os três blocos ficam lado a lado em linha horizontal fluida
  - Divisores via `border-right` / `border-bottom` responsivos; cantos arredondados `16px`

- [x] **7.2 [IMPL]** Filtro de período full-width no mobile:
  - `SelectorStretch` wrapper força `flex: 1` + `justify-content: space-between` no `SelectorWrapper` interno do `MonthSelector`, expandindo-o para 100% da linha quando o botão retangular está oculto
  - Nenhuma alteração no componente `MonthSelector`

- [x] **7.3 [IMPL]** FAB (Floating Action Button) mobile + botão desktop:
  - `BtnNewExpense` agora tem `display: none` por padrão; exibido apenas `@media (min-width: 768px)` — usa ícone `Plus` do lucide em vez do pseudo-elemento `::before`
  - `FAB`: `position: fixed; bottom: 24px; right: 24px; z-index: 50` — círculo 56×56 px com ícone `Plus`, sombra azul `rgba(47,39,206,0.4)`, oculto `@media (min-width: 768px)`
  - Ambos disparam o mesmo handler `setIsModalOpen(true)`
  - Removidas as importações de `Card` e `Grid` (não utilizadas após a refatoração)

---

## Fase 9 — Edição de Despesas

> Reaproveitamento total do modal de formulário existente.
> Sem nova tela — apenas modo dual (criar / editar) no mesmo componente.

- [x] **9.1 [IMPL]** Adicionar `UpdateExpenseRequest` em `src/domain/contracts/expense.contracts.ts`:
  - Campos: `amount`, `date`, `status`, `description?`, `categoryId?`, `totalInstallments?`, `paidAt?`

- [x] **9.2 [IMPL]** Infra — gateway + mapper:
  - `ExpenseGateway.update(id, body)` → `PUT /expenses/:id`
  - `ExpenseMapper.fromEditForm(data, original)` — preserva `paidAt` original se já era PAID; registra `new Date()` se acabou de ser marcado; envia `null` se voltou para PENDING

- [x] **9.3 [IMPL]** Criar `src/application/hooks/useUpdateExpense.ts`:
  - Mesmo padrão de `useCreateExpense` — estado `isSubmitting` + `error`, `onSuccess?` callback

- [x] **9.4 [IMPL]** Adaptar `CreateExpenseModal.tsx` para modo dual (criar / editar):
  - Nova prop pública: `expenseToEdit?: Expense`
  - Título do `Modal`: "Nova Despesa" | "Editar Lançamento" — calculado no componente pai
  - `FormContent` recebe `expenseToEdit` e inicializa estado via lazy init (`useState(() => ...)`) — sem `useEffect` de reset
  - Helper `expenseToFormData(expense)` converte `Expense` → `CreateExpenseFormData` (amount em reais formatado `"15,20"`, isInstallment derivado de `installmentGroupId || totalInstallments > 1`)
  - Ambos hooks chamados incondicionalmente (`useCreateExpense` + `useUpdateExpense`); `handleSubmit` brancha por `isEditing`
  - `isSubmitting = isCreating || isUpdating`
  - Texto do botão: "Salvar Despesa" | "Salvar Alterações" (e estados de loading distintos)
  - Banner `InstallmentWarning` (amber) visível quando `expenseToEdit.installmentGroupId` está preenchido

- [x] **9.5 [IMPL]** Conectar edição na `ExpensesPage.tsx`:
  - Renomeado `isModalOpen` → `isCreateModalOpen`; adicionado `editingExpense: Expense | null`
  - `handleEdit(id)` localiza a despesa na lista em memória via `expenses.find()`
  - `handleCloseModal` e `handleModalSuccess` unificam limpeza de ambos os estados
  - `CreateExpenseModal` recebe `isOpen={isCreateModalOpen || !!editingExpense}` e `expenseToEdit={editingExpense ?? undefined}`

---

## Fase 8 — Confirmação de Exclusão de Despesas

> Etapa de segurança obrigatória antes de chamar `DELETE /expenses/:id`.
> Mensagem de aviso dinâmica conforme o tipo de lançamento.

- [x] **8.1 [IMPL]** Criar `src/presentation/components/common/ConfirmationModal.tsx`:
  - Componente genérico reutilizável sobre o `Modal.tsx` existente
  - Props: `isOpen`, `title`, `description`, `confirmLabel`, `onConfirm`, `onCancel`, `isDanger?`
  - `isDanger = true` → botão de confirmação vermelho + descrição em `WarningBox` (fundo `#fef2f2`, borda `#fecaca`, ícone `AlertTriangle`)
  - `isDanger = false` → botão azul padrão + descrição em parágrafo neutro

- [x] **8.2 [IMPL]** Lógica de detecção de parcelamento em `ExpensesPage.tsx`:
  - `isInstallmentExpense(expense)` — detecta vínculo por `installmentGroupId` ou `totalInstallments > 1`
  - `buildDeleteDescription(expense)` — retorna aviso padrão ou mensagem alarmante de parcelamento
  - Estado `pendingDeleteExpense: Expense | null` — guarda a despesa aguardando confirmação
  - `handleRemoveRequest(expense)` — substituiu `handleRemove(id)`; seta `pendingDeleteExpense` sem chamar a API
  - `handleConfirmDelete()` — fecha o modal, dispara `deleteExpense(id)` (já conectado ao `refetch`)

- [x] **8.3 [IMPL]** Atualizar contrato de `ExpensesList` e componentes internos:
  - `onRemove: (id: string) => void` → `onRemove: (expense: Expense) => void` em `ExpensesListProps`, `ExpenseRowProps` e `MobileActionsModalProps`
  - `MobileExpenseActionsModal` passa o objeto `Expense` completo ao clicar em "Excluir Lançamento", fechando o modal mobile antes de abrir o de confirmação

---

## Fase 10 — Autenticação (Login / Cadastro por E-mail e Senha)

> Fluxo tradicional apenas: e-mail + senha. Google OAuth fica para uma etapa futura.
> Passo atual: estrutura visual (Styled Components + JSX) para validação antes de
> acoplar as chamadas reais de API via Axios.

- [x] **10.1 [IMPL]** Domínio de autenticação:
  - `src/domain/models/user.ts` — modelo `User` (`id`, `name`, `email`)
  - `src/domain/contracts/auth.contracts.ts` — `LoginRequest`, `LoginResponse`, `RegisterRequest`, `RegisterResponse`, `UserApiShape`
  - `src/domain/validators/auth.validators.ts` — `validateLoginForm` / `validateRegisterForm`, regras puras (campos vazios, e-mail inválido, senha mínima, confirmação de senha)

- [x] **10.2 [IMPL]** `AuthContext` e hook `useAuth` em `src/application/context/AuthContext.tsx`:
  - Estado do `accessToken` mantido em memória (`useState`, sem `localStorage`)
  - Flag derivada `isAuthenticated`
  - `AuthProvider` plugado no `main.tsx`, envolvendo o `RouterProvider`

- [x] **10.3 [IMPL]** Instância dedicada de Axios em `src/infra/http/auth-client.ts`:
  - `withCredentials: true` global — permite o navegador armazenar/enviar o cookie `refreshToken` HttpOnly emitido pelo back-end
  - Isolada do `apiClient` genérico já usado pelas despesas

- [x] **10.4 [IMPL]** Tela `src/presentation/pages/auth/AuthPage.tsx`:
  - Layout split-screen responsivo: painel de marca (gradiente `#2f27ce` → `#241e9f` + ilustração `hero.png`) visível a partir de 1024px; formulário centralizado sempre visível
  - Estado `isRegistering` alterna entre modo "Entrar no Centav" (E-mail + Senha) e "Criar sua conta" (Nome + E-mail + Senha + Confirme a Senha)
  - Validação local via `validateLoginForm` / `validateRegisterForm`, erros por campo (`ErrorText`)
  - Banner `ApiErrorBanner` pronto para receber mensagens de erro da API (401/422) na próxima etapa
  - Botão de submit com estado de loading (`Spinner` + texto), desabilitado durante o envio
  - Rota `/auth` registrada no router

- [x] **10.5 [IMPL]** Acoplar chamadas reais de API:
  - `src/infra/mappers/user.mapper.ts` — `UserMapper.toDomain(raw)`
  - `src/infra/gateways/auth.gateway.ts` — `AuthGateway.login()` (`POST /auth/login` via `authClient`), `AuthGateway.register()` (`POST /auth/register` via `authClient`), `AuthGateway.me()` (`GET /auth/me` via `apiClient`)
  - `src/infra/http/auth-client.ts` normaliza 401 → "E-mail ou senha inválidos." e 422 → "Este e-mail já está cadastrado."
  - `src/infra/http/token-store.ts` — módulo fora da árvore React que guarda o `accessToken` em memória; `AuthContext` sincroniza com ele via `subscribe`
  - `src/infra/http/api-client.ts`: interceptor de request anexa `Authorization: Bearer`; interceptor de response detecta 401 em requisições autenticadas, chama `POST /auth/refresh` (via `authClient`, cookie `refreshToken` enviado automaticamente por `withCredentials`), atualiza o `tokenStore` e refaz a requisição original uma única vez (`_retry`)
  - `AuthPage.tsx` conectado: `handleSubmit` chama `login`/`register` conforme `isRegistering`, navega para `/` em caso de sucesso, e exibe a mensagem de erro normalizada no `ApiErrorBanner`

  > **Contratos reais confirmados do back-end:**
  > - `POST /auth/register` → retorna só os dados do usuário criado (`id`, `name`, `email`,
  >   `createdAt`) — **não** emite `accessToken` nem autentica.
  >   `AuthGateway.register()` retorna o `User`; `useRegister` não toca no `AuthContext`.
  >   Após o cadastro, `AuthPage.handleSubmit` **não** loga automaticamente: volta para
  >   o modo login (`isRegistering = false`), limpa os campos de senha, mantém o e-mail
  >   preenchido e exibe `SuccessBanner` ("Conta criada com sucesso! Faça login para
  >   continuar."). O usuário confirma a senha manualmente para entrar.
  > - `POST /auth/login` → retorna **apenas** `{ accessToken }`, sem os dados do usuário.
  >   `AuthGateway.login()` reflete isso (`LoginResponse`); não existe mais `AuthResult`.
  > - `GET /auth/me` → retorna os dados do usuário autenticado, exigindo o `accessToken`
  >   no header `Authorization`. `AuthGateway.me()` usa o `apiClient` (que já anexa o
  >   Bearer via `tokenStore`) em vez do `authClient`.
  >   `useLogin` encadeia `AuthGateway.login()` → `setAccessToken()` → `AuthGateway.me()`
  >   para obter o usuário logo após autenticar; se `me()` falhar, o token é limpo
  >   (`setAccessToken(null)`) para não deixar a sessão num estado inconsistente.

---

## Fase 11 — Proteção de Rotas, Logout e Expiração de Sessão

> Fecha o ciclo de autenticação: rotas privadas passam a exigir sessão válida,
> o logout limpa a sessão de ponta a ponta (front + back) e o `apiClient` ganha
> silent refresh transparente com queda dura quando a sessão morre de vez.

- [x] **11.1 [IMPL]** `src/presentation/components/common/ProtectedRoute.tsx`:
  - Lê `isAuthenticated` do `AuthContext`; se falso, `<Navigate to="/auth" replace />`
  - Se autenticado, renderiza `children` normalmente
  - Conectado no router (`src/presentation/router/index.tsx`): a rota `/` (`ExpensesPage`)
    agora é envolvida por `<ProtectedRoute>`. A rota de autenticação desta base é `/auth`
    (não existe `/login` separada — mantido o path já registrado na Fase 10)

- [x] **11.2 [IMPL]** Logout no `AuthContext` (`src/application/context/AuthContext.tsx`):
  - Novo `AuthGateway.logout()` — `POST /auth/logout` via `authClient` (cookie enviado
    por `withCredentials`, back-end limpa o `refreshToken`)
  - `logout()` do contexto chama o gateway (falha de rede é ignorada — a sessão local
    é encerrada de qualquer forma) e finaliza com `forceSignOut()`
  - `AppLayout.tsx` conecta `onLogout` do `Sidebar` a `logout()` real (antes era só `console.log`)

- [x] **11.3 [IMPL]** `forceSignOut()` em `src/infra/http/token-store.ts`:
  - Helper compartilhado: zera o `tokenStore` e faz `window.location.href = '/auth'`
    (reload duro, não navegação SPA) — garante que nenhum estado em memória
    (modais abertos, formulários, hooks com closures antigas) sobreviva a uma sessão morta
  - Usado tanto pelo logout explícito (11.2) quanto pelo interceptor de refresh (11.4)

- [x] **11.4 [IMPL]** Interceptor de silent refresh e queda de sessão em `src/infra/http/api-client.ts`:
  - Resposta 401 numa requisição autenticada (não passa por aqui em tentativas de
    login/registro/refresh — essas usam `authClient`, isolado) dispara `refreshAccessToken()`
  - `refreshAccessToken()` chama `POST /auth/refresh` via `authClient`; sucesso atualiza
    o `tokenStore` e a requisição original é refeita uma única vez (`_retry`) com o novo Bearer
  - Falha do próprio `/auth/refresh` (401 = sessão revogada/expirada) → `forceSignOut()`
    imediato, sem nova tentativa
  - `refreshPromise` deduplicado — múltiplas 401 simultâneas disparam um único refresh

> **Gap conhecido (fora do escopo desta fase):** como o `accessToken` vive só em memória,
> um reload de página (F5) zera o `tokenStore` mesmo com o cookie `refreshToken` ainda
> válido, e o `ProtectedRoute` manda o usuário de volta para `/auth`. Resolver exigiria um
> bootstrap silencioso (`POST /auth/refresh` disparado uma vez ao montar o `AuthProvider`)
> — candidato a uma Fase 12, a confirmar.

---

## Fase 12 — Seletor Dinâmico de Período (Date Range Picker)

> Evolução do antigo `MonthSelector` (filtro de mês cheio fixo) para um controlador
> híbrido de período: navegação rápida por saltos de 30 dias + seleção customizada
> de intervalo via calendário em popover.
> Concluído em Julho de 2026.

- [x] **12.1 [IMPL]** Estado de período em `src/application/hooks/useExpenses.ts`:
  - Substituído `currentDate: Date` por `dateRange: { startDate: Date; endDate: Date }`
  - `goToPreviousMonth`/`goToNextMonth` substituídos por `goToPreviousPeriod`/`goToNextPeriod`
    — ver regra de navegação inteligente refinada em **12.5**
  - Novo handler `setCustomRange(startDate, endDate)` para o Date Range Picker
  - Load inicial inalterado: mês cheio corrente (`01` até o último dia do mês vigente)
  - Efeito de fetch (`GET /expenses` + `GET /expenses/summary`) disparado automaticamente
    a cada mudança de `dateRange`, sem alteração no formato de data seguro contra fuso horário

- [x] **12.2 [IMPL]** Utilitários puros em `src/domain/utils/dateRange.ts`:
  - `getCurrentMonthRange()`, `addDays()`, `isFullMonthRange()`, `formatPeriodLabel()`
  - `formatPeriodLabel` decide entre "Mês de Ano" (período = mês cheio) e
    "dd/MM/aaaa - dd/MM/aaaa" (período customizado ou deslocado pelas setas)

- [x] **12.3 [IMPL]** `MonthSelector.tsx` evoluído para `PeriodSelector.tsx`:
  - Texto central deixa de ser estático e vira botão que abre `DateRangeCalendarPopover`
  - Setas `<`/`>` chamam `goToPreviousPeriod`/`goToNextPeriod` (salto de 30 dias)
  - Import atualizado em `ExpensesPage.tsx`; nenhuma outra tela consumia `MonthSelector`

- [x] **12.4 [IMPL]** Criado `src/presentation/components/ui/DateRangeCalendarPopover.tsx`:
  - Calendário mensal navegável (setas internas, independentes da navegação principal)
  - Seleção em duas etapas: primeiro clique define a data-âncora, segundo clique
    (>= âncora) confirma o intervalo e fecha o popover chamando `setCustomRange`
  - Clique numa data anterior à âncora reinicia a seleção a partir dela
  - Limite de 6 meses a partir da âncora: dias fora do range ficam desabilitados
    visualmente e não respondem a clique
  - Fecha ao pressionar ESC ou clicar fora (mesmo padrão de fechamento do `Modal.tsx`)

- [x] **12.5 [IMPL]** Correção de bug visual e navegação inteligente por mês cheio:
  - Bug: `DateRangeCalendarPopover` estava centralizado (`left: 50%` + `translateX(-50%)`)
    sob a pílula do seletor, cortando visualmente a primeira coluna do calendário em
    telas mais estreitas. Corrigido para ancoragem `align="start"` (`left: 0`, sem
    transform) — o popover agora nasce sempre alinhado à borda esquerda do seletor
  - `z-index` do popover elevado de `40` para `60`, garantindo que fique acima do FAB
    e do backdrop de modais (ambos em `50`)
  - `goToPreviousPeriod`/`goToNextPeriod` em `useExpenses.ts` ganharam checagem via
    `isFullMonthRange(startDate, endDate)`:
    - **Mês cheio:** navega para o mês cheio anterior/seguinte inteiro
      (`startOfMonth`/`endOfMonth` do mês adjacente via `addMonths`)
    - **Período quebrado:** mantém o comportamento anterior de deslocar `startDate`
      e `endDate` em exatos 30 dias
  - `formatPeriodLabel` (já criado em **12.2**) não precisou de alteração — já decide
    entre "Mês de Ano" e o range `dd/MM/aaaa - dd/MM/aaaa` com base nas mesmas datas

---

## Fase 13 — Infinite Scroll (Paginação por Rolagem) na Listagem de Despesas

> Evolução do `GET /expenses` de página única (implícita, sem paginação real no
> front) para scroll infinito de fato: 20 itens por página, carregados sob demanda
> via `IntersectionObserver`. `GET /expenses/summary` (Total/Pago/Pendente)
> permanece a fonte de verdade dos cards do topo — ver nota em 13.1.
> Concluído em Julho de 2026. Verificado via `tsc --noEmit` e `eslint` limpos;
> verificação end-to-end em navegador **não foi executada** nesta etapa (pulada a
> pedido, ver 13.4).

- [x] **13.1 [IMPL]** Paginação real em `src/application/hooks/useExpenses.ts`:
  - Novo estado: `page` (inicia em 1), `hasMore`, `isFetchingNextPage`
  - `ExpenseGateway.list()` passa a receber `page` e `pageSize` (20) — o contrato
    `GetExpensesRequest` já suportava esses campos, só não eram usados pelo hook
  - `goToPreviousPeriod` / `goToNextPeriod` / `setCustomRange` / `refetch` resetam
    `page` para 1 e limpam `expenses` antes de buscar (via `resetPagination`)
  - Páginas subsequentes (`page > 1`) fazem `[...prev, ...expensesResult.data]`;
    página 1 substitui a lista inteira
  - `hasMore = page * pageSize < total` (campo `total` já retornado pelo back-end)
  - **Decisão de arquitetura:** os totais do topo (TOTAL/PAGO/PENDENTE) continuam
    vindo de `GET /expenses/summary` (soma o período inteiro no banco), e não de
    um `useMemo` sobre o array `expenses` acumulado — esse array só contém as
    páginas já carregadas pelo scroll, então um `useMemo` local mostraria totais
    incompletos/incorretos até o usuário rolar a lista inteira. O `summary`
    permanece reativo a troca de filtro (refetch automático) e a toggle de status
    (patch local via `applyStatusToggle`, sem refetch)

- [x] **13.2 [IMPL]** `src/application/hooks/useInfiniteScroll.ts` (novo hook,
  exportado no barrel `src/application/hooks/index.ts`):
  - Encapsula `IntersectionObserver` nativo via `useRef` + `useEffect`
  - Observer só existe enquanto `hasMore` é `true` e `isFetchingNextPage` é
    `false` — sem alvo/observer ativo durante um fetch em andamento
  - Callback mantido em `useRef` para sempre disparar a versão mais recente de
    `onLoadMore` sem recriar o observer a cada render

- [x] **13.3 [IMPL]** `ExpensesPage.tsx` — elemento sentinela abaixo da listagem:
  - `ScrollSentinel` (spinner sutil, `Loader2` do lucide) renderizado só quando
    `!isLoading && expenses.length > 0 && hasMore`
  - Guard duplo contra double-fetch: `isFetchingRef` (ref síncrono, checado antes
    de qualquer `setPage`) em `useExpenses`, somado ao observer desativado durante
    fetch em `useInfiniteScroll`

- [ ] **13.4 [Pendente]** Verificação end-to-end em navegador:
  - Cheguei a criar um usuário de QA e 25 despesas via API local para forçar uma
    segunda página, mas a verificação via Playwright foi pulada a pedido do
    responsável (sem o pacote `playwright` instalado no projeto). Recomendado
    validar manualmente (scroll na listagem com > 20 lançamentos no período,
    conferindo Network tab: `page`/`pageSize` na query string, uma requisição por
    incremento de página, totais do topo estáveis) antes de considerar a fase
    encerrada

---

## Legenda

| Marcador       | Significado                              |
|----------------|------------------------------------------|
| `[ ]`          | Pendente — aguarda autorização           |
| `[~]`          | Em progresso                             |
| `[x]`          | Concluído e revisado                     |
| `[IMPL]`       | Tarefa de implementação                  |
| `[TEST/IMPL]`  | Implementação acompanhada de testes      |
