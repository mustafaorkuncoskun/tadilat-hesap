import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { summarize } from '../lib/calc'
import { date, tl } from '../lib/format'
import type { Job } from '../lib/types'

export function JobsScreen({ jobs, onOpen, onCreate }: {
  jobs: Job[]
  onOpen: (id: string) => void
  onCreate: (name: string) => void
}) {
  const [name, setName] = useState('')
  const sorted = [...jobs].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <div className="screen">
      <header className="top plain">
        <div className="top-row"><h1>İşler</h1></div>
      </header>

      <form
        className="new-job"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          onCreate(name.trim())
          setName('')
        }}
      >
        <input
          value={name}
          data-testid="new-job-name"
          aria-label="İşin adı"
          placeholder="İşin adı, ör. Yılmaz banyo"
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={!name.trim()}>Yeni İş</button>
      </form>

      {sorted.length === 0 ? (
        <p className="empty">Henüz iş yok. İşin adını yazıp başla; keşif notlarını sesle söyleyebilirsin.</p>
      ) : (
        <ul className="ledger">
          {sorted.map((job) => (
            <li key={job.id}>
              <button type="button" className="ledger-row" onClick={() => onOpen(job.id)}>
                <span>
                  <span className="title">{job.name}</span>
                  <span className="sub">{job.customer ? `${job.customer}, ${date(job.createdAt)}` : date(job.createdAt)}</span>
                </span>
                <span className="amount">{tl(summarize(job).offerIncVat)}</span>
                <ChevronRight size={20} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
