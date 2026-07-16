import { useCallback, useEffect, useRef, useState } from 'react'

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

const PAGE_SIZE = 100

export interface UseExpensesReturn {
  expenses: Expense[]
  summary: ExpenseSummary
  isLoading: boolean
  isFetchingNextPage: boolean
  hasMore: boolean
  error: Error | null
  dateRange: DateRange
  goToPreviousPeriod: () => void
  goToNextPeriod: () => void
  setCustomRange: (startDate: Date, endDate: Date) => void
  applyStatusToggle: (id: string, amount: number, newStatus: ExpenseStatus, paidAt: string | null) => void
  fetchNextPage: () => void
  refetch: () => void
}

export function useExpenses(): UseExpensesReturn {
  const [dateRange, setDateRange] = useState<DateRange>(getCurrentMonthRange)
  const [fetchKey, setFetchKey] = useState(0)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [summary, setSummary] = useState<ExpenseSummary>({ total: 0, paid: 0, pending: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [isFetchingNextPage, setIsFetchingNextPage] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  /*
   * Guard síncrono contra double-fetch: o estado `isFetchingNextPage` só reflete a UI
   * depois de um re-render, o que deixa uma janela para o IntersectionObserver disparar
   * onLoadMore duas vezes antes do primeiro `setPage` propagar. O ref é atualizado na
   * hora, então fetchNextPage() sempre vê o estado real "há um fetch em voo?".
   */
  const isFetchingRef = useRef(false)

  /*
   * Reseta a paginação sempre que o filtro de período muda (ou refetch manual).
   * Isolado num único ponto para os 4 callers (goToPreviousPeriod, goToNextPeriod,
   * setCustomRange, refetch) não duplicarem a lógica.
   */
  const resetPagination = useCallback(() => {
    setPage(1)
    setHasMore(true)
    setExpenses([])
  }, [])

  useEffect(() => {
    let cancelled = false

    const startDate = toApiDateString(dateRange.startDate)
    const endDate = toApiDateString(dateRange.endDate)

    /*
     * GET /expenses/summary soma o período inteiro no banco (independente da página
     * carregada), por isso só precisa ser buscado junto da primeira página — as
     * páginas seguintes só acrescentam itens à lista, o total já é o correto.
     */
    Promise.all([
      ExpenseGateway.list({ startDate, endDate, page, pageSize: PAGE_SIZE }),
      page === 1 ? ExpenseGateway.getSummary({ startDate, endDate }) : Promise.resolve(null),
    ])
      .then(([expensesResult, summaryResult]) => {
        if (cancelled) return
        setExpenses(prev => (page === 1 ? expensesResult.data : [...prev, ...expensesResult.data]))
        setHasMore(page * PAGE_SIZE < expensesResult.total)
        if (summaryResult) setSummary(summaryResult)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error('Erro ao carregar despesas'))
        }
      })
      .finally(() => {
        if (cancelled) return
        setIsLoading(false)
        setIsFetchingNextPage(false)
        isFetchingRef.current = false
      })

    return () => {
      cancelled = true
    }
    // fetchKey é usado como sinal de re-fetch e não tem valor lido no corpo

  }, [dateRange, fetchKey, page])

  const goToPreviousPeriod = useCallback(() => {
    setIsLoading(true)
    resetPagination()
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
  }, [resetPagination])

  const goToNextPeriod = useCallback(() => {
    setIsLoading(true)
    resetPagination()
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
  }, [resetPagination])

  const setCustomRange = useCallback((startDate: Date, endDate: Date) => {
    setIsLoading(true)
    resetPagination()
    setDateRange({ startDate, endDate })
  }, [resetPagination])

  /*
   * GET /expenses/summary soma o período inteiro no banco — por isso o summary não
   * pode ser recalculado via useMemo sobre `expenses` (que só acumula as páginas já
   * carregadas via scroll infinito, não o período inteiro). Em vez de refetch,
   * aplicamos o delta do valor da despesa entre os buckets "pago" e "pendente"
   * localmente; o total nunca muda numa troca de status.
   */
  const applyStatusToggle = useCallback((id: string, amount: number, newStatus: ExpenseStatus, paidAt: string | null) => {
    setExpenses(prev => prev.map(e => (e.id === id ? { ...e, status: newStatus, paidAt } : e)))
    setSummary(prev => {
      const delta = newStatus === 'PAID' ? amount : -amount
      return { ...prev, paid: prev.paid + delta, pending: prev.pending - delta }
    })
  }, [])

  const fetchNextPage = useCallback(() => {
    if (isFetchingRef.current || !hasMore) return
    isFetchingRef.current = true
    setIsFetchingNextPage(true)
    setPage(prev => prev + 1)
  }, [hasMore])

  const refetch = useCallback(() => {
    setIsLoading(true)
    resetPagination()
    setFetchKey(prev => prev + 1)
  }, [resetPagination])

  return {
    expenses,
    summary,
    isLoading,
    isFetchingNextPage,
    hasMore,
    error,
    dateRange,
    goToPreviousPeriod,
    goToNextPeriod,
    setCustomRange,
    applyStatusToggle,
    fetchNextPage,
    refetch,
  }
}
