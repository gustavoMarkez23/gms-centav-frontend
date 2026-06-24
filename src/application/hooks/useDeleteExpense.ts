import { useCallback, useState } from 'react'

import { ExpenseGateway } from '@/infra/gateways'

export interface UseDeleteExpenseReturn {
  deleteExpense: (id: string) => Promise<void>
  isLoading: boolean
  error: Error | null
}

export function useDeleteExpense(onSuccess?: () => void): UseDeleteExpenseReturn {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const deleteExpense = useCallback(async(id: string) => {
    setIsLoading(true)
    setError(null)
    try {
      await ExpenseGateway.remove(id)
      onSuccess?.()
    } catch (err) {
      const normalized = err instanceof Error ? err : new Error('Erro ao remover despesa')
      setError(normalized)
      throw normalized
    } finally {
      setIsLoading(false)
    }
  }, [onSuccess])

  return { deleteExpense, isLoading, error }
}
