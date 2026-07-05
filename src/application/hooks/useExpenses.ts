import { useCallback, useEffect, useState } from 'react'

import type { Expense, ExpenseStatus, ExpenseSummary } from '@/domain/models'
import {
  addDays,
  addMonths,
  type DateRange,
  endOfMonth,
  getCurrentMonthRange,
  isFullMonthRange,
  startOfMonth,
  toApiDateString,
} from '@/domain/utils'
import { ExpenseGateway } from '@/infra/gateways'

export interface UseExpensesReturn {
  expenses: Expense[]
  summary: ExpenseSummary
  isLoading: boolean
  error: Error | null
  dateRange: DateRange
  goToPreviousPeriod: () => void
  goToNextPeriod: () => void
  setCustomRange: (startDate: Date, endDate: Date) => void
  applyStatusToggle: (id: string, amount: number, newStatus: ExpenseStatus, paidAt: string | null) => void
  refetch: () => void
}

export function useExpenses(): UseExpensesReturn {
  const [dateRange, setDateRange] = useState<DateRange>(getCurrentMonthRange)
  const [fetchKey, setFetchKey] = useState(0)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [summary, setSummary] = useState<ExpenseSummary>({ total: 0, paid: 0, pending: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let cancelled = false

    const startDate = toApiDateString(dateRange.startDate)
    const endDate = toApiDateString(dateRange.endDate)

    Promise.all([
      ExpenseGateway.list({ startDate, endDate }),
      ExpenseGateway.getSummary({ startDate, endDate }),
    ])
      .then(([
        expensesResult,
        summaryResult,
      ]) => {
        if (!cancelled) {
          setExpenses(expensesResult.data)
          setSummary(summaryResult)
          setError(null)
          setIsLoading(false)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error('Erro ao carregar despesas'))
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
    // fetchKey é usado como sinal de re-fetch e não tem valor lido no corpo

  }, [dateRange, fetchKey])

  const goToPreviousPeriod = useCallback(() => {
    setIsLoading(true)
    setDateRange(prev => {
      if (isFullMonthRange(prev.startDate, prev.endDate)) {
        const target = addMonths(prev.startDate, -1)
        return { startDate: startOfMonth(target), endDate: endOfMonth(target) }
      }
      return {
        startDate: addDays(prev.startDate, -30),
        endDate: addDays(prev.endDate, -30),
      }
    })
  }, [])

  const goToNextPeriod = useCallback(() => {
    setIsLoading(true)
    setDateRange(prev => {
      if (isFullMonthRange(prev.startDate, prev.endDate)) {
        const target = addMonths(prev.startDate, 1)
        return { startDate: startOfMonth(target), endDate: endOfMonth(target) }
      }
      return {
        startDate: addDays(prev.startDate, 30),
        endDate: addDays(prev.endDate, 30),
      }
    })
  }, [])

  const setCustomRange = useCallback((startDate: Date, endDate: Date) => {
    setIsLoading(true)
    setDateRange({ startDate, endDate })
  }, [])

  /*
   * GET /expenses é paginado no back-end (10 itens/página) e /expenses/summary soma o
   * período inteiro no banco — por isso o summary não pode ser recalculado via useMemo
   * sobre `expenses` (só refletiria a página atual). Em vez de refetch, aplicamos o
   * delta do valor da despesa entre os buckets "pago" e "pendente" localmente; o total
   * nunca muda numa troca de status.
   */
  const applyStatusToggle = useCallback((id: string, amount: number, newStatus: ExpenseStatus, paidAt: string | null) => {
    setExpenses(prev => prev.map(e => (e.id === id ? { ...e, status: newStatus, paidAt } : e)))
    setSummary(prev => {
      const delta = newStatus === 'PAID' ? amount : -amount
      return { ...prev, paid: prev.paid + delta, pending: prev.pending - delta }
    })
  }, [])

  const refetch = useCallback(() => {
    setIsLoading(true)
    setFetchKey(prev => prev + 1)
  }, [])

  return {
    expenses,
    summary,
    isLoading,
    error,
    dateRange,
    goToPreviousPeriod,
    goToNextPeriod,
    setCustomRange,
    applyStatusToggle,
    refetch,
  }
}
