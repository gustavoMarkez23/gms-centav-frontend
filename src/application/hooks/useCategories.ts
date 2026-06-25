import { useCallback, useEffect, useState } from 'react'

import type { Category } from '@/domain/models'
import { CategoryGateway } from '@/infra/gateways'

export interface UseCategoriesReturn {
  categories: Category[]
  isLoading: boolean
  addCategory: (category: Category) => void
}

export function useCategories(): UseCategoriesReturn {
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    CategoryGateway.list()
      .then(setCategories)
      .catch(() => setCategories([]))
      .finally(() => setIsLoading(false))
  }, [])

  const addCategory = useCallback((category: Category) => {
    setCategories(prev => [...prev, category])
  }, [])

  return { categories, isLoading, addCategory }
}
