import { useState } from 'react'
import styled from 'styled-components'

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

const ExpensesPage = () => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 5, 1))

  const handlePreviousMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
  }

  const handleNextMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
  }

  const [mockExpenses, setMockExpenses] = useState([
    {
      id: '1',
      amount: 520, 
      date: '2026-06-10',
      description: 'Licença Copilot',
      status: 'PAID' as const,
    },
    {
      id: '2',
      amount: 1000, 
      date: '2026-06-09',
      description: 'Hospedagem Node (Render)',
      status: 'PENDING' as const,
      currentInstallment: 3,
      totalInstallments: 10,
    },
  ])

  const handleEdit = (id: string) => {
    console.log(`Editar item: ${id}`)
  }

  const handleRemove = (id: string) => {
    setMockExpenses(prev => prev.filter(item => item.id !== id))
    console.log(`Remover item: ${id}`)
  }

  return (
    <AppLayout>
      <Grid $columns={3}>
        <Card>
          <h3>Total</h3>
          <strong>R$ 15,20</strong>
          <p>{'Total mapeado no periodo'}</p>
        </Card>
        <Card>
          <h3>PAGO</h3>
          <strong>R$ 05,20</strong>
          <p>{'Valor já quitado'}</p>
        </Card>
        <Card>
          <h3>PENDENTE</h3>
          <strong>R$ 10,00</strong>
          <p>{'Valor em aberto'}</p>
        </Card>
      </Grid>
      <SectionControl>
        <MonthSelector 
          currentDate={currentDate}
          onPreviousMonth={handlePreviousMonth}
          onNextMonth={handleNextMonth}
        />
      </SectionControl>
      <ExpensesTable 
        expenses={mockExpenses}
        onEdit={handleEdit}
        onRemove={handleRemove}
      />
    </AppLayout>
  )
}
 
export default ExpensesPage