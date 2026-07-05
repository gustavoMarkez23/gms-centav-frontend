import { useCallback, useState } from 'react'

import type { UpdateExpenseStatusResponse } from '@/domain/contracts'
import type { ExpenseStatus } from '@/domain/models'
import { ExpenseGateway } from '@/infra/gateways'

export interface UseToggleExpenseStatusReturn {
  toggleStatus: (id: string, currentStatus: ExpenseStatus) => Promise<UpdateExpenseStatusResponse>
  error: Error | null
}

export function useToggleExpenseStatus(): UseToggleExpenseStatusReturn {
  const [error, setError] = useState<Error | null>(null)

  const toggleStatus = useCallback(async(id: string, currentStatus: ExpenseStatus) => {
    setError(null)
    try {
      return await ExpenseGateway.togglePaymentStatus(id, currentStatus)
    } catch (err) {
      const normalized = err instanceof Error ? err : new Error('Erro ao atualizar status do lançamento')
      setError(normalized)
      throw normalized
    }
  }, [])

  return { toggleStatus, error }
}
