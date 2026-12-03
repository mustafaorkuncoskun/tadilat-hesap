import { useEffect, useState } from 'react'
import { defaultSettings } from './defaults'
import type { AppData, CatalogItem, CrewRole, Job, JobLine } from './types'

const STORAGE_KEY = 'tadilat-hesap:v1'

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

export function emptyData(): AppData {
  return { settings: defaultSettings(), jobs: [], nextOfferNo: 1 }
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return parseData(raw)
  } catch {
    // bozuk ya da erişilemeyen kayıt: örnek verilerle aç
  }
  return emptyData()
}

export function parseData(raw: string): AppData {
  const data = JSON.parse(raw) as AppData
  if (!data.settings?.catalog || !Array.isArray(data.jobs)) throw new Error('Geçersiz yedek dosyası')
  return data
}

export function useAppData() {
  const [data, setData] = useState<AppData>(loadData)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // depolama kapalıysa uygulama yine çalışır, yalnız kaydetmez
    }
  }, [data])
  return [data, setData] as const
}

export function createJob(data: AppData, name: string): Job {
  const { settings } = data
  return {
    id: newId(),
    offerNo: data.nextOfferNo,
    name,
    customer: '',
    address: '',
    area: 0,
    createdAt: new Date().toISOString(),
    lines: [],
    crew: [],
    extraCosts: structuredClone(settings.extraCosts),
    rates: { ...settings.rates },
    notes: [],
  }
}

export function lineFromCatalog(item: CatalogItem, quantity: number): JobLine {
  return {
    id: newId(),
    catalogId: item.id,
    name: item.name,
    unit: item.unit,
    quantity,
    material: item.material,
    labor: item.labor,
    vatIncluded: item.vatIncluded,
    laborSource: 'unit',
  }
}

export function crewFromRole(role: CrewRole, people: number, days: number) {
  return {
    id: newId(),
    roleId: role.id,
    name: role.name,
    dailyWage: role.dailyWage,
    dailyExpense: role.dailyExpense,
    people,
    days,
  }
}
