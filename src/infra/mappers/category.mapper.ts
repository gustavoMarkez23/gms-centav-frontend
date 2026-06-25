import type { CategoryApiShape } from '@/domain/contracts'
import type { Category } from '@/domain/models'

export const CategoryMapper = {
  toDomain(raw: CategoryApiShape): Category {
    return {
      id: raw.id,
      description: raw.description,
    }
  },
}
