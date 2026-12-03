import { TriangleAlert } from 'lucide-react'
import { moveLaborToCrew } from '../lib/applySuggestions'
import { doubleLaborLines } from '../lib/calc'
import type { Job } from '../lib/types'

export function DoubleLaborWarning({ job, onChange }: { job: Job; onChange: (job: Job) => void }) {
  const lines = doubleLaborLines(job)
  if (lines.length === 0) return null

  return (
    <div className="alert no-print" data-testid="double-labor">
      <span className="alert-title"><TriangleAlert size={20} /> İşçilik iki kez sayılıyor olabilir</span>
      <p>
        Ekip yevmiyesi girili, ama şu kalemlerde m² işçiliği de hesaba ekleniyor: {lines.map((l) => l.name).join(', ')}.
        Bu işleri kendi ekibin yapıyorsa aşağıdan çevir. Taşerona m² ile veriyorsan böyle kalabilir.
      </p>
      <button type="button" className="btn btn-primary" onClick={() => onChange(moveLaborToCrew(job, lines.map((l) => l.id)))}>
        Hepsini kendi ekibime çevir
      </button>
    </div>
  )
}
