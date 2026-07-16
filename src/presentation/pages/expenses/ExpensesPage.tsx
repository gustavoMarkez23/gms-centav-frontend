import { Loader2, Plus } from 'lucide-react'
import { useState } from 'react'
import styled, { keyframes } from 'styled-components'

import { useDeleteExpense, useExpenses, useInfiniteScroll, useToggleExpenseStatus } from '@/application/hooks'
import type { Expense } from '@/domain/models'
import { ConfirmationModal } from '@/presentation/components/common/ConfirmationModal'
import { CreateExpenseModal } from '@/presentation/components/expenses/CreateExpenseModal'
import { ExpensesList } from '@/presentation/components/ui/ExpensesList'
import { PeriodSelector } from '@/presentation/components/ui/PeriodSelector'
import { AppLayout } from '@/presentation/layouts/AppLayout'

// --- Summary Card ---

// const PageHeader = styled.div`
//   display: none;
  
//   /* @media (min-width: 768px) {
//   } */
//   @media (min-width: 1120px) {
//     display: flex;
//     align-items: center;
//     justify-content: space-between;
//     margin-bottom: 0;
//   }
// `

const SummaryCardWrapper = styled.div`
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #f1f5f9;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
  overflow: hidden;

  @media (min-width: 768px) {
    flex-direction: row;
  }
`

const TotalBlock = styled.div`
  padding: 24px;
  border-bottom: 1px solid #f1f5f9;

  @media (min-width: 768px) {
    flex: 1;
    border-bottom: none;
    border-right: 1px solid #f1f5f9;
  }
`

/*
 * display: contents dissolve o elemento no layout flex do pai no desktop,
 * fazendo PaidBlock e PendingBlock participarem diretamente da linha horizontal.
 */
const SubSummaryRow = styled.div`
  display: flex;

  @media (min-width: 768px) {
    display: contents;
  }
`

const SubBlock = styled.div`
  flex: 1;
  padding: 16px 24px;

  &:first-child {
    border-right: 1px solid #f1f5f9;
  }

  @media (min-width: 768px) {
    padding: 24px;
    border-right: 1px solid #f1f5f9;

    &:last-child {
      border-right: none;
    }
  }
`

const SummaryLabel = styled.span`
  display: block;
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: #94a3b8;
  margin-bottom: 8px;
`

const SummaryValue = styled.strong<{ $lg?: boolean }>`
  display: block;
  font-family: 'Sora', sans-serif;
  font-weight: 700;
  color: #0f172a;
  font-size: ${({ $lg }) => ($lg ? '1.65rem' : '1.1rem')};
  line-height: 1.2;
`

const SummaryHint = styled.span`
  display: block;
  font-size: 0.72rem;
  color: #cbd5e1;
  margin-top: 4px;
`

// --- Section control ---

const SectionControl = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 32px 0 24px;
`

/*
 * No mobile o botão some e o MonthSelector deve ocupar 100% da linha.
 * O wrapper cresce com flex: 1 e força o SelectorWrapper interno a expandir.
 */
const SelectorStretch = styled.div`
  @media (max-width: 767px) {
    flex: 1;
    display: flex;

    > * {
      flex: 1;
      justify-content: space-between;
      border-radius: 12px;
    }
  }
`

const BtnNewExpense = styled.button`
  display: none;

  @media (min-width: 768px) {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    background: #2f27ce;
    color: #ffffff;
    border: none;
    border-radius: 10px;
    font-family: 'Sora', sans-serif;
    font-size: 0.875rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s;

    &:hover {
      background: #241e9f;
    }

    svg {
      width: 1rem;
      height: 1rem;
    }
  }
`

// --- FAB ---

const FAB = styled.button`
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 50;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #2f27ce;
  color: #ffffff;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 20px rgba(47, 39, 206, 0.4);
  transition: background 0.15s, transform 0.15s, box-shadow 0.15s;

  &:hover {
    background: #241e9f;
    box-shadow: 0 6px 24px rgba(47, 39, 206, 0.5);
  }

  &:active {
    transform: scale(0.95);
  }

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }

  @media (min-width: 768px) {
    display: none;
  }
`

// --- Infinite scroll sentinel ---

const spin = keyframes`
  to { transform: rotate(360deg); }
`

const ScrollSentinel = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 0 8px;
  color: #94a3b8;

  svg {
    width: 1.15rem;
    height: 1.15rem;
    animation: ${spin} 0.7s linear infinite;
  }
`

// --- Utilities ---

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

// --- Page ---

function isInstallmentExpense(expense: Expense): boolean {
  return !!(expense.installmentGroupId || (expense.totalInstallments && expense.totalInstallments > 1))
}

function buildDeleteDescription(expense: Expense): string {
  if (isInstallmentExpense(expense)) {
    return 'Atenção: Este lançamento faz parte de um parcelamento. Ao confirmar, todas as parcelas vinculadas a ele serão removidas permanentemente.'
  }
  return 'Tem certeza que deseja excluir este lançamento? Esta ação não pode ser desfeita.'
}

const ExpensesPage = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [pendingDeleteExpense, setPendingDeleteExpense] = useState<Expense | null>(null)
  const [togglingExpenseId, setTogglingExpenseId] = useState<string | null>(null)

  const {
    expenses,
    summary,
    isLoading,
    isFetchingNextPage,
    hasMore,
    dateRange,
    goToPreviousPeriod,
    goToNextPeriod,
    setCustomRange,
    applyStatusToggle,
    fetchNextPage,
    refetch,
  } = useExpenses()

  const { deleteExpense } = useDeleteExpense(refetch)
  const { toggleStatus } = useToggleExpenseStatus()

  const sentinelRef = useInfiniteScroll<HTMLDivElement>({
    hasMore,
    isFetchingNextPage,
    onLoadMore: fetchNextPage,
  })

  const handleToggleStatus = async(expense: Expense) => {
    setTogglingExpenseId(expense.id)
    try {
      const result = await toggleStatus(expense.id, expense.status)
      applyStatusToggle(expense.id, expense.amount, result.status, result.paidAt)
    } catch {
      // erro já normalizado em useToggleExpenseStatus; o badge simplesmente volta ao estado anterior
    } finally {
      setTogglingExpenseId(null)
    }
  }

  const handleEdit = (id: string) => {
    const expense = expenses.find(e => e.id === id)
    if (expense) setEditingExpense(expense)
  }

  const handleCloseModal = () => {
    setIsCreateModalOpen(false)
    setEditingExpense(null)
  }

  const handleModalSuccess = () => {
    refetch()
    setIsCreateModalOpen(false)
    setEditingExpense(null)
  }

  const handleRemoveRequest = (expense: Expense) => {
    setPendingDeleteExpense(expense)
  }

  const handleConfirmDelete = () => {
    if (!pendingDeleteExpense) return
    const id = pendingDeleteExpense.id
    setPendingDeleteExpense(null)
    void deleteExpense(id)
  }

  return (
    <AppLayout>
      <SummaryCardWrapper>
        <TotalBlock>
          <SummaryLabel>Total</SummaryLabel>
          <SummaryValue $lg>{formatCurrency(summary.total)}</SummaryValue>
          <SummaryHint>Total mapeado no período</SummaryHint>
        </TotalBlock>
        <SubSummaryRow>
          <SubBlock>
            <SummaryLabel>Pago</SummaryLabel>
            <SummaryValue>{formatCurrency(summary.paid)}</SummaryValue>
          </SubBlock>
          <SubBlock>
            <SummaryLabel>Pendente</SummaryLabel>
            <SummaryValue>{formatCurrency(summary.pending)}</SummaryValue>
          </SubBlock>
        </SubSummaryRow>
      </SummaryCardWrapper>
      <SectionControl>
        <SelectorStretch>
          <PeriodSelector
            dateRange={dateRange}
            onPreviousPeriod={goToPreviousPeriod}
            onNextPeriod={goToNextPeriod}
            onCustomRange={setCustomRange}
          />
        </SelectorStretch>
        <BtnNewExpense onClick={() => setIsCreateModalOpen(true)}>
          <Plus />
          Nova Despesa
        </BtnNewExpense>
      </SectionControl>

      <ExpensesList
        expenses={isLoading ? [] : expenses}
        onEdit={handleEdit}
        onRemove={handleRemoveRequest}
        onToggleStatus={handleToggleStatus}
        togglingStatusId={togglingExpenseId}
      />

      {!isLoading && expenses.length > 0 && hasMore && (
        <ScrollSentinel ref={sentinelRef}>
          <Loader2 />
        </ScrollSentinel>
      )}

      <FAB onClick={() => setIsCreateModalOpen(true)} aria-label="Nova despesa">
        <Plus />
      </FAB>

      <CreateExpenseModal
        isOpen={isCreateModalOpen || !!editingExpense}
        onClose={handleCloseModal}
        onSuccess={handleModalSuccess}
        expenseToEdit={editingExpense ?? undefined}
      />

      <ConfirmationModal
        isOpen={!!pendingDeleteExpense}
        title="Excluir lançamento"
        description={pendingDeleteExpense ? buildDeleteDescription(pendingDeleteExpense) : ''}
        confirmLabel="Excluir"
        isDanger
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDeleteExpense(null)}
      />
    </AppLayout>
  )
}

export default ExpensesPage
