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

## Legenda

| Marcador       | Significado                              |
|----------------|------------------------------------------|
| `[ ]`          | Pendente — aguarda autorização           |
| `[~]`          | Em progresso                             |
| `[x]`          | Concluído e revisado                     |
| `[IMPL]`       | Tarefa de implementação                  |
| `[TEST/IMPL]`  | Implementação acompanhada de testes      |
