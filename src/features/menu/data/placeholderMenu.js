// Menu content mirrored from the restaurant's own published menu (Canva, Dec 2026).
// Item names and prices are theirs, kept exactly as written, including their spelling.
// Prices are in piasters (EGP * 100). "M" is the base price; "L" is base + priceDelta.
// The server still re-prices every order; this file only drives the public UI.
// Used by menuService only when Firebase is not configured, and by scripts/seed.mjs for the emulator.

export const categories = [
  { id: 'crepe', name: 'كريب', tagline: 'حلو أو مالح، على مزاجك', sortOrder: 1, imageUrl: '/images/menu/crepe-chicken.webp' },
  { id: 'pizza', name: 'بيتزا', tagline: 'من الفرن على طول', sortOrder: 2, imageUrl: '/images/menu/pizza-margherita.webp' },
  { id: 'fatayer', name: 'فطاير', tagline: 'مقرمشة ومحشية', sortOrder: 3, imageUrl: '/images/menu/fatira-kofta.webp' },
  { id: 'fatayer-sweet', name: 'فطاير حلو', tagline: 'حلوى سخنة من الفرن', sortOrder: 4, imageUrl: '/images/menu/fatira-sweet-nutella.webp' },
  { id: 'sandwiches', name: 'ساندوتشات', tagline: 'لقمة ورا لقمة', sortOrder: 5, imageUrl: '/images/menu/sandwich-zinger.webp' },
  { id: 'meals', name: 'وجبات', tagline: 'وجبة كاملة تشبعك', sortOrder: 6, imageUrl: '/images/menu/meal-arabi-single.webp' },
  { id: 'pasta', name: 'مكرونة', tagline: 'صوص على قد المزاج', sortOrder: 7, imageUrl: '/images/menu/pasta-shawarma.webp' },
]

const sizes = (m, l) => [
  { id: 'm', name: 'وسط', priceDelta: 0 },
  { id: 'l', name: 'كبير', priceDelta: l - m },
]

// Extras from the restaurant's "اضافات" page (prices in piasters).
// The pizza page also lists "اضافة موتزريلا" at 20 (وسط) / 25 (كبير): that one is priced by size.
const extras = [
  { id: 'x-mozzarella', name: 'جبنة موتزريلا', price: 1000 },
  { id: 'x-roumi', name: 'جبنة رومي', price: 2000 },
  { id: 'x-fries', name: 'بطاطس', price: 2000 },
  { id: 'x-mushroom', name: 'مشروم', price: 1000 },
  { id: 'x-sauce-sweet-chili', name: 'صوص سويت شيلي', price: 2000 },
  { id: 'x-sauce-ranch', name: 'صوص رانش', price: 2500 },
  { id: 'x-sauce-bbq', name: 'صوص باربيكيو', price: 2500 },
  { id: 'x-sauce-smoky-fire', name: 'صوص سموكي فاير', price: 2000 },
]
const pizzaMozzarella = { id: 'mozzarella', name: 'اضافه موتزريلا', price: 2000, priceByVariant: { m: 2000, l: 2500 } }
// Sweet items get no extras (cheese and sauces make no sense on them).
const NO_EXTRAS = new Set(['fatayer-sweet', 'crepe-chocolate'])
const withExtras = (p) => {
  if (NO_EXTRAS.has(p.categoryId) || NO_EXTRAS.has(p.id)) return { ...p, addOns: [] }
  return { ...p, addOns: p.categoryId === 'pizza' ? [pizzaMozzarella, ...extras] : extras }
}

const img = (slug) => `/images/menu/${slug}.webp`

const baseProducts = [
  // ---------- كريب ----------
  {
    id: 'crepe-kenda', categoryId: 'crepe', name: 'كريب كبدة',
    description: 'كبدة جريل مع خضار في كريب مقرمش.',
    basePrice: 8500, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-kebda'),
  },
  {
    id: 'crepe-burger-lahma', categoryId: 'crepe', name: 'كريب برجر لحمة',
    description: 'قطع برجر لحمة مع جبنة وصوص.',
    basePrice: 9000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-burger-lahma'),
  },
  {
    id: 'crepe-lahma-mafruma', categoryId: 'crepe', name: 'كريب لحمة مفرومة',
    description: 'لحمة مفرومة متتبلة مع جبنة.',
    basePrice: 10000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-lahma-mafruma'),
  },
  {
    id: 'crepe-kofta', categoryId: 'crepe', name: 'كريب كفتة',
    description: 'كفتة مشوية مع فلفل وجبنة.',
    basePrice: 9500, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-kofta'),
  },
  {
    id: 'crepe-sogok', categoryId: 'crepe', name: 'كريب سجق',
    description: 'سجق بلدي حار مع جبنة سايحة.',
    basePrice: 9500, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-sogok'),
  },
  {
    id: 'crepe-sosis', categoryId: 'crepe', name: 'كريب سوسيس لحمة',
    description: 'سوسيس لحمة مع جبنة وخضار.',
    basePrice: 8500, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-sosis'),
  },
  {
    id: 'crepe-shawarma', categoryId: 'crepe', name: 'كريب شاورما فراخ',
    description: 'شاورما فراخ بصوص الثوم.',
    basePrice: 10000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-shawarma'),
  },
  {
    id: 'crepe-panee', categoryId: 'crepe', name: 'كريب بانيه',
    description: 'بانيه مقرمش مع جبنة وصوص.',
    basePrice: 9000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-panee'),
  },
  {
    id: 'crepe-strips', categoryId: 'crepe', name: 'كريب ستربس',
    description: 'ستربس فراخ مقرمش مع جبنة.',
    basePrice: 10000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-strips'),
  },
  {
    id: 'crepe-tawook', categoryId: 'crepe', name: 'كريب شيش طاووق',
    description: 'شيش طاووق مشوي مع فلفل ألوان.',
    basePrice: 10500, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-tawook'),
  },
  {
    id: 'crepe-fajita', categoryId: 'crepe', name: 'كريب فاهيتا',
    description: 'فراخ فاهيتا مع فلفل وبصل.',
    basePrice: 10500, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-fajita'),
  },
  {
    id: 'crepe-potato', categoryId: 'crepe', name: 'كريب بطاطس',
    description: 'بطاطس مقلية مع صوص في كريب.',
    basePrice: 6500, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-potato'),
  },
  {
    id: 'crepe-tuna', categoryId: 'crepe', name: 'كريب تونة',
    description: 'تونة مع بصل وزيتون.',
    basePrice: 10000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-tuna'),
  },
  {
    id: 'crepe-shrimp', categoryId: 'crepe', name: 'كريب جمبري',
    description: 'جمبري مع ثوم وصوص طماطم.',
    basePrice: 18000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-shrimp'),
  },
  {
    id: 'crepe-mix-cheese', categoryId: 'crepe', name: 'كريب ميكس جبن',
    description: 'خليط موتزريلا ورومي وشيدر.',
    basePrice: 9500, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-mix-cheese'),
  },
  {
    id: 'crepe-mix-meat', categoryId: 'crepe', name: 'كريب ميكس لحوم',
    description: 'لحمة مفرومة وكفتة وسجق.',
    basePrice: 12000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-mix-meat'),
  },
  {
    id: 'crepe-mix-chicken', categoryId: 'crepe', name: 'كريب ميكس فراخ',
    description: 'شاورما وستربس وشيش طاووق.',
    basePrice: 12000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-mix-chicken'),
  },
  {
    id: 'crepe-mushroom', categoryId: 'crepe', name: 'كريب مشروم',
    description: 'مشروم طازج مع جبنة.',
    basePrice: 7000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-mushroom'),
  },
  {
    id: 'crepe-ranch', categoryId: 'crepe', name: 'كريب تشيكن رانش',
    description: 'فراخ مع صوص رانش كريمي.',
    basePrice: 13000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-ranch'),
  },
  {
    id: 'crepe-bbq', categoryId: 'crepe', name: 'كريب تشيكن باربيكيو',
    description: 'فراخ بصوص باربيكيو مدخن.',
    basePrice: 13000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-bbq'),
  },
  {
    id: 'crepe-fighter', categoryId: 'crepe', name: 'كريب فايتر',
    description: 'فراخ مقرمشة حارة مع جبنة وصوص طوكيو.',
    basePrice: 15000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-fighter'),
  },
  {
    id: 'crepe-chocolate', categoryId: 'crepe', name: 'كريب شيكولاتة',
    description: 'شيكولاتة سايحة في كريب سخن.',
    basePrice: 7000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('crepe-chocolate'),
  },

  // ---------- بيتزا ----------
  {
    id: 'pizza-burger-lahma', categoryId: 'pizza', name: 'بيتزا برجر لحمة',
    description: 'قطع برجر لحمة متتبلة مع موتزريلا وصوص الطماطم.',
    basePrice: 14500, isAvailable: true, variants: sizes(14500, 18500), addOns: [],
    imageUrl: img('pizza-burger-lahma'),
  },
  {
    id: 'pizza-lahma-mafruma', categoryId: 'pizza', name: 'بيتزا لحمة مفرومة',
    description: 'لحمة مفرومة متتبلة ومغطاة بالجبنة السايحة.',
    basePrice: 17000, isAvailable: true, variants: sizes(17000, 21000), addOns: [],
    imageUrl: img('pizza-lahma-mafruma'),
  },
  {
    id: 'pizza-kofta', categoryId: 'pizza', name: 'بيتزا كفتة',
    description: 'كفتة مشوية على الفحم مع فلفل وموتزريلا.',
    basePrice: 16000, isAvailable: true, variants: sizes(16000, 20000), addOns: [],
    imageUrl: img('pizza-kofta'), badge: 'popular',
  },
  {
    id: 'pizza-sogok', categoryId: 'pizza', name: 'بيتزا سجق',
    description: 'سجق بلدي حار مع جبنة موتزريلا وصوص طماطم.',
    basePrice: 17000, isAvailable: true, variants: sizes(17000, 22000), addOns: [],
    imageUrl: img('pizza-sogok'),
  },
  {
    id: 'pizza-sosis', categoryId: 'pizza', name: 'بيتزا سوسيس لحمة',
    description: 'شرائح سوسيس لحمة مع جبنة وخضار مشوية.',
    basePrice: 14000, isAvailable: true, variants: sizes(14000, 18000), addOns: [],
    imageUrl: img('pizza-sosis'),
  },
  {
    id: 'pizza-shawarma', categoryId: 'pizza', name: 'بيتزا شاورما فراخ',
    description: 'شاورما فراخ بصوص الثوم مع موتزريلا.',
    basePrice: 17000, isAvailable: true, variants: sizes(17000, 21000), addOns: [],
    imageUrl: img('pizza-shawarma'), badge: 'popular',
  },
  {
    id: 'pizza-panee', categoryId: 'pizza', name: 'بيتزا بانيه',
    description: 'قطع بانيه مقرمشة مع جبنة وصوص طوكيو.',
    basePrice: 14000, isAvailable: true, variants: sizes(14000, 18000), addOns: [],
    imageUrl: img('pizza-panee'),
  },
  {
    id: 'pizza-strips', categoryId: 'pizza', name: 'بيتزا ستربس',
    description: 'ستربس فراخ مقرمش مع جبنة سايحة.',
    basePrice: 17000, isAvailable: true, variants: sizes(17000, 22000), addOns: [],
    imageUrl: img('pizza-strips'),
  },
  {
    id: 'pizza-tawook', categoryId: 'pizza', name: 'بيتزا شيش طاووق',
    description: 'شيش طاووق مشوي مع فلفل ألوان وجبنة.',
    basePrice: 17500, isAvailable: true, variants: sizes(17500, 22000), addOns: [],
    imageUrl: img('pizza-tawook'),
  },
  {
    id: 'pizza-fajita', categoryId: 'pizza', name: 'بيتزا فاهيتا',
    description: 'فراخ فاهيتا مع فلفل وبصل وموتزريلا.',
    basePrice: 18000, isAvailable: true, variants: sizes(18000, 22000), addOns: [],
    imageUrl: img('pizza-fajita'),
  },
  {
    id: 'pizza-basturma', categoryId: 'pizza', name: 'بيتزا بسطرمة',
    description: 'بسطرمة بالثوم مع جبنة موتزريلا.',
    basePrice: 24000, isAvailable: true, variants: sizes(24000, 28000), addOns: [],
    imageUrl: img('pizza-basturma'),
  },
  {
    id: 'pizza-mix-cheese', categoryId: 'pizza', name: 'بيتزا ميكس جبن',
    description: 'خليط جبنة موتزريلا ورومي وشيدر.',
    basePrice: 17000, isAvailable: true, variants: sizes(17000, 20000), addOns: [],
    imageUrl: img('pizza-mix-cheese'),
  },
  {
    id: 'pizza-mix-meat', categoryId: 'pizza', name: 'بيتزا ميكس لحوم',
    description: 'لحمة مفرومة وكفتة وسجق في بيتزا واحدة.',
    basePrice: 19000, isAvailable: true, variants: sizes(19000, 24000), addOns: [],
    imageUrl: img('pizza-mix-meat'), badge: 'popular',
  },
  {
    id: 'pizza-mix-chicken', categoryId: 'pizza', name: 'بيتزا ميكس فراخ',
    description: 'شاورما وستربس وشيش طاووق مع جبنة.',
    basePrice: 18500, isAvailable: true, variants: sizes(18500, 24000), addOns: [],
    imageUrl: img('pizza-mix-chicken'),
  },
  {
    id: 'pizza-tuna', categoryId: 'pizza', name: 'بيتزا تونة',
    description: 'تونة مع بصل وزيتون وجبنة.',
    basePrice: 18000, isAvailable: true, variants: sizes(18000, 25000), addOns: [],
    imageUrl: img('pizza-tuna'),
  },
  {
    id: 'pizza-ranch', categoryId: 'pizza', name: 'بيتزا تشيكن رانش',
    description: 'فراخ مع صوص رانش كريمي وجبنة موتزريلا.',
    basePrice: 19000, isAvailable: true, variants: sizes(19000, 24000), addOns: [],
    imageUrl: img('pizza-ranch'), badge: 'new',
  },
  {
    id: 'pizza-bbq', categoryId: 'pizza', name: 'بيتزا تشيكن باربيكيو',
    description: 'فراخ بصوص باربيكيو مدخن مع جبنة.',
    basePrice: 19000, isAvailable: true, variants: sizes(19000, 24000), addOns: [],
    imageUrl: img('pizza-bbq'),
  },
  {
    id: 'pizza-mushroom', categoryId: 'pizza', name: 'بيتزا مشروم',
    description: 'مشروم طازج مع جبنة موتزريلا.',
    basePrice: 13500, isAvailable: true, variants: sizes(13500, 17000), addOns: [],
    imageUrl: img('pizza-mushroom'),
  },
  {
    id: 'pizza-shrimp', categoryId: 'pizza', name: 'بيتزا جمبري',
    description: 'جمبري مع ثوم وصوص طماطم وجبنة.',
    basePrice: 27000, isAvailable: true, variants: sizes(27000, 35000), addOns: [],
    imageUrl: img('pizza-shrimp'),
  },
  {
    id: 'pizza-margherita', categoryId: 'pizza', name: 'بيتزا مارجريتا',
    description: 'صوص طماطم وموتزريلا وريحان.',
    basePrice: 13000, isAvailable: true, variants: sizes(13000, 16000), addOns: [],
    imageUrl: img('pizza-margherita'),
  },
  {
    id: 'pizza-salami', categoryId: 'pizza', name: 'بيتزا سلامي',
    description: 'شرائح سلامي مع موتزريلا وصوص طماطم.',
    basePrice: 20000, isAvailable: true, variants: sizes(20000, 24000), addOns: [],
    imageUrl: img('pizza-salami'),
  },

  // ---------- فطاير ----------
  {
    id: 'fatira-burger-lahma', categoryId: 'fatayer', name: 'فطيرة برجر لحمة',
    description: 'قطع برجر لحمة جوّه عجينة مقرمشة.',
    basePrice: 16000, isAvailable: true, variants: sizes(16000, 21000), addOns: [],
    imageUrl: img('fatira-burger-lahma'),
  },
  {
    id: 'fatira-lahma-mafruma', categoryId: 'fatayer', name: 'فطيرة لحمة مفرومة',
    description: 'لحمة مفرومة متتبلة في عجينة سمسم.',
    basePrice: 18500, isAvailable: true, variants: sizes(18500, 22500), addOns: [],
    imageUrl: img('fatira-lahma-mafruma'), badge: 'popular',
  },
  {
    id: 'fatira-kofta', categoryId: 'fatayer', name: 'فطيرة كفتة',
    description: 'كفتة مشوية مع بصل وفلفل.',
    basePrice: 17000, isAvailable: true, variants: sizes(17000, 21000), addOns: [],
    imageUrl: img('fatira-kofta'),
  },
  {
    id: 'fatira-sogok', categoryId: 'fatayer', name: 'فطيرة سجق',
    description: 'سجق بلدي حار في عجينة مقرمشة.',
    basePrice: 18000, isAvailable: true, variants: sizes(18000, 23500), addOns: [],
    imageUrl: img('fatira-sogok'),
  },
  {
    id: 'fatira-sosis', categoryId: 'fatayer', name: 'فطيرة سوسيس لحمة',
    description: 'سوسيس لحمة مع جبنة وخضار.',
    basePrice: 16000, isAvailable: true, variants: sizes(16000, 21000), addOns: [],
    imageUrl: img('fatira-sosis'),
  },
  {
    id: 'fatira-shawarma', categoryId: 'fatayer', name: 'فطيرة شاورما فراخ',
    description: 'شاورما فراخ بصوص الثوم مع مخلل.',
    basePrice: 18500, isAvailable: true, variants: sizes(18500, 22000), addOns: [],
    imageUrl: img('fatira-shawarma'),
  },
  {
    id: 'fatira-panee', categoryId: 'fatayer', name: 'فطيرة بانيه',
    description: 'بانيه مقرمش مع جبنة وصوص.',
    basePrice: 16000, isAvailable: true, variants: sizes(16000, 20000), addOns: [],
    imageUrl: img('fatira-panee'),
  },
  {
    id: 'fatira-strips', categoryId: 'fatayer', name: 'فطيرة ستربس',
    description: 'ستربس فراخ مقرمش مع جبنة سايحة.',
    basePrice: 19000, isAvailable: true, variants: sizes(19000, 22000), addOns: [],
    imageUrl: img('fatira-strips'),
  },
  {
    id: 'fatira-tawook', categoryId: 'fatayer', name: 'فطيرة شيش طاووق',
    description: 'شيش طاووق مشوي مع فلفل ألوان.',
    basePrice: 19000, isAvailable: true, variants: sizes(19000, 22000), addOns: [],
    imageUrl: img('fatira-tawook'),
  },
  {
    id: 'fatira-fajita', categoryId: 'fatayer', name: 'فطيرة فاهيتا',
    description: 'فراخ فاهيتا مع فلفل وبصل وجبنة.',
    basePrice: 19500, isAvailable: true, variants: sizes(19500, 24000), addOns: [],
    imageUrl: img('fatira-fajita'),
  },
  {
    id: 'fatira-basturma', categoryId: 'fatayer', name: 'فطيرة بسطرمة',
    description: 'بسطرمة بالثوم مع جبنة.',
    basePrice: 24000, isAvailable: true, variants: sizes(24000, 28000), addOns: [],
    imageUrl: img('fatira-basturma'),
  },
  {
    id: 'fatira-mix-cheese', categoryId: 'fatayer', name: 'فطيرة ميكس جبن',
    description: 'خليط جبنة موتزريلا ورومي وشيدر.',
    basePrice: 18000, isAvailable: true, variants: sizes(18000, 22500), addOns: [],
    imageUrl: img('fatira-mix-cheese'),
  },
  {
    id: 'fatira-mix-meat', categoryId: 'fatayer', name: 'فطيرة ميكس لحوم',
    description: 'لحمة مفرومة وكفتة وسجق مع بعض.',
    basePrice: 21000, isAvailable: true, variants: sizes(21000, 26000), addOns: [],
    imageUrl: img('fatira-mix-meat'),
  },
  {
    id: 'fatira-mix-chicken', categoryId: 'fatayer', name: 'فطيرة ميكس فراخ',
    description: 'شاورما وستربس وشيش طاووق في فطيرة واحدة.',
    basePrice: 21000, isAvailable: true, variants: sizes(21000, 26000), addOns: [],
    imageUrl: img('fatira-mix-chicken'), badge: 'popular',
  },
  {
    id: 'fatira-tuna', categoryId: 'fatayer', name: 'فطيرة تونة',
    description: 'تونة مع بصل وزيتون.',
    basePrice: 19000, isAvailable: true, variants: sizes(19000, 24000), addOns: [],
    imageUrl: img('fatira-tuna'),
  },
  {
    id: 'fatira-ranch', categoryId: 'fatayer', name: 'فطيرة تشيكن رانش',
    description: 'فراخ مع صوص رانش كريمي.',
    basePrice: 21000, isAvailable: true, variants: sizes(21000, 24000), addOns: [],
    imageUrl: img('fatira-ranch'), badge: 'new',
  },
  {
    id: 'fatira-bbq', categoryId: 'fatayer', name: 'فطيرة تشيكن باربيكيو',
    description: 'فراخ بصوص باربيكيو مدخن.',
    basePrice: 21000, isAvailable: true, variants: sizes(21000, 24000), addOns: [],
    imageUrl: img('fatira-bbq'),
  },
  {
    id: 'fatira-mushroom', categoryId: 'fatayer', name: 'فطيرة مشروم',
    description: 'مشروم طازج مع جبنة.',
    basePrice: 14500, isAvailable: true, variants: sizes(14500, 17000), addOns: [],
    imageUrl: img('fatira-mushroom'),
  },
  {
    id: 'fatira-shrimp', categoryId: 'fatayer', name: 'فطيرة جمبري',
    description: 'جمبري مع ثوم وصوص طماطم.',
    basePrice: 28000, isAvailable: true, variants: sizes(28000, 35000), addOns: [],
    imageUrl: img('fatira-shrimp'),
  },
  {
    id: 'fatira-sogok-kiri', categoryId: 'fatayer', name: 'فطيرة سجق كيري',
    description: 'سجق مع جبنة كيري سايحة.',
    basePrice: 21000, isAvailable: true, variants: sizes(21000, 26500), addOns: [],
    imageUrl: img('fatira-sogok-kiri'),
  },

  // ---------- ساندوتشات ----------
  {
    id: 'sandwich-kofta', categoryId: 'sandwiches', name: 'ساندوتش كفتة',
    description: 'كفتة مشوية مع طحينة وسلطة.',
    basePrice: 8500, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('sandwich-kofta'),
  },
  {
    id: 'sandwich-liver', categoryId: 'sandwiches', name: 'ساندوتش كبدة جريل',
    description: 'كبدة مشوية على الجريل مع فلفل وليمون.',
    basePrice: 5000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('sandwich-liver'),
  },
  {
    id: 'sandwich-sogok', categoryId: 'sandwiches', name: 'ساندوتش سجق',
    description: 'سجق بلدي حار مع بصل وفلفل.',
    basePrice: 8500, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('sandwich-sogok'),
  },
  {
    id: 'sandwich-fajita', categoryId: 'sandwiches', name: 'ساندوتش فاهيتا فراخ',
    description: 'فراخ فاهيتا مع فلفل وجبنة.',
    basePrice: 9000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('sandwich-fajita'),
  },
  {
    id: 'sandwich-zinger', categoryId: 'sandwiches', name: 'ساندوتش زنجر',
    description: 'زنجر مقرمش حار مع صوص خاص.',
    basePrice: 11000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('sandwich-zinger'), badge: 'popular',
  },
  {
    id: 'sandwich-shawarma-french', categoryId: 'sandwiches', name: 'ساندوتش شاورما فراخ فرنساوي',
    description: 'شاورما فراخ فرنساوي مع بطاطس وصوص ثوم.',
    basePrice: 9000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('sandwich-shawarma-french'),
  },
  {
    id: 'sandwich-shawarma-syrian', categoryId: 'sandwiches', name: 'ساندوتش شاورما فراخ سوري',
    description: 'شاورما فراخ على الطريقة السورية مع طحينة.',
    basePrice: 9000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('sandwich-shawarma-syrian'), badge: 'popular',
  },
  {
    id: 'sandwich-potato', categoryId: 'sandwiches', name: 'ساندوتش بطاطس سوري',
    description: 'بطاطس مقلية مع صوص سوري في عيش صاج.',
    basePrice: 4500, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('sandwich-potato'),
  },
  {
    id: 'sandwich-burger-beef', categoryId: 'sandwiches', name: 'ساندوتش برجر لحمة',
    description: 'برجر لحمة مع جبنة وخضار.',
    basePrice: 13000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('sandwich-burger-beef'),
  },
  {
    id: 'sandwich-burger-chicken', categoryId: 'sandwiches', name: 'ساندوتش برجر فراخ',
    description: 'برجر فراخ مقرمش مع جبنة وصوص.',
    basePrice: 13500, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('sandwich-burger-chicken'),
  },
  {
    id: 'sandwich-twister', categoryId: 'sandwiches', name: 'ساندوتش تويستر',
    description: 'ستربس فراخ ملفوف في عيش مع صوص.',
    basePrice: 11000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('sandwich-twister'),
  },

  // ---------- مكرونة ----------
  {
    id: 'pasta-shawarma', categoryId: 'pasta', name: 'مكرونة شاورما فراخ',
    description: 'مكرونة بصوص كريمي مع شاورما فراخ وجبنة.',
    basePrice: 12500, isAvailable: true, variants: sizes(12500, 16000), addOns: [],
    imageUrl: img('pasta-shawarma'), badge: 'popular',
  },
  {
    id: 'pasta-beef', categoryId: 'pasta', name: 'مكرونة لحمة مفرومة',
    description: 'مكرونة بصوص طماطم مع لحمة مفرومة.',
    basePrice: 12500, isAvailable: true, variants: sizes(12500, 16000), addOns: [],
    imageUrl: img('pasta-beef'),
  },

  // ---------- فطاير حلو ----------
  {
    id: 'fatira-sweet-qishta', categoryId: 'fatayer-sweet', name: 'فطيرة قشطة وعسل',
    description: 'قشطة طازجة وعسل نحل على فطيرة مقرمشة.',
    basePrice: 11000, isAvailable: true, variants: sizes(11000, 14000), addOns: [],
    imageUrl: img('fatira-sweet-qishta'),
  },
  {
    id: 'fatira-sweet-nuts', categoryId: 'fatayer-sweet', name: 'فطيرة مكسرات',
    description: 'مكسرات مشكلة بعسل على فطيرة هشة.',
    basePrice: 15000, isAvailable: true, variants: sizes(15000, 18000), addOns: [],
    imageUrl: img('fatira-sweet-nuts'),
  },
  {
    id: 'fatira-sweet-custard', categoryId: 'fatayer-sweet', name: 'فطيرة كاستر',
    description: 'كاسترد كريمي ناعم جوه فطيرة سخنة.',
    basePrice: 10000, isAvailable: true, variants: sizes(10000, 13000), addOns: [],
    imageUrl: img('fatira-sweet-custard'),
  },
  {
    id: 'fatira-sweet-nutella', categoryId: 'fatayer-sweet', name: 'فطيرة نوتيلا',
    description: 'نوتيلا سايحة مع قطع بندق.',
    basePrice: 12000, isAvailable: true, variants: sizes(12000, 15000), addOns: [],
    imageUrl: img('fatira-sweet-nutella'),
  },
  {
    id: 'fatira-sweet-basbousa', categoryId: 'fatayer-sweet', name: 'فطيرة بسبوسة وكنافة',
    description: 'بسبوسة وكنافة بالقطر في فطيرة واحدة.',
    basePrice: 11000, isAvailable: true, variants: sizes(11000, 14000), addOns: [],
    imageUrl: img('fatira-sweet-basbousa'),
  },
  {
    id: 'fatira-sweet-baghasha', categoryId: 'fatayer-sweet', name: 'فطيرة بغاشة',
    description: 'فطيرة هشة بسكر بودرة، على الطريقة القديمة.',
    basePrice: 7000, isAvailable: true, variants: sizes(7000, 10000), addOns: [],
    imageUrl: img('fatira-sweet-baghasha'),
  },
  {
    id: 'fatira-sweet-lotus', categoryId: 'fatayer-sweet', name: 'فطيرة لوتس',
    description: 'كريمة لوتس وفتات بسكويت مقرمش.',
    basePrice: 12000, isAvailable: true, variants: sizes(12000, 15000), addOns: [],
    imageUrl: img('fatira-sweet-lotus'),
  },

  // ---------- وجبات ----------
  {
    id: 'meal-arabi-single', categoryId: 'meals', name: 'وجبة عربي سنجل',
    description: 'شاورما على عيش عربي مع بطاطس وتومية وطحينة.',
    basePrice: 12000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('meal-arabi-single'),
  },
  {
    id: 'meal-arabi-double', categoryId: 'meals', name: 'وجبة عربي دوبل',
    description: 'حجم دوبل من وجبة العربي مع بطاطس وتومية وطحينة.',
    basePrice: 17000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('meal-arabi-double'),
  },
  {
    id: 'meal-strips', categoryId: 'meals', name: 'وجبة ستربس - 3 قطع',
    description: 'ثلاث قطع ستربس فراخ مقرمشة مع بطاطس وصوص.',
    basePrice: 13000, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('meal-strips'),
  },
  {
    id: 'meal-liver-eighth', categoryId: 'meals', name: 'وجبة ثمن كبدة جريل',
    description: 'كبدة جريل مع بصل وفلفل وعيش.',
    basePrice: 7500, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('meal-liver-eighth'),
  },
  {
    id: 'meal-liver-quarter', categoryId: 'meals', name: 'وجبة ربع كبدة جريل',
    description: 'ربع كبدة جريل مع خضار وعيش وطحينة.',
    basePrice: 14500, isAvailable: true, variants: [], addOns: [],
    imageUrl: img('meal-liver-quarter'),
  },
]

export const products = baseProducts.map(withExtras)

export const placeholderSettings = {
  deliveryFee: 3000,
  freeDeliveryOver: null,
  currency: 'EGP',
}
