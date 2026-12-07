/** Counts and quantities use the same Arabic-Indic digits as the prices. */
const int = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 })

export const num = (n) => int.format(Number(n) || 0)
