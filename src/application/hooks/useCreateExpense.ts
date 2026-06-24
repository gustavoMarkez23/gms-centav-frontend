import { useCallback, useState } from 'react'

import type { CreateExpenseRequest } from '@/domain/contracts'
import { ExpenseGateway } from '@/infra/gateways'

export interface UseCreateExpenseReturn {
  createExpense: (body: CreateExpenseRequest) => Promise<void>
  isSubmitting: boolean
  error: Error | null
}

export function useCreateExpense(onSuccess?: () => void): UseCreateExpenseReturn {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const createExpense = useCallback(async(body: CreateExpenseRequest) => {
    setIsSubmitting(true)
    setError(null)
    try {
      await ExpenseGateway.create(body)
      onSuccess?.()
    } catch (err) {
      const normalized = err instanceof Error ? err : new Error('Erro ao cadastrar despesa')
      setError(normalized)
      throw normalized
    } finally {
      setIsSubmitting(false)
    }
  }, [onSuccess])

  return { createExpense, isSubmitting, error }
}
