export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
}

export interface UserApiShape {
  id: string
  name: string
  email: string
}

export interface AuthResponse {
  accessToken: string
  user: UserApiShape
}
