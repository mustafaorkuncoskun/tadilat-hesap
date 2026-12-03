import type { CrewSuggestion, ItemSuggestion, NoteAnalysis } from './noteAnalysis'
import { crewFromRole, lineFromCatalog } from './store'
import type { Job, LaborSource, Settings } from './types'

export function applyItem(job: Job, suggestion: ItemSuggestion, settings: Settings, laborSource: LaborSource = 'unit'): Job {
  const existing = job.lines.find((l) => l.catalogId === suggestion.catalogId)
  if (existing) {
    return {
      ...job,
      lines: job.lines.map((l) => (l === existing ? { ...l, quantity: suggestion.quantity, laborSource } : l)),
    }
  }
  const item = settings.catalog.find((c) => c.id === suggestion.catalogId)
  return item ? { ...job, lines: [...job.lines, { ...lineFromCatalog(item, suggestion.quantity), laborSource }] } : job
}

export function applyCrew(job: Job, suggestion: CrewSuggestion, settings: Settings): Job {
  const existing = job.crew.find((c) => c.roleId === suggestion.roleId)
  if (existing) {
    return {
      ...job,
      crew: job.crew.map((c) => (c === existing ? { ...c, people: suggestion.people, days: suggestion.days } : c)),
    }
  }
  const role = settings.crewRoles.find((r) => r.id === suggestion.roleId)
  return role ? { ...job, crew: [...job.crew, crewFromRole(role, suggestion.people, suggestion.days)] } : job
}

export function applyAll(job: Job, analysis: NoteAnalysis, settings: Settings, laborSource: LaborSource = 'unit'): Job {
  let result = job
  for (const item of analysis.items) if (item.quantity > 0) result = applyItem(result, item, settings, laborSource)
  for (const crew of analysis.crew) result = applyCrew(result, crew, settings)
  return result
}

export function moveLaborToCrew(job: Job, lineIds: string[]): Job {
  return { ...job, lines: job.lines.map((l) => (lineIds.includes(l.id) ? { ...l, laborSource: 'crew' } : l)) }
}
