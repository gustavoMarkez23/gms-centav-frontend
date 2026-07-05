import { type CredentialResponse, GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail, TrendingUp, User } from 'lucide-react'
import { type ChangeEvent, type FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styled, { keyframes } from 'styled-components'

import { useGoogleLogin, useLogin, useRegister } from '@/application/hooks'
import heroImage from '@/assets/hero.png'
import {
  type AuthFormErrors,
  validateLoginForm,
  validateRegisterForm,
} from '@/domain/validators/auth.validators'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

// --- Styled components ---

const PageWrapper = styled.div`
  display: flex;
  min-height: 100vh;
  background: #ffffff;
  font-family: 'Sora', sans-serif;
`

const BrandPanel = styled.div`
  display: none;

  @media (min-width: 1024px) {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex: 1;
    max-width: 460px;
    padding: 48px;
    background: linear-gradient(160deg, #2f27ce 0%, #241e9f 100%);
    color: #ffffff;
  }
`

const BrandLogo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: -0.02em;

  svg {
    width: 1.75rem;
    height: 1.75rem;
  }
`

const BrandIllustration = styled.img`
  width: 220px;
  align-self: center;
  filter: drop-shadow(0 20px 40px rgba(0, 0, 0, 0.25));
`

const BrandCopy = styled.div`
  h1 {
    font-size: 1.65rem;
    font-weight: 700;
    line-height: 1.3;
    margin: 0 0 12px;
    letter-spacing: -0.01em;
  }

  p {
    font-size: 0.9rem;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.75);
    margin: 0;
  }
`

const FormPanel = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 20px;
`

const FormCard = styled.div`
  width: 100%;
  max-width: 380px;
`

const MobileLogo = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  margin-bottom: 32px;
  font-size: 1.3rem;
  font-weight: 700;
  color: #0f172a;

  svg {
    width: 1.5rem;
    height: 1.5rem;
    color: #2f27ce;
  }

  @media (min-width: 1024px) {
    display: none;
  }
`

const Heading = styled.h1`
  margin: 0 0 6px;
  font-size: 1.4rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.01em;
`

const Subheading = styled.p`
  margin: 0 0 28px;
  font-size: 0.85rem;
  color: #64748b;
  line-height: 1.5;
`

const ApiErrorBanner = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  margin-bottom: 20px;
  background: rgba(239, 68, 68, 0.08);
  border: 1px solid rgba(239, 68, 68, 0.25);
  border-radius: 10px;
  color: #b91c1c;
  font-size: 0.82rem;
  line-height: 1.5;

  svg {
    width: 1rem;
    height: 1rem;
    flex-shrink: 0;
    margin-top: 1px;
  }
`

const SuccessBanner = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  margin-bottom: 20px;
  background: rgba(16, 185, 129, 0.08);
  border: 1px solid rgba(16, 185, 129, 0.25);
  border-radius: 10px;
  color: #047857;
  font-size: 0.82rem;
  line-height: 1.5;

  svg {
    width: 1rem;
    height: 1rem;
    flex-shrink: 0;
    margin-top: 1px;
  }
`

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`

const Label = styled.label`
  font-size: 0.75rem;
  font-weight: 600;
  color: #334155;
`

const InputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`

const InputIcon = styled.span`
  position: absolute;
  left: 14px;
  display: flex;
  color: #94a3b8;
  pointer-events: none;

  svg {
    width: 1rem;
    height: 1rem;
  }
`

const StyledInput = styled.input<{ $hasError?: boolean }>`
  width: 100%;
  padding: 12px 14px 12px 40px;
  border: 1.5px solid ${({ $hasError }) => ($hasError ? '#ef4444' : '#e2e8f0')};
  border-radius: 10px;
  font-family: 'Sora', sans-serif;
  font-size: 0.9rem;
  color: #0f172a;
  background: #f8fafc;
  box-sizing: border-box;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
  outline: none;

  &::placeholder {
    color: #94a3b8;
  }

  &:focus {
    border-color: #00b8d4;
    box-shadow: 0 0 0 3px rgba(0, 184, 212, 0.12);
    background: #ffffff;
  }
`

const ToggleVisibilityButton = styled.button`
  position: absolute;
  right: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  padding: 6px;
  color: #94a3b8;
  cursor: pointer;

  &:hover {
    color: #64748b;
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
`

const ErrorText = styled.span`
  font-size: 0.72rem;
  color: #ef4444;
`

const spin = keyframes`
  to { transform: rotate(360deg); }
`

const Spinner = styled(Loader2)`
  animation: ${spin} 0.7s linear infinite;
`

const SubmitButton = styled.button`
  margin-top: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border: none;
  border-radius: 10px;
  background: #2f27ce;
  color: #ffffff;
  font-family: 'Sora', sans-serif;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, opacity 0.15s;

  &:hover:not(:disabled) {
    background: #241e9f;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
`

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 20px 0;
  color: #94a3b8;
  font-size: 0.75rem;

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: #e2e8f0;
  }
`

const GoogleButtonWrapper = styled.div<{ $disabled?: boolean }>`
  display: flex;
  justify-content: center;
  pointer-events: ${({ $disabled }) => ($disabled ? 'none' : 'auto')};
  opacity: ${({ $disabled }) => ($disabled ? 0.6 : 1)};

  > div {
    width: 100% !important;
  }
`

const ToggleModeText = styled.p`
  margin: 24px 0 0;
  text-align: center;
  font-size: 0.85rem;
  color: #64748b;
`

const ToggleModeButton = styled.button`
  background: none;
  border: none;
  padding: 0;
  color: #2f27ce;
  font-family: 'Sora', sans-serif;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;

  &:hover:not(:disabled) {
    text-decoration: underline;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`

// --- Component ---

interface AuthFormState {
  name: string
  email: string
  password: string
  confirmPassword: string
}

const INITIAL_FORM: AuthFormState = { name: '', email: '', password: '', confirmPassword: '' }

function AuthPageContent() {
  const navigate = useNavigate()

  const [isRegistering, setIsRegistering] = useState(false)
  const [form, setForm] = useState<AuthFormState>(INITIAL_FORM)
  const [errors, setErrors] = useState<AuthFormErrors>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const { login, isSubmitting: isLoggingIn } = useLogin()
  const { register, isSubmitting: isRegisterSubmitting } = useRegister()
  const { loginWithGoogle, isSubmitting: isGoogleSubmitting } = useGoogleLogin()
  const isSubmitting = isLoggingIn || isRegisterSubmitting || isGoogleSubmitting

  const set = (field: keyof AuthFormState) => (e: ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }))
    if (apiError) setApiError(null)
    if (successMessage) setSuccessMessage(null)
  }

  const handleToggleMode = () => {
    setIsRegistering(prev => !prev)
    setErrors({})
    setApiError(null)
    setSuccessMessage(null)
  }

  const handleSubmit = async(e: FormEvent) => {
    e.preventDefault()

    const result = isRegistering ? validateRegisterForm(form) : validateLoginForm(form)
    if (!result.valid) {
      setErrors(result.errors)
      return
    }

    setErrors({})
    setApiError(null)

    try {
      if (isRegistering) {
        await register({ name: form.name, email: form.email, password: form.password })
        setIsRegistering(false)
        setForm(prev => ({ ...prev, password: '', confirmPassword: '' }))
        setSuccessMessage('Conta criada com sucesso! Faça login para continuar.')
        return
      }
      await login({ email: form.email, password: form.password })
      navigate('/')
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Não foi possível concluir a operação.')
    }
  }

  const handleGoogleSuccess = async(credentialResponse: CredentialResponse) => {
    setApiError(null)
    setSuccessMessage(null)

    if (!credentialResponse.credential) {
      setApiError('Não foi possível entrar com o Google. Tente novamente.')
      return
    }

    try {
      await loginWithGoogle({ idToken: credentialResponse.credential })
      navigate('/')
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Não foi possível entrar com o Google.')
    }
  }

  const handleGoogleError = () => {
    setApiError('Não foi possível entrar com o Google. Tente novamente.')
  }

  return (
    <PageWrapper>
      <BrandPanel>
        <BrandLogo>
          <TrendingUp />
          Centav
        </BrandLogo>
        <BrandIllustration src={heroImage} alt="" />
        <BrandCopy>
          <h1>Organize suas finanças com clareza.</h1>
          <p>
            Acompanhe despesas, categorias e parcelamentos em um só lugar — simples,
            rápido e sob seu controle.
          </p>
        </BrandCopy>
      </BrandPanel>

      <FormPanel>
        <FormCard>
          <MobileLogo>
            <TrendingUp />
            Centav
          </MobileLogo>

          <Heading>{isRegistering ? 'Crie sua conta' : 'Entrar no Centav'}</Heading>
          <Subheading>
            {isRegistering
              ? 'Leva menos de um minuto para começar a organizar suas finanças.'
              : 'Acesse sua conta para continuar de onde parou.'}
          </Subheading>

          {successMessage && (
            <SuccessBanner role="status">
              <CheckCircle2 />
              {successMessage}
            </SuccessBanner>
          )}

          {apiError && (
            <ApiErrorBanner role="alert">
              <AlertCircle />
              {apiError}
            </ApiErrorBanner>
          )}

          <Form onSubmit={(e) => { void handleSubmit(e) }} noValidate>
            {isRegistering && (
              <Field>
                <Label htmlFor="name">Nome</Label>
                <InputWrapper>
                  <InputIcon><User /></InputIcon>
                  <StyledInput
                    id="name"
                    type="text"
                    placeholder="Seu nome completo"
                    value={form.name}
                    onChange={set('name')}
                    $hasError={!!errors.name}
                    autoComplete="name"
                  />
                </InputWrapper>
                {errors.name && <ErrorText>{errors.name}</ErrorText>}
              </Field>
            )}

            <Field>
              <Label htmlFor="email">E-mail</Label>
              <InputWrapper>
                <InputIcon><Mail /></InputIcon>
                <StyledInput
                  id="email"
                  type="email"
                  placeholder="voce@email.com"
                  value={form.email}
                  onChange={set('email')}
                  $hasError={!!errors.email}
                  autoComplete="email"
                />
              </InputWrapper>
              {errors.email && <ErrorText>{errors.email}</ErrorText>}
            </Field>

            <Field>
              <Label htmlFor="password">Senha</Label>
              <InputWrapper>
                <InputIcon><Lock /></InputIcon>
                <StyledInput
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set('password')}
                  $hasError={!!errors.password}
                  autoComplete={isRegistering ? 'new-password' : 'current-password'}
                />
                <ToggleVisibilityButton
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </ToggleVisibilityButton>
              </InputWrapper>
              {errors.password && <ErrorText>{errors.password}</ErrorText>}
            </Field>

            {isRegistering && (
              <Field>
                <Label htmlFor="confirmPassword">Confirme a senha</Label>
                <InputWrapper>
                  <InputIcon><Lock /></InputIcon>
                  <StyledInput
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={form.confirmPassword}
                    onChange={set('confirmPassword')}
                    $hasError={!!errors.confirmPassword}
                    autoComplete="new-password"
                  />
                  <ToggleVisibilityButton
                    type="button"
                    onClick={() => setShowConfirmPassword(prev => !prev)}
                    aria-label={showConfirmPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showConfirmPassword ? <EyeOff /> : <Eye />}
                  </ToggleVisibilityButton>
                </InputWrapper>
                {errors.confirmPassword && <ErrorText>{errors.confirmPassword}</ErrorText>}
              </Field>
            )}

            <SubmitButton type="submit" disabled={isSubmitting}>
              {isSubmitting && <Spinner />}
              {isSubmitting
                ? (isRegistering ? 'Cadastrando...' : 'Entrando...')
                : (isRegistering ? 'Cadastrar' : 'Entrar')}
            </SubmitButton>
          </Form>

          <Divider>ou</Divider>

          <GoogleButtonWrapper $disabled={isSubmitting}>
            <GoogleLogin
              onSuccess={(credentialResponse) => { void handleGoogleSuccess(credentialResponse) }}
              onError={handleGoogleError}
              text={isRegistering ? 'signup_with' : 'signin_with'}
              shape="rectangular"
              theme="outline"
              width="100%"
            />
          </GoogleButtonWrapper>

          <ToggleModeText>
            {isRegistering ? 'Já tem uma conta?' : 'Ainda não tem conta?'}{' '}
            <ToggleModeButton type="button" onClick={handleToggleMode} disabled={isSubmitting}>
              {isRegistering ? 'Entrar' : 'Cadastre-se'}
            </ToggleModeButton>
          </ToggleModeText>
        </FormCard>
      </FormPanel>
    </PageWrapper>
  )
}

function AuthPage() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthPageContent />
    </GoogleOAuthProvider>
  )
}

export default AuthPage
