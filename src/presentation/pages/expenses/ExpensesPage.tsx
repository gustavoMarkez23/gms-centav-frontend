import styled from 'styled-components'

import { useDeleteExpense, useExpenses } from '@/application/hooks'
import { Card } from '@/presentation/components/Sidebar/ui/Card'
import { Grid } from '@/presentation/components/Sidebar/ui/Grid'
import { ExpensesTable } from '@/presentation/components/ui/ExpensesTable'
import { MonthSelector } from '@/presentation/components/ui/MonthSelector'
import { AppLayout } from '@/presentation/layouts/AppLayout'

const SectionControl = styled.div`
  display: flex;
  justify-content: flex-start;
  margin: 32px 0 24px;
`

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

const ExpensesPage = () => {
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
      <Grid $columns={3}>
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
      <SectionControl>
        <MonthSelector
          currentDate={currentDate}
          onPreviousMonth={goToPreviousMonth}
          onNextMonth={goToNextMonth}
        />
      </SectionControl>
      <ExpensesTable
        expenses={isLoading ? [] : expenses}
        onEdit={handleEdit}
        onRemove={handleRemove}
      />
    </AppLayout>
  )
}

export default ExpensesPage
