import { createContext, type ReactNode, useContext, useMemo, useState } from 'react'

export interface AuthContextValue {
  accessToken: string | null
  isAuthenticated: boolean
  setAccessToken: (token: string | null) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null)

  const value = useMemo<AuthContextValue>(() => ({
    accessToken,
    isAuthenticated: !!accessToken,
    setAccessToken,
  }), [accessToken])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }
  return context
}
