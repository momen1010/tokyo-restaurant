export const inputCls = (err) =>
  `min-h-[52px] w-full rounded-lg border bg-coal-soft px-4 text-base text-paper placeholder:text-paper/40 transition-colors focus:outline-none focus:ring-2 ${err ? 'border-blood-bright focus:ring-blood-bright/40' : 'border-coal-line focus:border-blood-bright focus:ring-blood-bright/30'}`

export default function Field({ id, label, required, hint, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold text-paper">
        {label} {required && <span className="text-blood-bright" aria-hidden>*</span>}
        {!required && <span className="font-normal text-paper/50"> (اختياري)</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-paper/50">{hint}</p>}
      {error && <p id={`${id}-err`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-blood-bright"><span aria-hidden>⚠</span>{error}</p>}
    </div>
  )
}
