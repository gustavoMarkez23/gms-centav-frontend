export interface LoginFormData {
  email: string
  password: string
}

export interface RegisterFormData {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export type AuthFormErrors = Partial<Record<'name' | 'email' | 'password' | 'confirmPassword', string>>

export interface AuthValidationResult {
  valid: boolean
  errors: AuthFormErrors
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateLoginForm(data: LoginFormData): AuthValidationResult {
  const errors: AuthFormErrors = {}

  if (!data.email.trim()) {
    errors.email = 'O e-mail é obrigatório.'
  } else if (!EMAIL_REGEX.test(data.email)) {
    errors.email = 'Informe um e-mail válido.'
  }

  if (!data.password.trim()) {
    errors.password = 'A senha é obrigatória.'
  }

  return { valid: Object.keys(errors).length === 0, errors }
}

export function validateRegisterForm(data: RegisterFormData): AuthValidationResult {
  const errors: AuthFormErrors = {}

  if (!data.name.trim()) {
    errors.name = 'O nome é obrigatório.'
  }

  if (!data.email.trim()) {
    errors.email = 'O e-mail é obrigatório.'
  } else if (!EMAIL_REGEX.test(data.email)) {
    errors.email = 'Informe um e-mail válido.'
  }

  if (!data.password.trim()) {
    errors.password = 'A senha é obrigatória.'
  } else if (data.password.length < 6) {
    errors.password = 'A senha deve ter no mínimo 6 caracteres.'
  }

  if (!data.confirmPassword.trim()) {
    errors.confirmPassword = 'Confirme a senha.'
  } else if (data.password !== data.confirmPassword) {
    errors.confirmPassword = 'As senhas não coincidem.'
  }

  return { valid: Object.keys(errors).length === 0, errors }
}
