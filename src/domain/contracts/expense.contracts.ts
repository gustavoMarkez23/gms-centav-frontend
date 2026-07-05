import type { ExpenseStatus } from '@/domain/models/expense-status'

// --- Shapes raw da API (amounts em centavos) ---

export interface ExpenseApiShape {
  id: string
  amount: number          // centavos
  totalGroupAmount: number | null // centavos
  date: string            // 'YYYY-MM-DD'
  status: ExpenseStatus
  description: string | null
  category: string | null
  categoryId: string | null
  currentInstallment: number | null
  totalInstallments: number | null
  installmentGroupId: string | null
  createdAt: string
  updatedAt: string | null
  deletedAt: string | null
  paidAt: string | null
}

export interface ExpenseSummaryApiShape {
  total: number    // centavos
  paid: number     // centavos
  pending: number  // centavos
}

// --- Requests ---

export interface GetExpensesRequest {
  page?: number
  pageSize?: number
  startDate?: string   // 'YYYY-MM-DD'
  endDate?: string     // 'YYYY-MM-DD'
}

export interface GetExpensesSummaryRequest {
  startDate: string   // 1-12
  endDate: string
}

export interface CreateExpenseRequest {
  amount: number           // centavos
  date: string             // 'YYYY-MM-DD'
  status: ExpenseStatus
  description?: string
  categoryId?: string
  totalInstallments?: number
  paidAt?: string
}

export interface UpdateExpenseStatusRequest {
  status: ExpenseStatus
  paidAt?: string
}

export interface UpdateExpenseStatusResponse {
  id: string
  status: ExpenseStatus
  paidAt: string | null
  updatedAt: string | null
}

export interface UpdateExpenseRequest {
  amount: number           // centavos
  date: string             // 'YYYY-MM-DD'
  status: ExpenseStatus
  description?: string
  categoryId?: string
  totalInstallments?: number
  paidAt?: string | null
}

// --- Responses ---

export interface GetExpensesResponse {
  data: ExpenseApiShape[]
  page: number
  pageSize: number
  total: number
}

export type GetExpensesSummaryResponse = ExpenseSummaryApiShape
