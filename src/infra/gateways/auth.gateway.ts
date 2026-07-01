import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  UserApiShape,
} from '@/domain/contracts'
import type { User } from '@/domain/models'

import { apiClient } from '../http/api-client'
import { authClient } from '../http/auth-client'
import { UserMapper } from '../mappers/user.mapper'

export const AuthGateway = {
  // Retorna somente o accessToken — o back-end não devolve os dados do usuário aqui.
  async login(body: LoginRequest): Promise<{ accessToken: string }> {
    const { data } = await authClient.post<LoginResponse>('/auth/login', body)
    return { accessToken: data.accessToken }
  },

  // Apenas cria o usuário — não emite accessToken nem autentica.
  async register(body: RegisterRequest): Promise<User> {
    const { data } = await authClient.post<RegisterResponse>('/auth/register', body)
    return UserMapper.toDomain(data)
  },

  // Requer o accessToken no header Authorization — usa o apiClient, que já o anexa.
  async me(): Promise<User> {
    const { data } = await apiClient.get<UserApiShape>('/auth/me')
    return UserMapper.toDomain(data)
  },
}
