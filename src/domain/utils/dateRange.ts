export interface DateRange {
  startDate: Date
  endDate: Date
}

function padTwo(n: number): string {
  return String(n).padStart(2, '0')
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  result.setDate(result.getDate() + days)
  return result
}

export function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, date.getDate())
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

export function getCurrentMonthRange(): DateRange {
  const now = new Date()
  return { startDate: startOfMonth(now), endDate: endOfMonth(now) }
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export function isFullMonthRange(startDate: Date, endDate: Date): boolean {
  const sameMonth = startDate.getFullYear() === endDate.getFullYear() && startDate.getMonth() === endDate.getMonth()
  if (!sameMonth) return false
  return startDate.getDate() === 1 && isSameDay(endDate, endOfMonth(startDate))
}

export function toApiDateString(date: Date): string {
  return `${date.getFullYear()}-${padTwo(date.getMonth() + 1)}-${padTwo(date.getDate())}`
}

export function formatDateBR(date: Date): string {
  return `${padTwo(date.getDate())}/${padTwo(date.getMonth() + 1)}/${date.getFullYear()}`
}

export function formatMonthYear(date: Date): string {
  const formatted = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(date)
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

export function formatPeriodLabel(startDate: Date, endDate: Date): string {
  if (isFullMonthRange(startDate, endDate)) {
    return formatMonthYear(startDate)
  }
  return `${formatDateBR(startDate)} - ${formatDateBR(endDate)}`
}
