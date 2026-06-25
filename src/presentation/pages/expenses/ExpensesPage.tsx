import { useState } from 'react'
import styled from 'styled-components'

import { useDeleteExpense, useExpenses } from '@/application/hooks'
import { CreateExpenseModal } from '@/presentation/components/expenses/CreateExpenseModal'
import { Card } from '@/presentation/components/Sidebar/ui/Card'
import { Grid } from '@/presentation/components/Sidebar/ui/Grid'
import { ExpensesTable } from '@/presentation/components/ui/ExpensesTable'
import { MonthSelector } from '@/presentation/components/ui/MonthSelector'
import { AppLayout } from '@/presentation/layouts/AppLayout'

const PageHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0;
`

const SectionControl = styled.div`
  display: flex;
  justify-content: space-between;
  margin: 32px 0 24px;
`

const BtnNewExpense = styled.button`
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

  &:hover { background: #241E9F; }

  &::before {
    content: '+';
    font-size: 1.1rem;
    line-height: 1;
  }
`

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

const ExpensesPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const {
    expenses,
    summary,
    isLoading,
    currentDate,
    goToPreviousMonth,
    goToNextMonth,
    refetch,
  } = useExpenses()

  const { deleteExpense } = useDeleteExpense(refetch)

  const handleEdit = (id: string) => {
    console.log(`Editar item: ${id}`)
  }

  const handleRemove = (id: string) => {
    void deleteExpense(id)
  }

  return (
    <AppLayout>
      <PageHeader>
        <Grid $columns={3} style={{ flex: 1 }}>
          <Card>
            <h3>Total</h3>
            <strong>{formatCurrency(summary.total)}</strong>
            <p>Total mapeado no periodo</p>
          </Card>
          <Card>
            <h3>Pago</h3>
            <strong>{formatCurrency(summary.paid)}</strong>
            <p>Valor já quitado</p>
          </Card>
          <Card>
            <h3>Pendente</h3>
            <strong>{formatCurrency(summary.pending)}</strong>
            <p>Valor em aberto</p>
          </Card>
        </Grid>
      </PageHeader>

      <SectionControl>
        <MonthSelector
          currentDate={currentDate}
          onPreviousMonth={goToPreviousMonth}
          onNextMonth={goToNextMonth}
        />
        <BtnNewExpense onClick={() => setIsModalOpen(true)}>
          Nova Despesa
        </BtnNewExpense>
      </SectionControl>

      <ExpensesTable
        expenses={isLoading ? [] : expenses}
        onEdit={handleEdit}
        onRemove={handleRemove}
      />

      <CreateExpenseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={refetch}
      />
    </AppLayout>
  )
}

export default ExpensesPage
