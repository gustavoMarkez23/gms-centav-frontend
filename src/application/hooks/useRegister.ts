import { useCallback, useState } from 'react'

import type { RegisterRequest } from '@/domain/contracts'
import type { User } from '@/domain/models'
import { AuthGateway } from '@/infra/gateways'

export interface UseRegisterReturn {
  register: (body: RegisterRequest) => Promise<User>
  isSubmitting: boolean
  error: Error | null
}

// Cadastro não autentica — o back-end só cria o usuário, sem accessToken.
// Quem chama este hook precisa disparar o login logo em seguida.
export function useRegister(onSuccess?: (user: User) => void): UseRegisterReturn {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const register = useCallback(async(body: RegisterRequest) => {
    setIsSubmitting(true)
    setError(null)
    try {
      const user = await AuthGateway.register(body)
      onSuccess?.(user)
      return user
    } catch (err) {
      const normalized = err instanceof Error ? err : new Error('Erro ao criar a conta')
      setError(normalized)
      throw normalized
    } finally {
      setIsSubmitting(false)
    }
  }, [onSuccess])

  return { register, isSubmitting, error }
}
