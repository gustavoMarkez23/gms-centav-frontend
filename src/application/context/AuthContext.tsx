import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { AuthGateway } from '@/infra/gateways'
import { forceSignOut, tokenStore } from '@/infra/http/token-store'

export interface AuthContextValue {
  accessToken: string | null
  isAuthenticated: boolean
  setAccessToken: (token: string | null) => void
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessTokenState] = useState<string | null>(tokenStore.get())
  const [isInitializing, setIsInitializing] = useState(true)

  useEffect(() => tokenStore.subscribe(setAccessTokenState), [])

  useEffect(() => {
    async function bootstrapAuth() {
      try {
        const { accessToken: token } = await AuthGateway.refresh()
        tokenStore.set(token)
      } catch {
        tokenStore.set(null)
      } finally {
        setIsInitializing(false)
      }
    }

    bootstrapAuth()
  }, [])

  const setAccessToken = useCallback((token: string | null) => {
    tokenStore.set(token)
  }, [])

  const logout = useCallback(async() => {
    try {
      await AuthGateway.logout()
    } catch {
      // A sessão local é encerrada mesmo que o back-end não responda.
    } finally {
      forceSignOut()
    }
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    accessToken,
    isAuthenticated: !!accessToken,
    setAccessToken,
    logout,
  }), [accessToken, setAccessToken, logout])

  if (isInitializing) {
    return (
      <div style={{ display: 'flex', height: '100vh', width: '100vw', justifyContent: 'center', alignItems: 'center', background: '#f7f8fa', fontFamily: 'Sora, sans-serif' }}>
        <span style={{ color: '#0f172a', fontWeight: 500 }}>Carregando Centav...</span>
      </div>
    )
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }
  return context
}
