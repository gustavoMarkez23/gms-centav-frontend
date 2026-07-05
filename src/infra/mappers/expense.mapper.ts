import type { ExpenseApiShape, ExpenseSummaryApiShape, UpdateExpenseRequest } from '@/domain/contracts'
import type { Expense, ExpenseSummary } from '@/domain/models'
import { parseCurrencyToCents } from '@/domain/utils'
import type { CreateExpenseFormData } from '@/domain/validators/expense.validators'

export const ExpenseMapper = {
  toDomain(raw: ExpenseApiShape): Expense {
    return {
      id: raw.id,
      amount: raw.amount / 100,
      totalGroupAmount: raw.totalGroupAmount !== null ? raw.totalGroupAmount / 100 : null,
      date: raw.date,
      status: raw.status,
      description: raw.description,
      category: {
        description: raw.category ?? '',
        id: raw.categoryId ?? '',
      },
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

  fromForm(data: CreateExpenseFormData) {
    const amount = parseCurrencyToCents(data.amount)
    return {
      amount,
      date: data.date,
      status: data.status,
      ...(data.description.trim() ? { description: data.description.trim() } : {}),
      ...(data.categoryId         ? { categoryId: data.categoryId }          : {}),
      ...(data.isInstallment      ? { totalInstallments: parseInt(data.totalInstallments, 10) } : {}),
      ...(data.status === 'PAID'  ? { paidAt: new Date().toISOString() }     : {}),
    }
  },

  fromEditForm(data: CreateExpenseFormData, original: Expense): UpdateExpenseRequest {
    const amount = parseCurrencyToCents(data.amount)
    return {
      amount,
      date: data.date,
      status: data.status,
      ...(data.description.trim() ? { description: data.description.trim() } : {}),
      ...(data.categoryId         ? { categoryId: data.categoryId }          : {}),
      ...(data.isInstallment      ? { totalInstallments: parseInt(data.totalInstallments, 10) } : {}),
      // Preserva paidAt original se já estava pago; registra agora se acabou de ser marcado como pago
      paidAt: data.status === 'PAID'
        ? (original.paidAt ?? new Date().toISOString())
        : null,
    }
  },
}
