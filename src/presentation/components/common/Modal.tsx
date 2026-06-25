import { X } from 'lucide-react'
import { type ReactNode, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import styled, { keyframes } from 'styled-components'

// --- Animations ---

const fadeIn = keyframes`
  from { opacity: 0 }
  to   { opacity: 1 }
`

const slideUp = keyframes`
  from { transform: translateY(100%) }
  to   { transform: translateY(0) }
`

const scaleIn = keyframes`
  from { opacity: 0; transform: scale(0.97) translateY(6px) }
  to   { opacity: 1; transform: scale(1)    translateY(0) }
`

// --- Styled components ---

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(3px);
  z-index: 50;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  animation: ${fadeIn} 0.18s ease;

  @media (min-width: 640px) {
    align-items: center;
    padding: 16px;
  }
`

const Dialog = styled.div`
  position: relative;
  background: #ffffff;
  width: 100%;
  max-height: 92vh;
  overflow-y: auto;
  border-radius: 20px 20px 0 0;
  box-shadow: 0 -4px 40px rgba(15, 23, 42, 0.14);
  animation: ${slideUp} 0.28s cubic-bezier(0.34, 1.4, 0.64, 1);
  font-family: 'Sora', sans-serif;
  outline: none;

  /* Scrollbar sutil */
  scrollbar-width: thin;
  scrollbar-color: #e2e8f0 transparent;

  @media (min-width: 640px) {
    max-width: 520px;
    border-radius: 18px;
    box-shadow: 0 24px 64px rgba(15, 23, 42, 0.16);
    animation: ${scaleIn} 0.2s ease;
    max-height: 90vh;
  }
`

const DragHandle = styled.div`
  width: 36px;
  height: 4px;
  background: #e2e8f0;
  border-radius: 2px;
  margin: 10px auto 0;

  @media (min-width: 640px) {
    display: none;
  }
`

const Header = styled.div`
  position: sticky;
  top: 0;
  z-index: 1;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px 16px;
  border-bottom: 1px solid #f1f5f9;
`

const Title = styled.h2`
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.01em;
`

const CloseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 6px;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s ease;
  flex-shrink: 0;

  &:hover {
    background: #f1f5f9;
    color: #0f172a;
    border-color: #cbd5e1;
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
`

const Body = styled.div`
  padding: 24px 24px 32px;
`

// --- Component ---

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!isOpen) return

    previousFocusRef.current = document.activeElement as HTMLElement
    dialogRef.current?.focus()
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
      previousFocusRef.current?.focus()
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose()
  }

  return createPortal(
    <Backdrop
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <Dialog ref={dialogRef} tabIndex={-1}>
        <DragHandle aria-hidden="true" />
        <Header>
          <Title id="modal-title">{title}</Title>
          <CloseButton onClick={onClose} aria-label="Fechar modal">
            <X />
          </CloseButton>
        </Header>
        <Body>{children}</Body>
      </Dialog>
    </Backdrop>,
    document.body,
  )
}
