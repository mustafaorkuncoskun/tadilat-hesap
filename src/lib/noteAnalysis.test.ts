import { describe, expect, it } from 'vitest'
import { analyzeNotes, findQuantity, wordsToDigits } from './noteAnalysis'
import { defaultSettings } from './defaults'

const { catalog, crewRoles } = defaultSettings()
const analyze = (...texts: string[]) => analyzeNotes(texts, catalog, crewRoles)

describe('wordsToDigits', () => {
  it('yazıyla söylenen sayıları rakama çevirir', () => {
    expect(wordsToDigits('yirmi beş metrekare')).toBe('25 metrekare')
    expect(wordsToDigits('üç buçuk metre')).toBe('3.5 metre')
    expect(wordsToDigits('iki yüz elli')).toBe('250')
  })

  it('tek başına "bir" kelimesine dokunmaz', () => {
    expect(wordsToDigits('bir de banyo')).toBe('bir de banyo')
    expect(wordsToDigits('yirmi bir kapı')).toBe('21 kapı')
  })
})

describe('findQuantity', () => {
  it('kalemin birimiyle eşleşen sayıyı tercih eder', () => {
    expect(findQuantity('3 oda 45 m2 boya', 'm²')).toBe(45)
    expect(findQuantity('mutfak dolabı 4 metre', 'mt')).toBe(4)
    expect(findQuantity('12,5 metrekare fayans', 'm²')).toBe(12.5)
  })

  it('sayı yoksa null döner', () => {
    expect(findQuantity('salon boyanacak', 'm²')).toBeNull()
  })
})

describe('analyzeNotes', () => {
  it('dikteden kalem ve miktar çıkarır', () => {
    const a = analyze('Salon 25 metrekare boya, banyo fayans 12 m2. 3 iç kapı değişecek')
    expect(a.items.map((i) => [i.catalogId, i.quantity])).toEqual([
      ['ic-boya', 25],
      ['seramik', 12],
      ['ic-kapi', 3],
    ])
  })

  it('aynı kalemi farklı odalardan toplar', () => {
    const a = analyze('salon 25 m2 boya', 'yatak odası 15 metrekare boyanacak')
    expect(a.items).toHaveLength(1)
    expect(a.items[0].quantity).toBe(40)
    expect(a.items[0].sources).toHaveLength(2)
  })

  it('daha özel anahtar kelimeyi seçer', () => {
    const a = analyze('banyoda seramikler sökülecek 8 m2', 'çelik kapı 1 adet')
    expect(a.items.map((i) => i.catalogId)).toEqual(['seramik-sokum', 'celik-kapi'])
  })

  it('ekip ve gün sayısını yakalar', () => {
    const a = analyze('1 usta 2 işçi 5 gün çalışacak')
    expect(a.crew.map((c) => [c.roleId, c.people, c.days])).toEqual([
      ['usta', 1, 5],
      ['isci', 2, 5],
    ])
    expect(a.items).toHaveLength(0)
  })

  it('miktarı söylenmeyen kalemi işaretler', () => {
    const a = analyze('elektrik tesisatı yenilenecek')
    expect(a.items[0]).toMatchObject({ catalogId: 'elektrik', quantity: 0, missingQuantity: true })
  })

  it('önemli notları ve eşleşmeyenleri ayırır', () => {
    const a = analyze('Müşteri beyaz renk istiyor. Anahtar komşuda. Pencere 6 m2')
    expect(a.important).toEqual(['Müşteri beyaz renk istiyor'])
    expect(a.other).toEqual(['Anahtar komşuda'])
    expect(a.items[0]).toMatchObject({ catalogId: 'pvc', quantity: 6 })
  })
})
