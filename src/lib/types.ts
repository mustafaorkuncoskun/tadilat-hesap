export type Unit = 'm²' | 'mt' | 'adet' | 'götürü'

export type LaborSource = 'unit' | 'crew'

export interface CatalogItem {
  id: string
  name: string
  unit: Unit
  material: number
  labor: number
  vatIncluded: boolean
  keywords: string[]
}

export interface CrewRole {
  id: string
  name: string
  dailyWage: number
  dailyExpense: number
  keywords: string[]
}

export interface ExtraCost {
  id: string
  name: string
  amount: number
}

export interface Rates {
  vat: number
  waste: number
  insurance: number
  contingency: number
  profit: number
}

export interface Settings {
  catalog: CatalogItem[]
  crewRoles: CrewRole[]
  extraCosts: ExtraCost[]
  rates: Rates
}

export interface JobLine {
  id: string
  catalogId: string
  name: string
  unit: Unit
  quantity: number
  material: number
  labor: number
  vatIncluded: boolean
  laborSource: LaborSource
}

export interface JobCrew {
  id: string
  roleId: string
  name: string
  dailyWage: number
  dailyExpense: number
  people: number
  days: number
}

export interface Note {
  id: string
  createdAt: string
  text: string
}

export interface Job {
  id: string
  offerNo: number
  name: string
  customer: string
  address: string
  area: number
  createdAt: string
  lines: JobLine[]
  crew: JobCrew[]
  extraCosts: ExtraCost[]
  rates: Rates
  notes: Note[]
}

export interface AppData {
  settings: Settings
  jobs: Job[]
  nextOfferNo: number
}
