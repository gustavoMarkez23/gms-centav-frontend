export interface ExpenseSummary {
  total: number    // reais (float) — convertido de centavos pelo mapper
  paid: number
  pending: number
}
