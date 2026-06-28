import { useCallback, useState } from 'react'

import type { UpdateExpenseRequest } from '@/domain/contracts'
import { ExpenseGateway } from '@/infra/gateways'

export interface UseUpdateExpenseReturn {
  updateExpense: (id: string, body: UpdateExpenseRequest) => Promise<void>
  isSubmitting: boolean
  error: Error | null
}

export function useUpdateExpense(onSuccess?: () => void): UseUpdateExpenseReturn {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const updateExpense = useCallback(async(id: string, body: UpdateExpenseRequest) => {
    setIsSubmitting(true)
    setError(null)
    try {
      await ExpenseGateway.update(id, body)
      onSuccess?.()
    } catch (err) {
      const normalized = err instanceof Error ? err : new Error('Erro ao atualizar despesa')
      setError(normalized)
      throw normalized
    } finally {
      setIsSubmitting(false)
    }
  }, [onSuccess])

  return { updateExpense, isSubmitting, error }
}
