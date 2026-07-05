export interface LoginRequest {
  email: string
  password: string
}

export interface GoogleLoginRequest {
  idToken: string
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

export interface LoginResponse {
  accessToken: string
}

export interface RegisterResponse {
  id: string
  name: string
  email: string
  createdAt: string
}
