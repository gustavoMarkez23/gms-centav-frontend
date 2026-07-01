type TokenListener = (token: string | null) => void

let accessToken: string | null = null
const listeners = new Set<TokenListener>()

export const tokenStore = {
  get(): string | null {
    return accessToken
  },

  set(token: string | null): void {
    accessToken = token
    listeners.forEach((listener) => listener(token))
  },

  subscribe(listener: TokenListener): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

// Derruba a sessão imediatamente e força um reload duro para a tela de login —
// garante que nenhum estado em memória (modais, formulários, caches em hooks)
// sobreviva a uma sessão morta. Usado tanto pelo logout explícito quanto pelo
// interceptor do apiClient quando o refresh falha.
export function forceSignOut(redirectTo = '/auth'): void {
  tokenStore.set(null)
  window.location.href = redirectTo
}
