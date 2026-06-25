import type { CategoryApiShape, GetCategoriesResponse } from '@/domain/contracts'
import type { Category } from '@/domain/models'

import { apiClient } from '../http/api-client'
import { CategoryMapper } from '../mappers/category.mapper'

export const CategoryGateway = {
  async list(): Promise<Category[]> {
    const { data } = await apiClient.get<GetCategoriesResponse>('/categories')
    return data.map(CategoryMapper.toDomain)
  },

  async create(description: string): Promise<Category> {
    const { data } = await apiClient.post<CategoryApiShape>('/categories', { description })
    return CategoryMapper.toDomain(data)
  },
}
