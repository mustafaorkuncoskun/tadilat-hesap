import type { CatalogItem, CrewRole, ExtraCost, Rates, Settings } from './types'

// Örnek değerler: 2026 piyasa rehberlerinin orta bandı, KDV hariç.
const catalog: CatalogItem[] = [
  { id: 'seramik-sokum', name: 'Seramik söküm', unit: 'm²', material: 0, labor: 180, vatIncluded: false, keywords: ['seramik söküm', 'fayans söküm', 'seramik kırım', 'fayans kırım'] },
  { id: 'parke-sokum', name: 'Parke söküm', unit: 'm²', material: 0, labor: 120, vatIncluded: false, keywords: ['parke söküm', 'parke sökülecek'] },
  { id: 'alci-siva', name: 'Alçı sıva', unit: 'm²', material: 180, labor: 270, vatIncluded: false, keywords: ['alçı sıva', 'sıva'] },
  { id: 'saten-alci', name: 'Saten alçı', unit: 'm²', material: 60, labor: 120, vatIncluded: false, keywords: ['saten alçı', 'saten'] },
  { id: 'ic-boya', name: 'İç cephe boya', unit: 'm²', material: 90, labor: 130, vatIncluded: false, keywords: ['boya'] },
  { id: 'alcipan-tavan', name: 'Alçıpan asma tavan', unit: 'm²', material: 400, labor: 350, vatIncluded: false, keywords: ['asma tavan', 'alçıpan tavan', 'tavan'] },
  { id: 'alcipan-duvar', name: 'Alçıpan bölme duvar', unit: 'm²', material: 700, labor: 550, vatIncluded: false, keywords: ['bölme duvar', 'alçıpan duvar', 'alçıpan'] },
  { id: 'seramik', name: 'Seramik / fayans', unit: 'm²', material: 525, labor: 350, vatIncluded: false, keywords: ['seramik', 'fayans'] },
  { id: 'laminat', name: 'Laminat parke', unit: 'm²', material: 550, labor: 200, vatIncluded: false, keywords: ['laminat', 'parke'] },
  { id: 'elektrik', name: 'Elektrik tesisatı yenileme', unit: 'm²', material: 300, labor: 300, vatIncluded: false, keywords: ['elektrik'] },
  { id: 'sihhi', name: 'Sıhhi tesisat yenileme', unit: 'm²', material: 350, labor: 320, vatIncluded: false, keywords: ['sıhhi tesisat', 'su tesisatı', 'tesisat'] },
  { id: 'pvc', name: 'PVC pencere', unit: 'm²', material: 3200, labor: 800, vatIncluded: false, keywords: ['pvc', 'pencere', 'doğrama'] },
  { id: 'ic-kapi', name: 'İç oda kapısı', unit: 'adet', material: 6500, labor: 1500, vatIncluded: false, keywords: ['iç kapı', 'oda kapısı', 'kapı'] },
  { id: 'celik-kapi', name: 'Çelik kapı', unit: 'adet', material: 14000, labor: 2000, vatIncluded: false, keywords: ['çelik kapı', 'dış kapı'] },
  { id: 'mutfak-dolabi', name: 'Mutfak dolabı', unit: 'mt', material: 10500, labor: 2500, vatIncluded: false, keywords: ['mutfak dolabı', 'dolap'] },
]

const crewRoles: CrewRole[] = [
  { id: 'usta', name: 'Usta', dailyWage: 4000, dailyExpense: 400, keywords: ['usta'] },
  { id: 'kalfa', name: 'Kalfa', dailyWage: 3300, dailyExpense: 400, keywords: ['kalfa'] },
  { id: 'isci', name: 'Düz işçi', dailyWage: 2800, dailyExpense: 400, keywords: ['işçi', 'amele', 'yardımcı'] },
]

const extraCosts: ExtraCost[] = [
  { id: 'moloz', name: 'Moloz konteyneri', amount: 8000 },
  { id: 'nakliye', name: 'Nakliye ve teslimat', amount: 10000 },
]

const rates: Rates = { vat: 20, waste: 8, insurance: 15, contingency: 3, profit: 20 }

export function defaultSettings(): Settings {
  return structuredClone({ catalog, crewRoles, extraCosts, rates })
}
