import { describe, expect, it } from 'vitest'
import { applyAll, moveLaborToCrew } from './applySuggestions'
import { doubleLaborLines } from './calc'
import { defaultSettings } from './defaults'
import { analyzeNotes } from './noteAnalysis'
import { createJob, emptyData } from './store'

const settings = defaultSettings()

describe('applyAll', () => {
  it('notlardaki kalemleri ve ekibi işe ekler, fiyatı listeden alır', () => {
    const analysis = analyzeNotes(['salon 25 m2 boya, 1 usta 3 gün'], settings.catalog, settings.crewRoles)
    const job = applyAll(createJob(emptyData(), 'Test'), analysis, settings)
    expect(job.lines).toHaveLength(1)
    expect(job.lines[0]).toMatchObject({ catalogId: 'ic-boya', quantity: 25, material: 90, labor: 130 })
    expect(job.crew[0]).toMatchObject({ roleId: 'usta', people: 1, days: 3, dailyWage: 4000 })
  })

  it('tekrar analizde miktarı ikiye katlamaz, günceller', () => {
    const job = createJob(emptyData(), 'Test')
    const first = applyAll(job, analyzeNotes(['boya 25 m2'], settings.catalog, settings.crewRoles), settings)
    const second = applyAll(first, analyzeNotes(['boya 30 m2'], settings.catalog, settings.crewRoles), settings)
    expect(second.lines).toHaveLength(1)
    expect(second.lines[0].quantity).toBe(30)
  })

  it('miktarı belli olmayan kalemi eklemez', () => {
    const analysis = analyzeNotes(['elektrik yenilenecek'], settings.catalog, settings.crewRoles)
    expect(applyAll(createJob(emptyData(), 'Test'), analysis, settings).lines).toHaveLength(0)
  })
})

describe('çift işçilik', () => {
  const analysis = analyzeNotes(['boya 20 m2, 1 usta 2 gün'], settings.catalog, settings.crewRoles)

  it('kendi ekibim seçilince kalem işçiliği sayılmaz, uyarı yok', () => {
    const job = applyAll(createJob(emptyData(), 'Test'), analysis, settings, 'crew')
    expect(job.lines[0].laborSource).toBe('crew')
    expect(doubleLaborLines(job)).toHaveLength(0)
  })

  it('taşeron seçilip ekip de varsa uyarı verir, çevirince kalkar', () => {
    const job = applyAll(createJob(emptyData(), 'Test'), analysis, settings, 'unit')
    const lines = doubleLaborLines(job)
    expect(lines.map((l) => l.catalogId)).toEqual(['ic-boya'])
    expect(doubleLaborLines(moveLaborToCrew(job, lines.map((l) => l.id)))).toHaveLength(0)
  })

  it('ekip yoksa birim işçilik uyarı sayılmaz', () => {
    const noCrew = analyzeNotes(['boya 20 m2'], settings.catalog, settings.crewRoles)
    expect(doubleLaborLines(applyAll(createJob(emptyData(), 'Test'), noCrew, settings))).toHaveLength(0)
  })
})
