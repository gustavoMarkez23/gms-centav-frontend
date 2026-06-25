import { useCallback, useState } from 'react'

import type { Category } from '@/domain/models'
import { CategoryGateway } from '@/infra/gateways'

export interface UseCreateCategoryReturn {
  createCategory: (description: string) => Promise<Category>
  isSubmitting: boolean
  error: Error | null
}

export function useCreateCategory(): UseCreateCategoryReturn {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const createCategory = useCallback(async(description: string): Promise<Category> => {
    setIsSubmitting(true)
    setError(null)
    try {
      return await CategoryGateway.create(description)
    } catch (err) {
      const normalized = err instanceof Error ? err : new Error('Erro ao criar categoria')
      setError(normalized)
      throw normalized
    } finally {
      setIsSubmitting(false)
    }
  }, [])

  return { createCategory, isSubmitting, error }
}
