import { Calendar,ChevronLeft, ChevronRight } from 'lucide-react'
import styled from 'styled-components'

// Container principal em formato de pílula/cápsula sutil
const SelectorWrapper = styled.div`
  display: inline-flex;
  align-items: center;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 20px; /* Formato cápsula elegante */
  padding: 4px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.02);
`

const NavButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: #64748b;
  padding: 6px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease-in-out;

  &:hover {
    background: #f1f5f9;
    color: #0f172a;
  }

  &:active {
    transform: scale(0.95);
  }

  svg {
    width: 1.15rem;
    height: 1.15rem;
  }
`

const CurrentPeriod = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  font-family: 'Sora', sans-serif;
  font-size: 0.9rem;
  font-weight: 600;
  color: #0f172a;
  min-width: 140px; /* Garante que meses longos como 'Novembro' não quebrem o alinhamento */
  justify-content: center;
  user-select: none;

  svg {
    color: #64748b;
    width: 1rem;
    height: 1rem;
  }
`

interface MonthSelectorProps {
  currentDate: Date;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
}

export function MonthSelector({ 
  currentDate, 
  onPreviousMonth, 
  onNextMonth, 
}: MonthSelectorProps) {
  
  const formatPeriod = (date: Date): string => {
    const formatter = new Intl.DateTimeFormat('pt-BR', {
      month: 'long',
      year: 'numeric',
    })
    
    const formatted = formatter.format(date)
    return formatted.charAt(0).toUpperCase() + formatted.slice(1)
  }

  return (
    <SelectorWrapper aria-label="Seletor de período">
      <NavButton onClick={onPreviousMonth} title="Mês anterior" aria-label="Mês anterior">
        <ChevronLeft />
      </NavButton>
      
      <CurrentPeriod>
        <Calendar />
        <span>{formatPeriod(currentDate)}</span>
      </CurrentPeriod>
      
      <NavButton onClick={onNextMonth} title="Próximo mês" aria-label="Próximo mês">
        <ChevronRight />
      </NavButton>
    </SelectorWrapper>
  )
}