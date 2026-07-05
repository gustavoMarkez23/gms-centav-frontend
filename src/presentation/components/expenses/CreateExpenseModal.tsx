import { AlertTriangle, Plus } from 'lucide-react'
import { type ChangeEvent, useCallback, useState } from 'react'
import styled from 'styled-components'

import { useCategories, useCreateExpense, useUpdateExpense } from '@/application/hooks'
import type { Expense } from '@/domain/models'
import { formatCurrencyBRL, maskCurrencyInput } from '@/domain/utils'
import {
  type CreateExpenseFormData,
  type FormErrors,
  validateCreateExpenseForm,
} from '@/domain/validators/expense.validators'
import { ExpenseMapper } from '@/infra/mappers'
import { Modal } from '@/presentation/components/common/Modal'

import { CreateCategoryModal } from './CreateCategoryModal'

// --- Helpers ---

function getTodayString(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const INITIAL_FORM: CreateExpenseFormData = {
  description: '',
  amount: '',
  date: getTodayString(),
  categoryId: '',
  status: 'PENDING',
  isInstallment: false,
  totalInstallments: '',
}

function expenseToFormData(expense: Expense): CreateExpenseFormData {
  const isInstallment = !!(
    expense.installmentGroupId ||
    (expense.totalInstallments && expense.totalInstallments > 1)
  )
  return {
    description: expense.description ?? '',
    amount: formatCurrencyBRL(isInstallment ? (expense.totalGroupAmount ?? 0) : expense.amount),
    date: expense.date,
    categoryId: expense.category?.id ?? '',
    status: expense.status,
    isInstallment,
    totalInstallments: isInstallment && expense.totalInstallments
      ? String(expense.totalInstallments)
      : '',
  }
}

// --- Styled components ---

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`

const Row = styled.div<{ $cols?: number }>`
  display: grid;
  grid-template-columns: ${({ $cols }) => ($cols === 2 ? '1fr 1fr' : '1fr')};
  gap: 16px;

  @media (max-width: 400px) {
    grid-template-columns: 1fr;
  }
`

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`

const Label = styled.label`
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
`

const inputBase = `
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-family: 'Sora', sans-serif;
  font-size: 0.88rem;
  color: #0f172a;
  background: #f8fafc;
  box-sizing: border-box;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
  outline: none;

  &:focus {
    border-color: #00b8d4;
    box-shadow: 0 0 0 3px rgba(0, 184, 212, 0.12);
    background: #ffffff;
  }
`

const Input = styled.input`${inputBase}`
const Select = styled.select`
  ${inputBase}
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2.5'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 14px center;
  padding-right: 36px;
`

const ErrorText = styled.span`
  font-size: 0.72rem;
  color: #ef4444;
`

const StatusToggle = styled.div`
  display: flex;
  gap: 8px;
`

const StatusButton = styled.button<{ $active: boolean; $variant: 'paid' | 'pending' }>`
  flex: 1;
  padding: 10px;
  border-radius: 8px;
  font-family: 'Sora', sans-serif;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  border: 1.5px solid transparent;

  ${({ $active, $variant }) => {
    if ($active && $variant === 'paid') {
      return `
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
        border-color: #10b981;
      `
    }
    if ($active && $variant === 'pending') {
      return `
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
        border-color: #f59e0b;
      `
    }
    return `
      background: #f8fafc;
      color: #64748b;
      border-color: #e2e8f0;
      &:hover { background: #f1f5f9; }
    `
  }}
`

const CheckboxRow = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  font-size: 0.88rem;
  color: #0f172a;
  font-weight: 500;
  user-select: none;
`

const Checkbox = styled.input`
  width: 16px;
  height: 16px;
  cursor: pointer;
  flex-shrink: 0;
`

const Divider = styled.hr`
  border: none;
  border-top: 1px solid #f1f5f9;
  margin: 0;
`

const Actions = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  padding-top: 4px;
`

const BtnCancel = styled.button`
  padding: 10px 20px;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  background: transparent;
  color: #64748b;
  font-family: 'Sora', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    background: #f1f5f9;
    color: #0f172a;
  }
`

const BtnSubmit = styled.button`
  padding: 10px 24px;
  border: none;
  border-radius: 8px;
  background: #2f27ce;
  color: #ffffff;
  font-family: 'Sora', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  gap: 8px;

  &:hover:not(:disabled) { background: #241E9F; }
  &:disabled { opacity: 0.55; cursor: not-allowed; }
`

const FieldHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`

const BtnAddCategory = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: none;
  border: none;
  padding: 0;
  color: #00b8d4;
  font-family: 'Sora', sans-serif;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: opacity 0.15s;

  &:hover { opacity: 0.7; }

  svg { width: 0.65rem; height: 0.65rem; }
`

const InstallmentWarning = styled.div`
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 12px 14px;
  background: rgba(245, 158, 11, 0.07);
  border: 1px solid rgba(245, 158, 11, 0.28);
  border-radius: 8px;

  svg {
    flex-shrink: 0;
    width: 1rem;
    height: 1rem;
    color: #f59e0b;
    margin-top: 1px;
  }
`

const InstallmentWarningText = styled.p`
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.55;
  color: #92400e;
`

// --- FormContent ---
// Desmontado e remontado a cada abertura do modal — estado sempre parte limpo ou
// populado com os dados da despesa a editar, sem precisar de useEffect para reset.

interface FormContentProps {
  onClose: () => void
  onSuccess: () => void
  expenseToEdit?: Expense
}

function FormContent({ onClose, onSuccess, expenseToEdit }: FormContentProps) {
  const isEditing = !!expenseToEdit

  const [form, setForm] = useState<CreateExpenseFormData>(() =>
    expenseToEdit ? expenseToFormData(expenseToEdit) : { ...INITIAL_FORM, date: getTodayString() },
  )
  const [errors, setErrors] = useState<FormErrors>({})
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false)

  const { categories, addCategory } = useCategories()

  const handleSuccess = useCallback(() => {
    onSuccess()
    onClose()
  }, [onSuccess, onClose])

  const { createExpense, isSubmitting: isCreating } = useCreateExpense(handleSuccess)
  const { updateExpense, isSubmitting: isUpdating } = useUpdateExpense(handleSuccess)

  const isSubmitting = isCreating || isUpdating

  const set = (field: keyof CreateExpenseFormData) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = e.target.type === 'checkbox'
        ? (e.target as HTMLInputElement).checked
        : e.target.value
      setForm(prev => ({ ...prev, [field]: value }))
      if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }))
    }

  const handleAmountChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, amount: maskCurrencyInput(e.target.value) }))
    if (errors.amount) setErrors(prev => ({ ...prev, amount: undefined }))
  }

  const handleSubmit = async(e: { preventDefault(): void }) => {
    e.preventDefault()
    const result = validateCreateExpenseForm(form)
    if (!result.valid) {
      setErrors(result.errors)
      return
    }
    if (isEditing) {
      await updateExpense(expenseToEdit.id, ExpenseMapper.fromEditForm(form, expenseToEdit))
    } else {
      await createExpense(ExpenseMapper.fromForm(form))
    }
  }

  const showInstallmentWarning = isEditing && !!expenseToEdit.installmentGroupId

  return (
    <>
      <Form onSubmit={(e) => { void handleSubmit(e) }} noValidate>

        {showInstallmentWarning && (
          <InstallmentWarning role="alert">
            <AlertTriangle />
            <InstallmentWarningText>
              Você está editando um lançamento parcelado. Alterar o valor ou a quantidade
              de parcelas irá recalcular e substituir todo o lote.
            </InstallmentWarningText>
          </InstallmentWarning>
        )}

        <Field>
          <Label htmlFor="description">Descrição (opcional)</Label>
          <Input
            id="description"
            type="text"
            placeholder="Ex: Aluguel, Mercado, Netflix..."
            value={form.description}
            onChange={set('description')}
            maxLength={200}
          />
        </Field>

        <Row $cols={2}>
          <Field>
            <Label htmlFor="amount">Valor (R$)</Label>
            <Input
              id="amount"
              type="text"
              inputMode="decimal"
              placeholder="R$ 0,00"
              value={form.amount}
              onChange={handleAmountChange}
            />
            {errors.amount && <ErrorText>{errors.amount}</ErrorText>}
          </Field>

          <Field>
            <Label htmlFor="date">Data</Label>
            <Input
              id="date"
              type="date"
              value={form.date}
              onChange={set('date')}
            />
            {errors.date && <ErrorText>{errors.date}</ErrorText>}
          </Field>
        </Row>

        <Field>
          <FieldHeader>
            <Label htmlFor="category">Categoria</Label>
            <BtnAddCategory
              type="button"
              onClick={() => setIsCategoryModalOpen(true)}
            >
              <Plus /> Nova
            </BtnAddCategory>
          </FieldHeader>
          <Select
            id="category"
            value={form.categoryId}
            onChange={set('categoryId')}
          >
            <option value="">Sem categoria</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.description}</option>
            ))}
          </Select>
        </Field>

        <Field>
          <Label>Status</Label>
          <StatusToggle>
            <StatusButton
              type="button"
              $active={form.status === 'PENDING'}
              $variant="pending"
              onClick={() => setForm(prev => ({ ...prev, status: 'PENDING' }))}
            >
              Pendente
            </StatusButton>
            <StatusButton
              type="button"
              $active={form.status === 'PAID'}
              $variant="paid"
              onClick={() => setForm(prev => ({ ...prev, status: 'PAID' }))}
            >
              Pago
            </StatusButton>
          </StatusToggle>
        </Field>

        <Divider />

        <Field>
          <CheckboxRow>
            <Checkbox
              type="checkbox"
              checked={form.isInstallment}
              onChange={set('isInstallment')}
            />
            Esta despesa é parcelada?
          </CheckboxRow>
        </Field>

        {form.isInstallment && (
          <Field>
            <Label htmlFor="totalInstallments">Quantidade de Parcelas</Label>
            <Input
              id="totalInstallments"
              type="number"
              min={2}
              max={360}
              placeholder="Ex: 12"
              value={form.totalInstallments}
              onChange={set('totalInstallments')}
            />
            {errors.totalInstallments && (
              <ErrorText>{errors.totalInstallments}</ErrorText>
            )}
          </Field>
        )}

        <Actions>
          <BtnCancel type="button" onClick={onClose}>
            Cancelar
          </BtnCancel>
          <BtnSubmit type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? (isEditing ? 'Salvando...' : 'Cadastrando...')
              : (isEditing ? 'Salvar Alterações' : 'Salvar Despesa')}
          </BtnSubmit>
        </Actions>

      </Form>
      <CreateCategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSuccess={(newCategory) => {
          addCategory(newCategory)
          setForm(prev => ({ ...prev, categoryId: newCategory.id }))
          setIsCategoryModalOpen(false)
        }}
      />
    </>
  )
}

// --- Componente público ---

interface CreateExpenseModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  expenseToEdit?: Expense
}

export function CreateExpenseModal({
  isOpen,
  onClose,
  onSuccess,
  expenseToEdit,
}: CreateExpenseModalProps) {
  const title = expenseToEdit ? 'Editar Lançamento' : 'Nova Despesa'
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      {isOpen && (
        <FormContent
          onClose={onClose}
          onSuccess={onSuccess}
          expenseToEdit={expenseToEdit}
        />
      )}
    </Modal>
  )
}
