import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { tokenStore } from '@/infra/http/token-store'

export interface AuthContextValue {
  accessToken: string | null
  isAuthenticated: boolean
  setAccessToken: (token: string | null) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessTokenState] = useState<string | null>(tokenStore.get())

  useEffect(() => tokenStore.subscribe(setAccessTokenState), [])

  const setAccessToken = useCallback((token: string | null) => {
    tokenStore.set(token)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    accessToken,
    isAuthenticated: !!accessToken,
    setAccessToken,
  }), [accessToken, setAccessToken])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }
  return context
}
