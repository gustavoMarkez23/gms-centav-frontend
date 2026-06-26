import type { Expense } from '../models'

export interface ExpenseGroup {
  date: string
  expenses: Expense[]
  dayTotal: number
}

export function groupExpensesByDate(expenses: Expense[]): ExpenseGroup[] {
  const map = new Map<string, Expense[]>()

  for (const expense of expenses) {
    const bucket = map.get(expense.date) ?? []
    bucket.push(expense)
    map.set(expense.date, bucket)
  }

  return [...map.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, items]) => ({
      date,
      expenses: items,
      dayTotal: items.reduce((sum, e) => sum + e.amount, 0),
    }))
}
