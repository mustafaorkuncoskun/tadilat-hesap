import type { Job, JobLine, Rates } from './types'

export interface OfferLine {
  name: string
  unit: string
  quantity: number
  total: number
}

export interface JobSummary {
  material: number
  waste: number
  unitLabor: number
  crewWages: number
  crewExpenses: number
  insurance: number
  extraCosts: number
  subtotal: number
  contingency: number
  cost: number
  profit: number
  offerExVat: number
  vat: number
  offerIncVat: number
  offerLines: OfferLine[]
}

export function exVat(price: number, vatIncluded: boolean, rates: Rates): number {
  return vatIncluded ? price / (1 + rates.vat / 100) : price
}

export function lineDirectCost(line: JobLine, rates: Rates): number {
  const material = exVat(line.material, line.vatIncluded, rates) * (1 + rates.waste / 100)
  const labor = line.laborSource === 'unit' ? exVat(line.labor, line.vatIncluded, rates) : 0
  return line.quantity * (material + labor)
}

// Ekip varken birim işçiliği de sayılan kalemler: işçilik büyük ihtimalle iki kez sayılıyor.
export function doubleLaborLines(job: Job): JobLine[] {
  if (job.crew.length === 0) return []
  return job.lines.filter((l) => l.laborSource === 'unit' && l.labor > 0)
}

export function summarize(job: Job): JobSummary {
  const { rates } = job
  const pct = (value: number, rate: number) => (value * rate) / 100

  const material = sum(job.lines.map((l) => l.quantity * exVat(l.material, l.vatIncluded, rates)))
  const waste = pct(material, rates.waste)
  const unitLabor = sum(
    job.lines.filter((l) => l.laborSource === 'unit').map((l) => l.quantity * exVat(l.labor, l.vatIncluded, rates)),
  )
  const crewWages = sum(job.crew.map((c) => c.people * c.days * c.dailyWage))
  const crewExpenses = sum(job.crew.map((c) => c.people * c.days * c.dailyExpense))
  const insurance = pct(crewWages, rates.insurance)
  const extraCosts = sum(job.extraCosts.map((e) => e.amount))

  const subtotal = material + waste + unitLabor + crewWages + crewExpenses + insurance + extraCosts
  const contingency = pct(subtotal, rates.contingency)
  const cost = subtotal + contingency
  const profit = pct(cost, rates.profit)
  const offerExVat = round(cost + profit)
  const vat = round(pct(offerExVat, rates.vat))

  return {
    material, waste, unitLabor, crewWages, crewExpenses, insurance, extraCosts,
    subtotal, contingency, cost, profit, offerExVat, vat,
    offerIncVat: offerExVat + vat,
    offerLines: buildOfferLines(job, offerExVat),
  }
}

// Ekip, ek gider ve kâr gibi kalem dışı tutarlar teklif satırlarına doğrudan maliyet oranında dağıtılır.
function buildOfferLines(job: Job, offerExVat: number): OfferLine[] {
  const direct = job.lines.map((l) => lineDirectCost(l, job.rates))
  const directTotal = sum(direct)
  if (offerExVat === 0) return []
  if (directTotal === 0) {
    return [{ name: 'İşçilik ve genel giderler', unit: 'götürü', quantity: 1, total: offerExVat }]
  }

  const lines = job.lines.map((l, i) => ({
    name: l.name,
    unit: l.unit,
    quantity: l.quantity,
    total: round((direct[i] / directTotal) * offerExVat),
  }))
  const drift = offerExVat - sum(lines.map((l) => l.total))
  const largest = lines.reduce((a, b) => (b.total > a.total ? b : a))
  largest.total += drift
  return lines
}

function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0)
}

function round(value: number): number {
  return Math.round(value)
}
