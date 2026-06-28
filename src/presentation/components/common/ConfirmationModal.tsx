import { AlertTriangle } from 'lucide-react'
import styled from 'styled-components'

import { Modal } from './Modal'

// --- Styled components ---

const WarningBox = styled.div`
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 14px 16px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 10px;
  margin-bottom: 24px;

  svg {
    flex-shrink: 0;
    width: 1.1rem;
    height: 1.1rem;
    color: #ef4444;
    margin-top: 2px;
  }
`

const WarningText = styled.p`
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.6;
  color: #7f1d1d;
`

const Description = styled.p`
  margin: 0 0 24px;
  font-size: 0.875rem;
  line-height: 1.6;
  color: #475569;
`

const ButtonRow = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
`

const BtnCancel = styled.button`
  padding: 10px 20px;
  background: #f1f5f9;
  color: #475569;
  border: none;
  border-radius: 10px;
  font-family: 'Sora', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;

  &:hover {
    background: #e2e8f0;
    color: #334155;
  }
`

const BtnConfirm = styled.button<{ $isDanger?: boolean }>`
  padding: 10px 20px;
  background: ${({ $isDanger }) => ($isDanger ? '#ef4444' : '#2f27ce')};
  color: #ffffff;
  border: none;
  border-radius: 10px;
  font-family: 'Sora', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;

  &:hover {
    background: ${({ $isDanger }) => ($isDanger ? '#dc2626' : '#241e9f')};
  }

  &:active {
    transform: scale(0.98);
  }
`

// --- Component ---

interface ConfirmationModalProps {
  isOpen: boolean
  title: string
  description: string
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
  isDanger?: boolean
}

export function ConfirmationModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirmar',
  onConfirm,
  onCancel,
  isDanger,
}: ConfirmationModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title={title}>
      {isDanger ? (
        <WarningBox>
          <AlertTriangle />
          <WarningText>{description}</WarningText>
        </WarningBox>
      ) : (
        <Description>{description}</Description>
      )}
      <ButtonRow>
        <BtnCancel onClick={onCancel}>Cancelar</BtnCancel>
        <BtnConfirm $isDanger={isDanger} onClick={onConfirm}>
          {confirmLabel}
        </BtnConfirm>
      </ButtonRow>
    </Modal>
  )
}
