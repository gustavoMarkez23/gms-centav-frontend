import { useCallback, useState } from 'react'

import { useAuth } from '@/application/context'
import type { GoogleLoginRequest } from '@/domain/contracts'
import type { User } from '@/domain/models'
import { AuthGateway } from '@/infra/gateways'

export interface UseGoogleLoginReturn {
  loginWithGoogle: (body: GoogleLoginRequest) => Promise<User>
  isSubmitting: boolean
  error: Error | null
}

// /auth/google só retorna o accessToken — os dados do usuário vêm de /auth/me,
// buscados logo em seguida já com o token anexado pelo apiClient.
export function useGoogleLogin(onSuccess?: (user: User) => void): UseGoogleLoginReturn {
  const { setAccessToken } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const loginWithGoogle = useCallback(async(body: GoogleLoginRequest) => {
    setIsSubmitting(true)
    setError(null)
    try {
      const { accessToken } = await AuthGateway.loginWithGoogle(body)
      setAccessToken(accessToken)
      const user = await AuthGateway.me()
      onSuccess?.(user)
      return user
    } catch (err) {
      setAccessToken(null)
      const normalized = err instanceof Error ? err : new Error('Erro ao entrar com o Google')
      setError(normalized)
      throw normalized
    } finally {
      setIsSubmitting(false)
    }
  }, [onSuccess, setAccessToken])

  return { loginWithGoogle, isSubmitting, error }
}
