import type {
  CreateExpenseRequest,
  GetExpensesRequest,
  GetExpensesResponse,
  GetExpensesSummaryRequest,
  GetExpensesSummaryResponse,
  UpdateExpenseRequest,
  UpdateExpenseStatusRequest,
} from '@/domain/contracts'
import type { Expense, ExpenseSummary } from '@/domain/models'

import { apiClient } from '../http/api-client'
import { ExpenseMapper } from '../mappers/expense.mapper'

export interface ExpenseListResult {
  data: Expense[]
  page: number
  pageSize: number
  total: number
}

export const ExpenseGateway = {
  async list(params: GetExpensesRequest): Promise<ExpenseListResult> {
    const { data } = await apiClient.get<GetExpensesResponse>('/expenses', { params })
    return {
      data: data.data.map(ExpenseMapper.toDomain),
      page: data.page,
      pageSize: data.pageSize,
      total: data.total,
    }
  },

  async getSummary(params: GetExpensesSummaryRequest): Promise<ExpenseSummary> {
    const { data } = await apiClient.get<GetExpensesSummaryResponse>('/expenses/summary', { params })
    return ExpenseMapper.toSummary(data)
  },

  async create(body: CreateExpenseRequest): Promise<void> {
    await apiClient.post('/expenses', body)
  },

  async updateStatus(id: string, body: UpdateExpenseStatusRequest): Promise<void> {
    await apiClient.patch(`/expenses/${id}/status`, body)
  },

  async update(id: string, body: UpdateExpenseRequest): Promise<void> {
    await apiClient.put(`/expenses/${id}`, body)
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/expenses/${id}`)
  },
}
