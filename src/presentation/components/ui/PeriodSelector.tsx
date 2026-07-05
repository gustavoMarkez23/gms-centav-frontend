import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'

import type { DateRange } from '@/domain/utils'
import { formatPeriodLabel } from '@/domain/utils'

import { DateRangeCalendarPopover } from './DateRangeCalendarPopover'

// Container principal em formato de pílula/cápsula sutil
const SelectorWrapper = styled.div`
  position: relative;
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

const CurrentPeriod = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  height: 32px;
  font-family: 'Sora', sans-serif;
  font-size: 0.9rem;
  font-weight: 600;
  color: #0f172a;
  min-width: 140px; /* Garante que meses longos como 'Novembro' não quebrem o alinhamento */
  justify-content: center;
  user-select: none;
  background: transparent;
  border: none;
  border-radius: 14px;
  cursor: pointer;
  transition: background 0.15s ease;

  &:hover {
    background: #f1f5f9;
  }

  svg {
    color: #64748b;
    width: 1rem;
    height: 1rem;
  }
`

interface PeriodSelectorProps {
  dateRange: DateRange;
  onPreviousPeriod: () => void;
  onNextPeriod: () => void;
  onCustomRange: (startDate: Date, endDate: Date) => void;
}

export function PeriodSelector({
  dateRange,
  onPreviousPeriod,
  onNextPeriod,
  onCustomRange,
}: PeriodSelectorProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isPickerOpen) return

    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsPickerOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isPickerOpen])

  return (
    <SelectorWrapper ref={wrapperRef} aria-label="Seletor de período">
      <NavButton onClick={onPreviousPeriod} title="Período anterior (-30 dias)" aria-label="Período anterior">
        <ChevronLeft />
      </NavButton>

      <CurrentPeriod
        type="button"
        onClick={() => setIsPickerOpen(open => !open)}
        aria-haspopup="dialog"
        aria-expanded={isPickerOpen}
      >
        <Calendar />
        <span>{formatPeriodLabel(dateRange.startDate, dateRange.endDate)}</span>
      </CurrentPeriod>

      <NavButton onClick={onNextPeriod} title="Próximo período (+30 dias)" aria-label="Próximo período">
        <ChevronRight />
      </NavButton>

      {isPickerOpen && (
        <DateRangeCalendarPopover
          initialRange={dateRange}
          onApply={(startDate, endDate) => {
            onCustomRange(startDate, endDate)
            setIsPickerOpen(false)
          }}
          onClose={() => setIsPickerOpen(false)}
        />
      )}
    </SelectorWrapper>
  )
}
