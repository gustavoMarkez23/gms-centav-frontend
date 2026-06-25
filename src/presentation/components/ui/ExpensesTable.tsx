import { CheckCircle2, Circle,Pencil, Trash2 } from 'lucide-react'
import styled from 'styled-components'

const TableContainer = styled.div`
  width: 100%;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 10px 20px rgba(15, 23, 42, 0.02);
`

const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-family: 'Sora', sans-serif;
`

const Th = styled.th`
  padding: 16px 24px;
  background: #f8fafc;
  color: #64748b;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid #e2e8f0;
`

const Td = styled.td`
  padding: 18px 24px;
  color: #0f172a;
  font-size: 0.875rem;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
`

const Tr = styled.tr`
  transition: background 0.15s ease-in-out;

  &:hover {
    background: #f8fafc;
  }

  &:last-child ${Td} {
    border-bottom: none;
  }
`

const StatusBadge = styled.span<{ $isPaid: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  
  background: ${({ $isPaid }) => ($isPaid ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)')};
  color: ${({ $isPaid }) => ($isPaid ? '#10b981' : '#f59e0b')};

  svg {
    width: 0.85rem;
    height: 0.85rem;
  }
`

const InstallmentBadge = styled.span`
  display: inline-block;
  padding: 2px 6px;
  background: #f1f5f9;
  color: #475569;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  margin-left: 8px;
`

const DescriptionWrapper = styled.div`
  display: flex;
  align-items: center;
`

const ActionButtons = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`

const ActionButton = styled.button<{ $variant?: 'danger' | 'default' }>`
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  padding: 6px;
  border-radius: 6px;
  cursor: pointer;
  color: ${({ $variant }) => ($variant === 'danger' ? '#ef4444' : '#64748b')};
  transition: all 0.2s;

  &:hover {
    background: ${({ $variant }) => ($variant === 'danger' ? '#fef2f2' : '#f1f5f9')};
    color: ${({ $variant }) => ($variant === 'danger' ? '#dc2626' : '#0f172a')};
  }

  svg {
    width: 1.1rem;
    height: 1.1rem;
  }
`

const EmptyState = styled.div`
  padding: 40px;
  text-align: center;
  color: #64748b;
  font-size: 0.9rem;
`

interface ExpenseItem {
  id: string;
  amount: number;  // reais (float) — já convertido pelo mapper
  date: string;
  description: string | null;
  status: 'PAID' | 'PENDING';
  currentInstallment: number | null;
  totalInstallments: number | null;
}

interface ExpensesTableProps {
  expenses: ExpenseItem[];
  onEdit: (id: string) => void;
  onRemove: (id: string) => void;
}

export function ExpensesTable({ expenses, onEdit, onRemove }: ExpensesTableProps) {

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }

  const formatDate = (dateString: string): string => {
    const [year, month, day] = dateString.split('-')
    return `${day}/${month}/${year}`
  }

  if (expenses.length === 0) {
    return (
      <TableContainer>
        <EmptyState>Nenhum lançamento encontrado para este período.</EmptyState>
      </TableContainer>
    )
  }

  return (
    <TableContainer>
      <StyledTable>
        <thead>
          <tr>
            <Th style={{ width: '15%' }}>Data</Th>
            <Th style={{ width: '45%' }}>Descrição / Observação</Th>
            <Th style={{ width: '15%' }}>Status</Th>
            <Th style={{ width: '15%', textAlign: 'right' }}>Valor</Th>
            <Th style={{ width: '10%', textAlign: 'center' }}>Ações</Th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => {
            const isPaid = expense.status === 'PAID'
            const hasInstallments = expense.currentInstallment && expense.totalInstallments

            return (
              <Tr key={expense.id}>
                <Td>{formatDate(expense.date)}</Td>
                <Td>
                  <DescriptionWrapper>
                    <span style={{ fontWeight: 500 }}>
                      {expense.description || 'Lançamento sem descrição'}
                    </span>
                    {hasInstallments && (
                      <InstallmentBadge title="Parcela respectiva">
                        {expense.currentInstallment}/{expense.totalInstallments}
                      </InstallmentBadge>
                    )}
                  </DescriptionWrapper>
                </Td>
                <Td>
                  <StatusBadge $isPaid={isPaid}>
                    {isPaid ? <CheckCircle2 /> : <Circle />}
                    {isPaid ? 'Pago' : 'Pendente'}
                  </StatusBadge>
                </Td>
                <Td style={{ textAlign: 'right', fontWeight: 600, color: '#0f172a' }}>
                  {formatCurrency(expense.amount)}
                </Td>
                <Td style={{ display: 'flex', justifyContent: 'center' }}>
                  <ActionButtons>
                    <ActionButton onClick={() => onEdit(expense.id)} title="Editar lançamento">
                      <Pencil />
                    </ActionButton>
                    <ActionButton 
                      $variant="danger" 
                      onClick={() => onRemove(expense.id)} 
                      title="Remover lançamento"
                    >
                      <Trash2 />
                    </ActionButton>
                  </ActionButtons>
                </Td>
              </Tr>
            )
          })}
        </tbody>
      </StyledTable>
    </TableContainer>
  )
}