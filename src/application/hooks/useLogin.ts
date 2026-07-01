import { useCallback, useState } from 'react'

import { useAuth } from '@/application/context'
import type { LoginRequest } from '@/domain/contracts'
import type { User } from '@/domain/models'
import { AuthGateway } from '@/infra/gateways'

export interface UseLoginReturn {
  login: (body: LoginRequest) => Promise<User>
  isSubmitting: boolean
  error: Error | null
}

// /auth/login só retorna o accessToken — os dados do usuário vêm de /auth/me,
// buscados logo em seguida já com o token anexado pelo apiClient.
export function useLogin(onSuccess?: (user: User) => void): UseLoginReturn {
  const { setAccessToken } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const login = useCallback(async(body: LoginRequest) => {
    setIsSubmitting(true)
    setError(null)
    try {
      const { accessToken } = await AuthGateway.login(body)
      setAccessToken(accessToken)
      const user = await AuthGateway.me()
      onSuccess?.(user)
      return user
    } catch (err) {
      setAccessToken(null)
      const normalized = err instanceof Error ? err : new Error('Erro ao entrar na conta')
      setError(normalized)
      throw normalized
    } finally {
      setIsSubmitting(false)
    }
  }, [onSuccess, setAccessToken])

  return { login, isSubmitting, error }
}
