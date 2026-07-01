import styled, { keyframes } from 'styled-components'

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`

const SplashContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100vh;
  width: 100vw;
  background-color: #f8fafc;
  font-family: 'Sora', sans-serif;
`

const Spinner = styled.div`
  width: 42px;
  height: 42px;
  border: 4px solid #e2e8f0;
  border-top: 4px solid #0f172a;
  border-radius: 50%;
  animation: ${spin} 0.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  margin-bottom: 16px;
`

const LoadingText = styled.span`
  color: #0f172a;
  font-size: 0.95rem;
  font-weight: 500;
  letter-spacing: -0.01em;
  opacity: 0.85;
`

export function LoadingSplash() {
  return (
    <SplashContainer>
      <Spinner />
      <LoadingText>Sincronizando sua sessão...</LoadingText>
    </SplashContainer>
  )
}