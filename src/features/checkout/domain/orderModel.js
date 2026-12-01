// Order model + validation rules for the checkout flow.
// Money = integer piasters.

export const PAYMENT_METHODS = { CASH: 'cash', ONLINE: 'online' }

export const createEmptyOrder = () => ({
  customerName: '',
  customerPhone: '',
  customerAddress: '',
  customerNotes: '',
  paymentMethod: PAYMENT_METHODS.CASH,
})

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
/** Arabic-Indic digits to 0-9, spaces and dashes removed. */
export const normalizePhone = (v = '') =>
  String(v).replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d)).replace(/[\s-]/g, '')

// Must stay compatible with firestore.rules: name 3..120, phone ^01[0-2,5][0-9]{8}$, address <= 500.
export const validateOrderForm = (data, orderType) => {
  const errors = {}
  const name = data.customerName?.trim() ?? ''
  if (name.length < 3) errors.customerName = 'اكتب اسمك (3 حروف على الأقل)'
  const phone = normalizePhone(data.customerPhone)
  if (!phone) errors.customerPhone = 'اكتب رقم تليفونك'
  else if (!/^01[0-2,5]\d{8}$/.test(phone)) errors.customerPhone = 'الرقم لازم يكون 11 رقم ويبدأ بـ 01، مثال: 01012345678'
  if (orderType === 'delivery') {
    const addr = data.customerAddress?.trim() ?? ''
    if (addr.length < 10) errors.customerAddress = 'اكتب العنوان بالتفصيل (المدينة، الشارع، رقم المبنى)'
    else if (addr.length > 500) errors.customerAddress = 'العنوان طويل جداً'
  }
  return errors
}
