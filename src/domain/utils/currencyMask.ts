const brlFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatCurrencyBRL(value: number): string {
  return brlFormatter.format(value)
}

/**
 * Máscara "da direita para a esquerda": trata cada dígito digitado como parte do
 * valor em centavos (ex: "2" -> "R$ 0,02", "29089" -> "R$ 290,89"), ignorando
 * qualquer caractere não numérico já presente no valor (R$, pontos, vírgula).
 */
export function maskCurrencyInput(rawValue: string): string {
  const digitsOnly = rawValue.replace(/\D/g, '')
  if (!digitsOnly) return ''
  const cents = parseInt(digitsOnly, 10)
  return formatCurrencyBRL(cents / 100)
}

export function parseCurrencyToCents(maskedValue: string): number {
  const digitsOnly = maskedValue.replace(/\D/g, '')
  return digitsOnly ? parseInt(digitsOnly, 10) : 0
}
