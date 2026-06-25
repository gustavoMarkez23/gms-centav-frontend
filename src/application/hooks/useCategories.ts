import { useEffect, useState } from 'react'

import type { Category } from '@/domain/models'
import { CategoryGateway } from '@/infra/gateways'

export interface UseCategoriesReturn {
  categories: Category[]
  isLoading: boolean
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

  return { categories, isLoading }
}
