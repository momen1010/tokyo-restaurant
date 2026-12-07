// All money is stored as integer piasters (قرش). Display only converts at the edge.
export const toEGP = (piasters) => piasters / 100

const formatter = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 2 })

/** 8500 -> "٨٥" — no trailing .00 on round prices, decimals only when they exist. */
export const egpNumber = (piasters) => formatter.format(Math.round(piasters || 0) / 100)

/** 8500 -> "٨٥ ج.م" — the string form for prose, labels and printable tickets. */
export const formatEGP = (piasters) => `${egpNumber(piasters)} ج.م`
