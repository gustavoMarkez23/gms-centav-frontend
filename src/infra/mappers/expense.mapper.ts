import type { ExpenseApiShape, ExpenseSummaryApiShape } from '@/domain/contracts'
import type { Expense, ExpenseSummary } from '@/domain/models'

export const ExpenseMapper = {
  toDomain(raw: ExpenseApiShape): Expense {
    return {
      id: raw.id,
      amount: raw.amount / 100,
      date: raw.date,
      status: raw.status,
      description: raw.description,
      category: raw.category,
      currentInstallment: raw.currentInstallment,
      totalInstallments: raw.totalInstallments,
      installmentGroupId: raw.installmentGroupId,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      deletedAt: raw.deletedAt,
      paidAt: raw.paidAt,
    }
  },

  toSummary(raw: ExpenseSummaryApiShape): ExpenseSummary {
    return {
      total: raw.total / 100,
      paid: raw.paid / 100,
      pending: raw.pending / 100,
    }
  },
}
