import type {
  GoogleLoginRequest,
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
  async login(body: LoginRequest): Promise<{ accessToken: string }> {
    const { data } = await authClient.post<LoginResponse>('/auth/login', body)
    return { accessToken: data.accessToken }
  },

  async loginWithGoogle(body: GoogleLoginRequest): Promise<{ accessToken: string }> {
    const { data } = await authClient.post<LoginResponse>('/auth/google', body)
    return { accessToken: data.accessToken }
  },

  async register(body: RegisterRequest): Promise<User> {
    const { data } = await authClient.post<RegisterResponse>('/auth/register', body)
    return UserMapper.toDomain(data)
  },

  async me(): Promise<User> {
    const { data } = await apiClient.get<UserApiShape>('/auth/me')
    return UserMapper.toDomain(data)
  },

  async logout(): Promise<void> {
    await authClient.post('/auth/logout')
  },

  async refresh(): Promise<{ accessToken: string }> {
    const { data } = await authClient.post<{ accessToken: string }>('/auth/refresh')
    return { accessToken: data.accessToken }
  },
}
