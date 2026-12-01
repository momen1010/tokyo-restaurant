import { useEffect, useState } from 'react'
import { subscribeCategories, upsertCategory, setCategoryActive } from '../data/adminCategoriesRepo.js'
import { PageHeader, Panel, Field, inputCls, EmptyState, ErrorState } from '../ui/AdminUI.jsx'

export default function CategoriesPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [edit, setEdit] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => subscribeCategories(
    (d) => { setRows(d); setLoading(false) },
    () => { setError('تعذر تحميل الأقسام.'); setLoading(false) }
  ), [])

  const save = async () => {
    if (!edit.name.trim()) return setError('اكتب اسم القسم.')
    const id = edit.id || edit.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-')
    if (!id) return setError('اكتب معرّف القسم بالإنجليزي (مثال: desserts).')
    setBusy(true); setError(null)
    try { await upsertCategory(id, edit); setEdit(null) }
    catch { setError('تعذر الحفظ. تأكد من الصلاحيات.') }
    finally { setBusy(false) }
  }
  const toggle = async (c) => {
    try { await setCategoryActive(c.id, c.isActive === false) } catch { setError('تعذر التحديث.') }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="الأقسام" subtitle={`${rows.length} قسم`}
        actions={<button type="button" onClick={() => setEdit({ id: '', slug: '', name: '', tagline: '', imageUrl: '', sortOrder: rows.length + 1, isActive: true })} className="min-h-[44px] rounded-md bg-blood px-4 font-bold text-white hover:bg-blood-bright">+ قسم جديد</button>} />
      {error && <ErrorState>{error}</ErrorState>}
      {edit && (
        <Panel title={edit.id ? 'تعديل القسم' : 'قسم جديد'}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="الاسم"><input className={inputCls} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            {!edit.id && <Field label="المعرّف (إنجليزي)"><input dir="ltr" className={inputCls} value={edit.slug} onChange={(e) => setEdit({ ...edit, slug: e.target.value })} /></Field>}
            <Field label="وصف قصير"><input className={inputCls} value={edit.tagline ?? ''} onChange={(e) => setEdit({ ...edit, tagline: e.target.value })} /></Field>
            <Field label="رابط الصورة"><input dir="ltr" className={inputCls} value={edit.imageUrl ?? ''} onChange={(e) => setEdit({ ...edit, imageUrl: e.target.value })} /></Field>
            <Field label="الترتيب"><input type="number" className={inputCls} value={edit.sortOrder} onChange={(e) => setEdit({ ...edit, sortOrder: e.target.value })} /></Field>
          </div>
          <div className="mt-4 flex gap-2">
            <button type="button" disabled={busy} onClick={save} className="min-h-[44px] rounded-md bg-blood px-5 font-bold text-white disabled:opacity-50">حفظ</button>
            <button type="button" onClick={() => setEdit(null)} className="min-h-[44px] rounded-md border border-coal-line px-5 font-bold text-paper/70">إلغاء</button>
          </div>
        </Panel>
      )}
      {loading ? <div className="h-24 animate-pulse rounded-card bg-coal-soft" /> : rows.length === 0 ? <EmptyState>لا توجد أقسام.</EmptyState> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((c) => (
            <div key={c.id} className={`rounded-card border border-coal-line bg-coal/40 p-4 ${c.isActive === false ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div><p className="text-lg font-bold text-white">{c.name}</p><p className="text-xs text-paper/50" dir="ltr">{c.id} · #{c.sortOrder}</p></div>
                <span className={`rounded px-2 py-0.5 text-xs font-bold ${c.isActive === false ? 'bg-coal-soft text-paper/60' : 'bg-emerald-600 text-white'}`}>{c.isActive === false ? 'مخفي' : 'ظاهر'}</span>
              </div>
              {c.tagline && <p className="mt-1 text-sm text-paper/60">{c.tagline}</p>}
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => setEdit({ ...c, slug: c.id })} className="min-h-[40px] flex-1 rounded-md border border-coal-line text-sm font-bold text-paper/80 hover:text-white">تعديل</button>
                <button type="button" onClick={() => toggle(c)} className="min-h-[40px] flex-1 rounded-md border border-coal-line text-sm font-bold text-paper/80 hover:text-white">{c.isActive === false ? 'إظهار' : 'إخفاء'}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
