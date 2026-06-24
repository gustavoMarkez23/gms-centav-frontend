import { useCallback, useState } from 'react'

import type { UpdateExpenseStatusRequest } from '@/domain/contracts'
import { ExpenseGateway } from '@/infra/gateways'

export interface UseUpdateExpenseStatusReturn {
  updateStatus: (id: string, body: UpdateExpenseStatusRequest) => Promise<void>
  isLoading: boolean
  error: Error | null
}

export function useUpdateExpenseStatus(onSuccess?: () => void): UseUpdateExpenseStatusReturn {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const updateStatus = useCallback(async(id: string, body: UpdateExpenseStatusRequest) => {
    setIsLoading(true)
    setError(null)
    try {
      await ExpenseGateway.updateStatus(id, body)
      onSuccess?.()
    } catch (err) {
      const normalized = err instanceof Error ? err : new Error('Erro ao atualizar status')
      setError(normalized)
      throw normalized
    } finally {
      setIsLoading(false)
    }
  }, [onSuccess])

  return { updateStatus, isLoading, error }
}
