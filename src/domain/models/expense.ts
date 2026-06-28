import type { Category } from './category'
import type { ExpenseStatus } from './expense-status'

export interface Expense {
  id: string
  amount: number        // reais (float) — convertido de centavos pelo mapper
  totalGroupAmount: number | null // reais (float) — convertido de centavos pelo mapper
  date: string          // 'YYYY-MM-DD'
  status: ExpenseStatus
  description: string | null
  category: Category | null
  currentInstallment: number | null
  totalInstallments: number | null
  installmentGroupId: string | null
  createdAt: string
  updatedAt: string | null
  deletedAt: string | null
  paidAt: string | null
}
