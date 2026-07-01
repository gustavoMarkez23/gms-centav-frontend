import type { UserApiShape } from '@/domain/contracts'
import type { User } from '@/domain/models'

export const UserMapper = {
  toDomain(raw: UserApiShape): User {
    return {
      id: raw.id,
      name: raw.name,
      email: raw.email,
    }
  },
}
