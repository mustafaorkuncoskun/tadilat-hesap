import type { CatalogItem, CrewRole, Unit } from './types'

export interface ItemSuggestion {
  catalogId: string
  name: string
  unit: Unit
  quantity: number
  missingQuantity: boolean
  sources: string[]
}

export interface CrewSuggestion {
  roleId: string
  name: string
  people: number
  days: number
  source: string
}

export interface NoteAnalysis {
  items: ItemSuggestion[]
  crew: CrewSuggestion[]
  important: string[]
  other: string[]
}

const ONES: Record<string, number> = { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9 }
const TENS: Record<string, number> = { on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50, altmış: 60, yetmiş: 70, seksen: 80, doksan: 90 }
const IMPORTANT = /(^|\s)(acil|dikkat|önemli|unutma|mutlaka|istiyor|istemiyor|şikayet)/

const UNIT_PATTERNS: { unit: Unit; pattern: string }[] = [
  { unit: 'm²', pattern: 'metre ?kare|m2|m²' },
  { unit: 'mt', pattern: 'metre|mt|m' },
  { unit: 'adet', pattern: 'adet|tane' },
]
const NUMBER = '(\\d+(?:[.,]\\d+)?)'
const QUANTITY_WITH_UNIT = new RegExp(`${NUMBER}\\s*(${UNIT_PATTERNS.map((u) => u.pattern).join('|')})(?![a-zçğıöşü])`, 'g')

export function analyzeNotes(texts: string[], catalog: CatalogItem[], roles: CrewRole[]): NoteAnalysis {
  const result: NoteAnalysis = { items: [], crew: [], important: [], other: [] }

  for (const segment of texts.flatMap(splitSegments)) {
    const text = wordsToDigits(normalize(segment))
    if (IMPORTANT.test(text)) result.important.push(segment)

    const crew = matchCrew(text, roles)
    if (crew.length > 0) {
      result.crew.push(...crew.map((c) => ({ ...c, source: segment })))
      continue
    }

    const item = bestCatalogMatch(text, catalog)
    if (!item) {
      if (!IMPORTANT.test(text)) result.other.push(segment)
      continue
    }

    const quantity = findQuantity(text, item.unit)
    const existing = result.items.find((s) => s.catalogId === item.id)
    if (existing) {
      existing.quantity += quantity ?? 0
      existing.missingQuantity &&= quantity === null
      existing.sources.push(segment)
    } else {
      result.items.push({
        catalogId: item.id,
        name: item.name,
        unit: item.unit,
        quantity: quantity ?? 0,
        missingQuantity: quantity === null,
        sources: [segment],
      })
    }
  }

  for (const item of result.items) item.quantity = Math.round(item.quantity * 100) / 100
  return result
}

export function splitSegments(text: string): string[] {
  return text
    .split(/[.\n;!?]+|,(?=\s|$)|\s+ve\s+|\s+sonra\s+|\s+ayrıca\s+/i)
    .map((s) => s.trim())
    .filter((s) => s.length > 1)
}

function normalize(text: string): string {
  return text.toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ').trim()
}

// "yirmi beş" → "25", "üç buçuk" → "3.5"; tek başına "bir" çoğu zaman sayı değil, dokunulmaz.
export function wordsToDigits(text: string): string {
  const tokens = text.split(' ')
  const out: string[] = []
  let value = 0
  let words = 0

  const flush = () => {
    if (words === 0) return
    out.push(String(value))
    value = 0
    words = 0
  }

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    const next = tokens[i + 1]
    if (token in TENS) {
      value += TENS[token]
      words++
    } else if (token in ONES && (token !== 'bir' || words > 0 || next === 'buçuk')) {
      value += ONES[token]
      words++
    } else if (token === 'yüz') {
      value = (value || 1) * 100
      words++
    } else if (token === 'buçuk' && words > 0) {
      value += 0.5
      words++
    } else {
      flush()
      out.push(token)
    }
  }
  flush()
  return out.join(' ')
}

function stem(word: string): string {
  if (word.length >= 6) return word.slice(0, -2)
  if (word.length === 5) return word.slice(0, -1)
  return word
}

function keywordMatches(text: string, keyword: string): boolean {
  const tokens = text.split(' ')
  let from = 0
  for (const part of normalize(keyword).split(' ')) {
    const s = stem(part)
    const index = tokens.findIndex((t, i) => i >= from && t.startsWith(s))
    if (index === -1) return false
    from = index + 1
  }
  return true
}

function bestCatalogMatch(text: string, catalog: CatalogItem[]): CatalogItem | null {
  let best: CatalogItem | null = null
  let bestScore = 0
  for (const item of catalog) {
    for (const keyword of [item.name, ...item.keywords]) {
      if (keyword.length > bestScore && keywordMatches(text, keyword)) {
        best = item
        bestScore = keyword.length
      }
    }
  }
  return best
}

function matchCrew(text: string, roles: CrewRole[]): Omit<CrewSuggestion, 'source'>[] {
  const days = text.match(/(\d+)\s*gün/)
  const found: Omit<CrewSuggestion, 'source'>[] = []
  for (const role of roles) {
    for (const keyword of [role.name, ...role.keywords]) {
      const k = normalize(keyword)
      const people = text.match(new RegExp(`(\\d+)\\s*${stem(k)}`))
      if (!people && !(days && keywordMatches(text, k))) continue
      found.push({
        roleId: role.id,
        name: role.name,
        people: people ? Number(people[1]) : 1,
        days: days ? Number(days[1]) : 1,
      })
      break
    }
  }
  return found
}

function unitOf(token: string): Unit {
  return UNIT_PATTERNS.find((u) => new RegExp(`^(${u.pattern})$`).test(token))!.unit
}

function toNumber(value: string): number {
  return Number(value.replace(',', '.'))
}

export function findQuantity(text: string, unit: Unit): number | null {
  const withUnit = [...text.matchAll(QUANTITY_WITH_UNIT)].map((m) => ({ value: toNumber(m[1]), unit: unitOf(m[2]) }))
  const sameUnit = withUnit.find((q) => q.unit === unit)
  if (sameUnit) return sameUnit.value
  if (withUnit.length > 0) return withUnit[0].value

  const bare = text.match(/\d+(?:[.,]\d+)?/)
  return bare ? toNumber(bare[0]) : null
}
