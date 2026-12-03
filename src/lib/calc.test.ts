import { describe, expect, it } from 'vitest'
import { summarize } from './calc'
import type { Job } from './types'

function job(overrides: Partial<Job> = {}): Job {
  return {
    id: 'j1', offerNo: 1, name: 'Test', customer: '', address: '', area: 0, createdAt: '2026-12-03',
    lines: [], crew: [], extraCosts: [], notes: [],
    rates: { vat: 20, waste: 10, insurance: 15, contingency: 0, profit: 0 },
    ...overrides,
  }
}

describe('summarize', () => {
  it('malzemeye fire ekler, birim işçiliği sayar', () => {
    const s = summarize(job({
      lines: [{ id: 'l', catalogId: 'boya', name: 'Boya', unit: 'm²', quantity: 10, material: 100, labor: 50, vatIncluded: false, laborSource: 'unit' }],
    }))
    expect(s.material).toBe(1000)
    expect(s.waste).toBe(100)
    expect(s.unitLabor).toBe(500)
    expect(s.cost).toBe(1600)
  })

  it('ekip işçiliği seçilen kalemin birim işçiliğini saymaz', () => {
    const s = summarize(job({
      lines: [{ id: 'l', catalogId: 'boya', name: 'Boya', unit: 'm²', quantity: 10, material: 100, labor: 50, vatIncluded: false, laborSource: 'crew' }],
      crew: [{ id: 'c', roleId: 'usta', name: 'Usta', dailyWage: 4000, dailyExpense: 400, people: 2, days: 3 }],
    }))
    expect(s.unitLabor).toBe(0)
    expect(s.crewWages).toBe(24000)
    expect(s.crewExpenses).toBe(2400)
    expect(s.insurance).toBe(3600)
  })

  it('KDV dahil girilen fiyatı KDV hariçe çevirir', () => {
    const s = summarize(job({
      rates: { vat: 20, waste: 0, insurance: 0, contingency: 0, profit: 0 },
      lines: [{ id: 'l', catalogId: 'k', name: 'Kapı', unit: 'adet', quantity: 1, material: 1200, labor: 0, vatIncluded: true, laborSource: 'unit' }],
    }))
    expect(s.material).toBeCloseTo(1000)
  })

  it('öngörülmeyen, kâr ve KDV sırayla uygulanır', () => {
    const s = summarize(job({
      rates: { vat: 20, waste: 0, insurance: 0, contingency: 10, profit: 20 },
      extraCosts: [{ id: 'e', name: 'Moloz', amount: 1000 }],
    }))
    expect(s.cost).toBe(1100)
    expect(s.offerExVat).toBe(1320)
    expect(s.vat).toBe(264)
    expect(s.offerIncVat).toBe(1584)
  })

  it('teklif satırlarının toplamı KDV hariç teklife kuruşsuz eşittir', () => {
    const s = summarize(job({
      rates: { vat: 20, waste: 8, insurance: 15, contingency: 3, profit: 20 },
      lines: [
        { id: 'a', catalogId: 'a', name: 'Sıva', unit: 'm²', quantity: 33.3, material: 180, labor: 270, vatIncluded: false, laborSource: 'unit' },
        { id: 'b', catalogId: 'b', name: 'Boya', unit: 'm²', quantity: 77.7, material: 90, labor: 130, vatIncluded: false, laborSource: 'crew' },
        { id: 'c', catalogId: 'c', name: 'Kapı', unit: 'adet', quantity: 3, material: 6500, labor: 1500, vatIncluded: false, laborSource: 'unit' },
      ],
      crew: [{ id: 'c', roleId: 'usta', name: 'Usta', dailyWage: 4000, dailyExpense: 400, people: 1, days: 4 }],
      extraCosts: [{ id: 'e', name: 'Moloz', amount: 8000 }],
    }))
    expect(s.offerLines).toHaveLength(3)
    expect(s.offerLines.reduce((a, l) => a + l.total, 0)).toBe(s.offerExVat)
  })

  it('kalem yoksa ekip maliyeti tek satır teklif olur', () => {
    const s = summarize(job({ crew: [{ id: 'c', roleId: 'usta', name: 'Usta', dailyWage: 1000, dailyExpense: 0, people: 1, days: 1 }] }))
    expect(s.offerLines).toEqual([{ name: 'İşçilik ve genel giderler', unit: 'götürü', quantity: 1, total: s.offerExVat }])
  })

  it('boş iş sıfır döner', () => {
    const s = summarize(job())
    expect(s.offerIncVat).toBe(0)
    expect(s.offerLines).toEqual([])
  })
})
