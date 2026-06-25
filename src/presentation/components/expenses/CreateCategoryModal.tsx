import { useState } from 'react'
import styled from 'styled-components'

import { useCreateCategory } from '@/application/hooks'
import type { Category } from '@/domain/models'
import { Modal } from '@/presentation/components/common/Modal'

// --- Styled components ---

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`

const Label = styled.label`
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
`

const Input = styled.input`
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-family: 'Sora', sans-serif;
  font-size: 0.88rem;
  color: #0f172a;
  background: #f8fafc;
  box-sizing: border-box;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;

  &:focus {
    border-color: #00b8d4;
    box-shadow: 0 0 0 3px rgba(0, 184, 212, 0.12);
    background: #ffffff;
  }
`

const ErrorText = styled.span`
  font-size: 0.72rem;
  color: #ef4444;
`

const Actions = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  padding-top: 4px;
`

const BtnCancel = styled.button`
  padding: 10px 20px;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  background: transparent;
  color: #64748b;
  font-family: 'Sora', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;

  &:hover { background: #f1f5f9; color: #0f172a; }
`

const BtnSubmit = styled.button`
  padding: 10px 24px;
  border: none;
  border-radius: 8px;
  background: #2f27ce;
  color: #ffffff;
  font-family: 'Sora', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;

  &:hover:not(:disabled) { background: #241E9F; }
  &:disabled { opacity: 0.55; cursor: not-allowed; }
`

// --- Conteúdo do formulário ---

interface CategoryFormContentProps {
  onClose: () => void
  onSuccess: (category: Category) => void
}

function CategoryFormContent({ onClose, onSuccess }: CategoryFormContentProps) {
  const [name, setName] = useState('')
  const [validationError, setValidationError] = useState('')

  const { createCategory, isSubmitting, error: apiError } = useCreateCategory()

  const handleSubmit = async(e: { preventDefault(): void }) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setValidationError('O nome da categoria é obrigatório.')
      return
    }
    const newCategory = await createCategory(trimmed)
    onSuccess(newCategory)
  }

  const displayError = validationError || apiError?.message

  return (
    <Form onSubmit={(e) => { void handleSubmit(e) }} noValidate>
      <Field>
        <Label htmlFor="cat-name">Nome da Categoria</Label>
        <Input
          id="cat-name"
          type="text"
          placeholder="Ex: Alimentação, Transporte, Assinaturas..."
          value={name}
          autoFocus
          maxLength={80}
          onChange={(e) => {
            setName(e.target.value)
            if (validationError) setValidationError('')
          }}
        />
        {displayError && <ErrorText>{displayError}</ErrorText>}
      </Field>

      <Actions>
        <BtnCancel type="button" onClick={onClose} disabled={isSubmitting}>
          Cancelar
        </BtnCancel>
        <BtnSubmit type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : 'Salvar'}
        </BtnSubmit>
      </Actions>
    </Form>
  )
}

// --- Componente público ---

interface CreateCategoryModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (category: Category) => void
}

export function CreateCategoryModal({ isOpen, onClose, onSuccess }: CreateCategoryModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Nova Categoria">
      {isOpen && <CategoryFormContent onClose={onClose} onSuccess={onSuccess} />}
    </Modal>
  )
}
