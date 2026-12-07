import { PAYMENT_METHODS } from '../domain/orderModel.js'
import OnlinePayment from './OnlinePayment.jsx'

const OPTS = [
  { id: PAYMENT_METHODS.CASH, title: 'عند الاستلام', desc: 'ادفع كاش للمندوب' },
  { id: PAYMENT_METHODS.ONLINE, title: 'فودافون كاش / إنستاباي', desc: 'حوّل وابعت الإيصال واتساب' },
]

export default function PaymentChoice({ value, onChange }) {
  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="طريقة الدفع" className="grid gap-3 sm:grid-cols-2">
        {OPTS.map((o) => {
          const on = value === o.id
          return (
            <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.id)}
              className={`flex min-h-[72px] items-center gap-3 rounded-lg border-2 p-4 text-start transition-all ${on ? 'border-blood-bright bg-blood/15 shadow-red-glow' : 'border-coal-line bg-coal-soft hover:border-paper/30'}`}>
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-blood-bright' : 'border-paper/40'}`}>{on && <span className="h-3 w-3 rounded-full bg-blood-bright" />}</span>
              <span><span className="block font-bold text-paper">{o.title}</span><span className="text-sm text-paper/60">{o.desc}</span></span>
            </button>
          )
        })}
      </div>
      {value === PAYMENT_METHODS.ONLINE && <OnlinePayment />}
    </div>
  )
}
