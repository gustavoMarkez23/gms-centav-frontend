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

## Legenda

| Marcador       | Significado                              |
|----------------|------------------------------------------|
| `[ ]`          | Pendente — aguarda autorização           |
| `[~]`          | Em progresso                             |
| `[x]`          | Concluído e revisado                     |
| `[IMPL]`       | Tarefa de implementação                  |
| `[TEST/IMPL]`  | Implementação acompanhada de testes      |
