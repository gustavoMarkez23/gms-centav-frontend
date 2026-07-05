import { CheckCircle2, ChevronRight, Circle, Heart, HelpCircle, Lightbulb, Loader2, Pencil, ShoppingBag, Trash2, Tv, Utensils } from 'lucide-react'
import { useState } from 'react'
import styled, { keyframes } from 'styled-components'

import type { Expense } from '@/domain/models'
import { groupExpensesByDate } from '@/domain/utils'
import { Modal } from '@/presentation/components/common/Modal'

// --- Helpers ---

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

function formatDate(dateString: string): string {
  const [year, month, day] = dateString.split('-')
  return `${day}/${month}/${year}`
}

function getCategoryIcon(categoryName?: string) {
  const name = categoryName?.toLowerCase() ?? ''
  if (name.includes('alimentação') || name.includes('mercado') || name.includes('pizza')) return <Utensils />
  if (name.includes('laser') || name.includes('youtube') || name.includes('copilot')) return <Tv />
  if (name.includes('saúde') || name.includes('drogaria')) return <Heart />
  if (name.includes('shopping') || name.includes('compras')) return <ShoppingBag />
  if (name.includes('luz') || name.includes('água') || name.includes('hospedagem')) return <Lightbulb />
  return <HelpCircle />
}

// --- Styled components ---

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`

const EmptyState = styled.div`
  padding: 48px 24px;
  text-align: center;
  color: #64748b;
  font-size: 0.9rem;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
`

const DayCard = styled.div`
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
  border: 1px solid #f1f5f9;
  overflow: hidden;
`

const DayHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #f8fafc;
  border-bottom: 1px solid #f1f5f9;
  position: sticky;
  top: 0;
  z-index: 10;
`

const DayLabel = styled.span`
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #64748b;
`

const DayTotal = styled.span`
  font-size: 0.85rem;
  font-weight: 700;
  color: #0f172a;
`

/*
 * Mobile (< 640px): grid 2 colunas, 2 linhas
 *   Linha 1: [desc]       [amount]
 *   Linha 2: [meta]       [actions]
 *
 * Desktop (>= 640px): grid 5 colunas, 1 linha
 *   [cat] [desc] [status] [amount] [actions]
 *
 * MetaCell agrupa CategoryChip + StatusBadgeBtn no mobile.
 * Em desktop recebe display:contents — os filhos entram diretamente
 * no grid do RowWrapper com seus próprios grid-area.
 */

const RowWrapper = styled.div`
  display: flex;
  flex-direction: column;
  padding: 12px 16px;
  border-bottom: 1px solid #f8fafc;
  gap: 10px;
  transition: background 0.15s;

  &:last-child {
    border-bottom: none;
  }

  @media (min-width: 640px) {
    display: grid;
    grid-template-columns: 1fr auto auto auto;
    grid-template-areas: "left status amount actions";
    align-items: center;
    gap: 16px;
    padding: 14px 20px;
    &:hover {
      background: #fafafa;
    }
  }
`

const LeftSection = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  
  @media (min-width: 640px) {
    grid-area: left;
  }
`

const IconCircle = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(47, 39, 206, 0.06);
  color: #2f27ce;
  flex-shrink: 0;

  svg {
    width: 1.15rem;
    height: 1.15rem;
  }
`

const InfoBlock = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`

// Linha superior (Mobile): agrupa descrição e valor lado a lado nas pontas
const MobileMainRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;

  @media (min-width: 640px) {
    display: block;
  }
`

const DescriptionText = styled.span`
  font-size: 0.9rem;
  font-weight: 600;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const SubtitleBlock = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
`

const CategorySubText = styled.span`
  font-size: 0.75rem;
  color: #64748b;
`

const InstallmentBadge = styled.span`
  padding: 1px 5px;
  background: #f1f5f9;
  color: #475569;
  border-radius: 4px;
  font-size: 0.65rem;
  font-weight: 600;
`

const MobileActionRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-left: 52px; 

  @media (min-width: 640px) {
    display: contents;
  }
`

const AmountCell = styled.div`
  font-size: 0.9rem;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;

  @media (min-width: 640px) {
    grid-area: amount;
    text-align: right;
    font-size: 0.875rem;
  }
`

const spin = keyframes`
  to { transform: rotate(360deg); }
`

const StatusBadgeBtn = styled.button<{ $isPaid: boolean; $isLoading: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  border: 1.5px solid ${({ $isPaid }) => ($isPaid ? 'rgba(16,185,129,0.25)' : 'rgba(245,158,11,0.25)')};
  border-radius: 20px;
  background: ${({ $isPaid }) => ($isPaid ? 'rgba(16,185,129,0.06)' : 'rgba(245,158,11,0.06)')};
  color: ${({ $isPaid }) => ($isPaid ? '#10b981' : '#f59e0b')};
  font-size: 0.75rem;
  font-weight: 600;
  cursor: ${({ $isLoading }) => ($isLoading ? 'wait' : 'pointer')};
  opacity: ${({ $isLoading }) => ($isLoading ? 0.65 : 1)};
  white-space: nowrap;
  transition: all 0.15s;

  &:hover:not(:disabled) {
    background: ${({ $isPaid }) => ($isPaid ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.12)')};
    border-color: ${({ $isPaid }) => ($isPaid ? '#10b981' : '#f59e0b')};
  }

  &:disabled {
    pointer-events: none;
  }

  svg {
    width: 0.8rem;
    height: 0.8rem;
  }

  svg.spin {
    animation: ${spin} 0.6s linear infinite;
  }

  @media (min-width: 640px) {
    grid-area: status;
  }
`

const ActionCell = styled.div`
  display: none; 
  
  @media (min-width: 640px) {
    grid-area: actions;
    display: flex;
    align-items: center;
    gap: 4px;
  }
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
    width: 0.95rem;
    height: 0.95rem;
  }
`

const ChevronMobileBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  padding: 6px;
  border-radius: 6px;
  color: #94a3b8;
  cursor: pointer;
  transition: color 0.15s;

  &:active { color: #2f27ce; }

  svg {
    width: 1.15rem;
    height: 1.15rem;
  }

  @media (min-width: 640px) {
    display: none;
  }
`

const MobileActionOption = styled.button<{ $variant?: 'danger' }>`
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 18px 0;
  border: none;
  border-bottom: 1px solid #f1f5f9;
  background: transparent;
  cursor: pointer;
  font-family: 'Sora', sans-serif;
  font-size: 0.95rem;
  font-weight: 600;
  color: ${({ $variant }) => ($variant === 'danger' ? '#ef4444' : '#0f172a')};
  text-align: left;
  transition: background 0.15s;

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  &:active {
    background: ${({ $variant }) => ($variant === 'danger' ? '#fef2f2' : '#f8fafc')};
  }

  svg {
    width: 1.1rem;
    height: 1.1rem;
    flex-shrink: 0;
    color: ${({ $variant }) => ($variant === 'danger' ? '#ef4444' : '#64748b')};
  }
`

// --- Row component ---

interface ExpenseRowProps {
  expense: Expense
  onEdit: (id: string) => void
  onRemove: (expense: Expense) => void
  onMobileAction: (expense: Expense) => void
  onToggleStatus: (expense: Expense) => void
  isTogglingStatus: boolean
}

function ExpenseRow({ expense, onEdit, onRemove, onMobileAction, onToggleStatus, isTogglingStatus }: ExpenseRowProps) {
  const isPaid = expense.status === 'PAID'

  const handleToggleStatus = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isTogglingStatus) return
    onToggleStatus(expense)
  }

  return (
    <RowWrapper>
      <LeftSection>
        <IconCircle>
          {getCategoryIcon(expense.category?.description)}
        </IconCircle>
        <InfoBlock>
          <MobileMainRow>
            <DescriptionText>
              {expense.description ?? 'Sem descrição'}
            </DescriptionText>
            <AmountCell className="show-on-mobile-only" style={{ display: 'block' }}>
              {formatCurrency(expense.amount)}
            </AmountCell>
          </MobileMainRow>
          <SubtitleBlock>
            <CategorySubText>
              {expense.category?.description ?? 'Geral'}
            </CategorySubText>
            {expense.currentInstallment && expense.totalInstallments && (
              <InstallmentBadge>
                {expense.currentInstallment}/{expense.totalInstallments}
              </InstallmentBadge>
            )}
          </SubtitleBlock>
        </InfoBlock>
      </LeftSection>

      <AmountCell className="hide-on-mobile" style={{ display: 'none' }}>
        {formatCurrency(expense.amount)}
      </AmountCell>

      <MobileActionRow>
        <StatusBadgeBtn
          type="button"
          $isPaid={isPaid}
          $isLoading={isTogglingStatus}
          disabled={isTogglingStatus}
          onClick={handleToggleStatus}
          title={isPaid ? 'Marcar como Pendente' : 'Marcar como Pago'}
        >
          {isTogglingStatus ? <Loader2 className="spin" /> : isPaid ? <CheckCircle2 /> : <Circle />}
          {isPaid ? 'Pago' : 'Pendente'}
        </StatusBadgeBtn>

        <ActionCell>
          <ActionButton onClick={() => onEdit(expense.id)} title="Editar lançamento">
            <Pencil />
          </ActionButton>
          <ActionButton $variant="danger" onClick={() => onRemove(expense)} title="Remover lançamento">
            <Trash2 />
          </ActionButton>
        </ActionCell>

        <ChevronMobileBtn
          onClick={() => onMobileAction(expense)}
          aria-label="Ações do lançamento"
        >
          <ChevronRight />
        </ChevronMobileBtn>
      </MobileActionRow>
    </RowWrapper>
  )
}

interface MobileActionsModalProps {
  expense: Expense | null
  onClose: () => void
  onEdit: (id: string) => void
  onRemove: (expense: Expense) => void
}

function MobileExpenseActionsModal({ expense, onClose, onEdit, onRemove }: MobileActionsModalProps) {
  return (
    <Modal
      isOpen={!!expense}
      onClose={onClose}
      title={expense?.description ?? 'Lançamento'}
    >
      <MobileActionOption
        onClick={() => { if (expense) { onEdit(expense.id); onClose() } }}
      >
        <Pencil />
        Editar Lançamento
      </MobileActionOption>
      <MobileActionOption
        $variant="danger"
        onClick={() => { if (expense) { onRemove(expense); onClose() } }}
      >
        <Trash2 />
        Excluir Lançamento
      </MobileActionOption>
    </Modal>
  )
}

const ResponsiveStyles = styled.div`
  @media (max-width: 639px) {
    .hide-on-mobile { display: none !important; }
  }
  @media (min-width: 640px) {
    .show-on-mobile-only { display: none !important; }
    .hide-on-mobile { display: block !important; }
  }
`

// --- Public component ---

interface ExpensesListProps {
  expenses: Expense[]
  onEdit: (id: string) => void
  onRemove: (expense: Expense) => void
  onToggleStatus: (expense: Expense) => void
  togglingStatusId: string | null
}

export function ExpensesList({ expenses, onEdit, onRemove, onToggleStatus, togglingStatusId }: ExpensesListProps) {
  const [mobileActionExpense, setMobileActionExpense] = useState<Expense | null>(null)

  if (expenses.length === 0) {
    return (
      <EmptyState>Nenhum lançamento encontrado para este período.</EmptyState>
    )
  }

  const groups = groupExpensesByDate(expenses)

  return (
    <ResponsiveStyles>
      <Wrapper>
        {groups.map((group) => (
          <DayCard key={group.date}>
            <DayHeader>
              <DayLabel>{formatDate(group.date)}</DayLabel>
              <DayTotal>{formatCurrency(group.dayTotal)}</DayTotal>
            </DayHeader>
            {group.expenses.map((expense) => (
              <ExpenseRow
                key={expense.id}
                expense={expense}
                onEdit={onEdit}
                onRemove={onRemove}
                onMobileAction={setMobileActionExpense}
                onToggleStatus={onToggleStatus}
                isTogglingStatus={togglingStatusId === expense.id}
              />
            ))}
          </DayCard>
        ))}
      </Wrapper>
      <MobileExpenseActionsModal
        expense={mobileActionExpense}
        onClose={() => setMobileActionExpense(null)}
        onEdit={onEdit}
        onRemove={onRemove}
      />
    </ResponsiveStyles>
  )
}
