import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import styled from 'styled-components'

import {
  addDays,
  addMonths,
  type DateRange,
  formatMonthYear,
  isSameDay,
  startOfMonth,
} from '@/domain/utils'

const WEEKDAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

function buildMonthGrid(viewMonth: Date): Date[] {
  const firstOfMonth = startOfMonth(viewMonth)
  const gridStart = addDays(firstOfMonth, -firstOfMonth.getDay())
  return Array.from({ length: 42 }, (_, i) => addDays(gridStart, i))
}

const PopoverCard = styled.div`
  position: absolute;
  top: calc(100% + 10px);
  left: 0; /* align="start": ancorado na borda esquerda do botão-gatilho, nunca centralizado */
  z-index: 60; /* acima do FAB (50) e do backdrop de modais (50) */
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  box-shadow: 0 12px 40px rgba(15, 23, 42, 0.14);
  padding: 16px;
  width: 300px;
  cursor: default;

  @media (max-width: 480px) {
    width: 272px;
  }
`

const CalendarHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`

const CalendarNavButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: #64748b;
  padding: 4px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease-in-out;

  &:hover {
    background: #f1f5f9;
    color: #0f172a;
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
`

const CalendarTitle = styled.span`
  font-family: 'Sora', sans-serif;
  font-weight: 700;
  font-size: 0.85rem;
  color: #0f172a;
`

const WeekdaysRow = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  margin-bottom: 4px;
`

const Weekday = styled.span`
  font-size: 0.62rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: #94a3b8;
  text-align: center;
`

const DaysGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
`

const DayCell = styled.button<{
  $muted: boolean
  $selected: boolean
  $inRange: boolean
  $today: boolean
}>`
  border: none;
  background: transparent;
  padding: 0;
  height: 32px;
  font-family: 'Sora', sans-serif;
  font-size: 0.78rem;
  color: #334155;
  cursor: pointer;
  border-radius: ${({ $inRange }) => ($inRange ? '0' : '8px')};
  transition: background 0.12s ease, color 0.12s ease;

  ${({ $inRange }) => $inRange && `
    background: #eef2ff;
  `}

  ${({ $today, $selected }) => $today && !$selected && `
    box-shadow: inset 0 0 0 1px #2f27ce;
  `}

  ${({ $selected }) => $selected && `
    background: #2f27ce;
    color: #ffffff;
    font-weight: 700;
  `}

  ${({ $muted }) => $muted && `
    color: #cbd5e1;
    cursor: not-allowed;
  `}

  &:hover:not(:disabled) {
    background: ${({ $selected }) => ($selected ? '#2f27ce' : '#e0e7ff')};
  }

  &:disabled {
    pointer-events: none;
  }
`

const HintText = styled.p`
  margin: 12px 0 0;
  font-size: 0.68rem;
  color: #94a3b8;
  text-align: center;
`

interface DateRangeCalendarPopoverProps {
  initialRange: DateRange
  onApply: (startDate: Date, endDate: Date) => void
  onClose: () => void
}

export function DateRangeCalendarPopover({ initialRange, onApply, onClose }: DateRangeCalendarPopoverProps) {
  const [viewMonth, setViewMonth] = useState<Date>(() => startOfMonth(initialRange.startDate))
  const [draftStart, setDraftStart] = useState<Date | null>(initialRange.startDate)
  const [draftEnd, setDraftEnd] = useState<Date | null>(initialRange.endDate)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const isMidSelection = !!draftStart && !draftEnd
  const maxEnd = isMidSelection && draftStart ? addMonths(draftStart, 6) : null

  const handleDayClick = (day: Date) => {
    if (isMidSelection && draftStart) {
      if (day < draftStart) {
        setDraftStart(day)
        setDraftEnd(null)
        return
      }
      setDraftEnd(day)
      onApply(draftStart, day)
      return
    }

    setDraftStart(day)
    setDraftEnd(null)
  }

  const isDayDisabled = (day: Date): boolean => {
    if (day.getMonth() !== viewMonth.getMonth() || day.getFullYear() !== viewMonth.getFullYear()) return true
    if (maxEnd && day > maxEnd) return true
    return false
  }

  const days = buildMonthGrid(viewMonth)
  const today = new Date()

  return (
    <PopoverCard
      role="dialog"
      aria-label="Selecionar período customizado"
      onClick={e => e.stopPropagation()}
    >
      <CalendarHeader>
        <CalendarNavButton
          type="button"
          onClick={() => setViewMonth(prev => addMonths(prev, -1))}
          aria-label="Mês anterior do calendário"
        >
          <ChevronLeft />
        </CalendarNavButton>
        <CalendarTitle>{formatMonthYear(viewMonth)}</CalendarTitle>
        <CalendarNavButton
          type="button"
          onClick={() => setViewMonth(prev => addMonths(prev, 1))}
          aria-label="Próximo mês do calendário"
        >
          <ChevronRight />
        </CalendarNavButton>
      </CalendarHeader>

      <WeekdaysRow>
        {WEEKDAY_LABELS.map(label => (
          <Weekday key={label}>{label}</Weekday>
        ))}
      </WeekdaysRow>

      <DaysGrid>
        {days.map(day => {
          const selected = (!!draftStart && isSameDay(day, draftStart)) || (!!draftEnd && isSameDay(day, draftEnd))
          const inRange = !!draftStart && !!draftEnd && day > draftStart && day < draftEnd

          return (
            <DayCell
              key={day.toISOString()}
              type="button"
              disabled={isDayDisabled(day)}
              $muted={isDayDisabled(day)}
              $selected={selected}
              $inRange={inRange}
              $today={isSameDay(day, today)}
              onClick={() => handleDayClick(day)}
            >
              {day.getDate()}
            </DayCell>
          )
        })}
      </DaysGrid>

      <HintText>
        {isMidSelection
          ? 'Selecione a data final (máx. 6 meses a partir da inicial)'
          : 'Selecione a data inicial do período'}
      </HintText>
    </PopoverCard>
  )
}
