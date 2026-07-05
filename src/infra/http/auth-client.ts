import axios from 'axios'

export const authClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

authClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status
      const url = error.config?.url ?? ''

      if (status === 401 && url.includes('/auth/google')) {
        return Promise.reject(new Error('Não foi possível entrar com o Google. Tente novamente.'))
      }
      if (status === 401) {
        return Promise.reject(new Error('E-mail ou senha inválidos.'))
      }
      if (status === 422) {
        return Promise.reject(new Error('Este e-mail já está cadastrado.'))
      }

      const message = error.response?.data?.message ?? error.message
      return Promise.reject(new Error(message))
    }
    return Promise.reject(error)
  },
)
