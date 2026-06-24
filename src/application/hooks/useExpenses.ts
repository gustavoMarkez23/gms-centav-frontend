import { useCallback, useEffect, useState } from 'react'

import type { Expense, ExpenseSummary } from '@/domain/models'
import { ExpenseGateway } from '@/infra/gateways'

function padTwo(n: number): string {
  return String(n).padStart(2, '0')
}

function formatDate(year: number, month: number, day: number): string {
  return `${year}-${padTwo(month)}-${padTwo(day)}`
}

function getMonthBounds(date: Date): { startDate: string; endDate: string } {
  const year = date.getFullYear()
  const month = date.getMonth() // 0-indexed
  const lastDay = new Date(year, month + 1, 0).getDate()
  return {
    startDate: formatDate(year, month + 1, 1),
    endDate: formatDate(year, month + 1, lastDay),
  }
}

export interface UseExpensesReturn {
  expenses: Expense[]
  summary: ExpenseSummary
  isLoading: boolean
  error: Error | null
  currentDate: Date
  goToPreviousMonth: () => void
  goToNextMonth: () => void
  refetch: () => void
}

export function useExpenses(): UseExpensesReturn {
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date())
  const [fetchKey, setFetchKey] = useState(0)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [summary, setSummary] = useState<ExpenseSummary>({ total: 0, paid: 0, pending: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let cancelled = false

    const { startDate, endDate } = getMonthBounds(currentDate)
    const month = currentDate.getMonth() + 1
    const year = currentDate.getFullYear()

    Promise.all([
      ExpenseGateway.list({ startDate, endDate }),
      ExpenseGateway.getSummary({ month, year }),
    ])
      .then(([expensesResult, summaryResult]) => {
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
   
  }, [currentDate, fetchKey])

  const goToPreviousMonth = useCallback(() => {
    setIsLoading(true)
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
  }, [])

  const goToNextMonth = useCallback(() => {
    setIsLoading(true)
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
  }, [])

  const refetch = useCallback(() => {
    setIsLoading(true)
    setFetchKey(prev => prev + 1)
  }, [])

  return { expenses, summary, isLoading, error, currentDate, goToPreviousMonth, goToNextMonth, refetch }
}
