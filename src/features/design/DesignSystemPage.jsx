import { useState } from 'react'
import Button from '@/shared/ui/Button.jsx'
import Card from '@/shared/ui/Card.jsx'
import Modal from '@/shared/ui/Modal.jsx'
import { TextField, TextArea, SelectField } from '@/shared/ui/Fields.jsx'
import Price from '@/design/components/Price.jsx'
import AddButton from '@/design/components/AddButton.jsx'
import ProductArt from '@/features/menu/components/ProductArt.jsx'

const SWATCHES = [
  ['black', 'var(--tk-black)', 'canvas'],
  ['coal', 'var(--tk-coal)', 'surface'],
  ['coal-soft', 'var(--tk-coal-soft)', 'raised'],
  ['coal-line', 'var(--tk-coal-line)', 'hairline'],
  ['blood', 'var(--tk-red-600)', 'primary'],
  ['blood-bright', 'var(--tk-red-500)', 'hover / price'],
  ['blood-deep', 'var(--tk-red-700)', 'pressed'],
  ['blood-darker', 'var(--tk-red-900)', 'deep glow'],
  ['paper', 'var(--tk-paper)', 'text'],
  ['paper-dim', 'var(--tk-paper-dim)', 'text 2'],
  ['paper-mute', 'var(--tk-paper-mute)', 'text 3'],
  ['paper-faint', 'var(--tk-paper-faint)', 'text 4'],
]

const TYPE = [
  ['text-d1', 'd1 — عنوان صفحة'],
  ['text-d2', 'd2 — عنوان قسم'],
  ['text-h1', 'h1 — عنوان كبير'],
  ['text-h2', 'h2 — عنوان'],
  ['text-h3', 'h3 — اسم صنف'],
  ['text-b1', 'b1 — نص أساسي'],
  ['text-b2', 'b2 — نص ثانوي'],
  ['text-cap', 'cap — تسمية صغيرة'],
]

function Block({ title, note, children }) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-h1 font-bold text-paper">{title}</h2>
        {note && <p className="mt-1 text-b2 text-paper-mute">{note}</p>}
      </div>
      {children}
    </section>
  )
}

export default function DesignSystemPage() {
  const [open, setOpen] = useState(false)
  return (
    <div className="container-page space-y-14 py-10">
      <header>
        <p className="eyebrow">نظام التصميم</p>
        <h1 className="mt-1 text-d1 font-bold">طوكيو — التوكنز والمكوّنات</h1>
        <p className="mt-2 max-w-prose text-b1 text-paper-dim">
          كل لون وحجم وخط ومسافة في الموقع جاي من <code dir="ltr" className="rounded bg-coal px-1.5 py-0.5 text-b2">src/design/tokens.css</code> عن طريق
          Tailwind. المكوّنات هنا هي نفسها اللي شغالة في المنيو والسلة.
        </p>
      </header>

      <Block title="الألوان" note="أسود للخلفية، أبيض للكلام، وأحمر واحد بدرجاته. مفيش لون تالت.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SWATCHES.map(([name, value, role]) => (
            <div key={name} className="overflow-hidden rounded-md border border-coal-line">
              <div className="h-16" style={{ background: value }} />
              <div className="bg-coal p-2.5">
                <p dir="ltr" className="text-b2 font-bold text-paper">{name}</p>
                <p className="text-cap text-paper-mute">{role}</p>
              </div>
            </div>
          ))}
        </div>
      </Block>

      <Block title="الخطوط" note="Reem Kufi للعناوين والأسعار، IBM Plex Sans Arabic للنص. المقاسات كلها clamp يعني بتكبر مع الشاشة.">
        <div className="space-y-3 rounded-lg border border-coal-line bg-coal p-5">
          {TYPE.map(([cls, label]) => (
            <p key={cls} className={`${cls} ${cls === 'text-cap' ? 'text-paper-mute' : 'text-paper'}`}>
              {label} <span dir="ltr" className="text-cap text-paper-faint">{cls}</span>
            </p>
          ))}
        </div>
      </Block>

      <Block title="السعر" note="مكوّن واحد لكل الأسعار: أرقام LTR، tabular، والجنيه بحجم أصغر.">
        <div className="flex flex-wrap items-center gap-6 rounded-lg border border-coal-line bg-coal p-5">
          <Price value={8500} size="sm" />
          <Price value={8500} size="md" />
          <Price value={8500} size="lg" />
          <Price value={8500} size="xl" />
          <Price value={12550} size="lg" tone="muted" />
        </div>
      </Block>

      <Block title="الأزرار" note="زر أساسي أحمر، زر شفاف بحدود، وزر إضافة للسلة المختصر.">
        <div className="flex flex-wrap items-center gap-3">
          <Button>أساسي</Button>
          <Button variant="ghost">شفاف</Button>
          <Button variant="dark">داكن</Button>
          <Button size="sm">صغير</Button>
          <Button size="lg">كبير</Button>
          <Button disabled>معطل</Button>
          <AddButton />
          <AddButton variant="icon" />
          <AddButton done />
        </div>
      </Block>

      <Block title="بطاقة الصنف" note="نفس المكوّن بشكلين: صورة كبيرة على الديسكتوب، وصف مختصر على الموبايل.">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="overflow-hidden">
            <ProductArt name="بيتزا مارجريتا" src="/images/menu/pizza-margherita.webp" sizes="360px" />
            <div className="p-4">
              <h3 className="text-h3 font-bold">بيتزا مارجريتا</h3>
              <p className="mt-1 text-b2 text-paper-mute">عجينة إيطالية، صوص طماطم وموتزريلا.</p>
              <div className="mt-3 flex items-center justify-between">
                <Price value={12000} size="lg" />
                <AddButton label="اختار" />
              </div>
            </div>
          </Card>
          <Card className="p-2.5 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3">
              <ProductArt name="كريب كبدة" src="/images/menu/crepe-kebda.webp" ratio="" sizes="88px" className="h-[88px] w-[88px] rounded-md" />
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-h3 font-bold">كريب كبدة</h3>
                <p className="line-clamp-2 text-b2 text-paper-mute">كبدة جريل مع خضار في كريب مقرمش.</p>
                <div className="mt-2 flex items-center justify-between">
                  <Price value={8500} size="md" />
                  <AddButton variant="icon" />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </Block>

      <Block title="الحقول" note="حقل واحد بارتفاع 48 بكسل، وحالة خطأ واضحة.">
        <div className="max-w-md space-y-4">
          <TextField label="الاسم" placeholder="اكتب اسمك" hint="هيظهر على الطلب" />
          <TextField label="رقم الهاتف" defaultValue="0100" error="الرقم غير صحيح" dir="ltr" />
          <SelectField label="نوع الطلب"><option>توصيل</option><option>استلام</option></SelectField>
          <TextArea label="ملاحظات" />
        </div>
      </Block>

      <Block title="النافذة المنبثقة" note="Esc أو الضغط برة يقفلها، والفوتر ثابت تحت.">
        <Button onClick={() => setOpen(true)}>افتح نافذة الصنف</Button>
        <Modal open={open} onClose={() => setOpen(false)} title="بيتزا مارجريتا"
          footer={<div className="flex items-center justify-between gap-3 p-3"><Price value={12000} size="lg" /><Button onClick={() => setOpen(false)}>إضافة للسلة</Button></div>}>
          <div className="p-4">
            <ProductArt name="بيتزا مارجريتا" src="/images/menu/pizza-margherita.webp" sizes="480px" className="rounded-lg" />
            <p className="mt-3 text-b1 text-paper-dim">عجينة إيطالية، صوص طماطم وموتزريلا طازة.</p>
          </div>
        </Modal>
      </Block>
    </div>
  )
}
