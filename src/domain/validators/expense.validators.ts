import type { ExpenseStatus } from '@/domain/models'
import { parseCurrencyToCents } from '@/domain/utils'

export interface CreateExpenseFormData {
  description: string
  amount: string       // mascarado em tempo real pelo input: "R$ 290,89"
  date: string         // 'YYYY-MM-DD' (vem do input[type=date])
  categoryId: string
  status: ExpenseStatus
  isInstallment: boolean
  totalInstallments: string
}

export type FormErrors = Partial<Record<keyof CreateExpenseFormData, string>>

export interface ValidationResult {
  valid: boolean
  errors: FormErrors
}

export function validateCreateExpenseForm(data: CreateExpenseFormData): ValidationResult {
  const errors: FormErrors = {}

  const amountCents = parseCurrencyToCents(data.amount)
  if (!data.amount.trim()) {
    errors.amount = 'O valor é obrigatório.'
  } else if (amountCents <= 0) {
    errors.amount = 'Informe um valor válido maior que zero.'
  }

  if (!data.date.trim()) {
    errors.date = 'A data é obrigatória.'
  }

  if (data.isInstallment) {
    const n = parseInt(data.totalInstallments, 10)
    if (!data.totalInstallments.trim() || isNaN(n)) {
      errors.totalInstallments = 'Informe a quantidade de parcelas.'
    } else if (n < 2) {
      errors.totalInstallments = 'A quantidade mínima de parcelas é 2.'
    } else if (n > 360) {
      errors.totalInstallments = 'A quantidade máxima de parcelas é 360.'
    }
  }

  return { valid: Object.keys(errors).length === 0, errors }
}
