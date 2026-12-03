import { ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { Tabs } from '../components/ui'
import { summarize } from '../lib/calc'
import { tl } from '../lib/format'
import type { Job, Settings } from '../lib/types'
import { CrewTab } from './CrewTab'
import { LinesTab } from './LinesTab'
import { NotesTab } from './NotesTab'
import { SummaryTab } from './SummaryTab'

type Tab = 'notes' | 'lines' | 'crew' | 'summary'

export function JobScreen({ job, settings, onChange, onBack, onDelete }: {
  job: Job
  settings: Settings
  onChange: (job: Job) => void
  onBack: () => void
  onDelete: () => void
}) {
  const [tab, setTab] = useState<Tab>('notes')
  const total = summarize(job).offerIncVat

  return (
    <div className="screen">
      <header className="top no-print">
        <div className="top-row">
          <button type="button" className="icon-btn" onClick={onBack} aria-label="Geri">
            <ChevronLeft size={28} />
          </button>
          <h1>{job.name}</h1>
        </div>
        <div className="tape">
          <span>Teklif, KDV dahil</span>
          <strong data-testid="header-total">{tl(total)}</strong>
        </div>
      </header>
      <div className="no-print">
        <Tabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: 'notes', label: `Notlar${job.notes.length ? ` (${job.notes.length})` : ''}` },
            { id: 'lines', label: `Kalemler${job.lines.length ? ` (${job.lines.length})` : ''}` },
            { id: 'crew', label: 'Ekip' },
            { id: 'summary', label: 'Hesap' },
          ]}
        />
      </div>
      {tab === 'notes' && <NotesTab job={job} settings={settings} onChange={onChange} />}
      {tab === 'lines' && <LinesTab job={job} settings={settings} onChange={onChange} />}
      {tab === 'crew' && <CrewTab job={job} settings={settings} onChange={onChange} />}
      {tab === 'summary' && <SummaryTab job={job} onChange={onChange} onDelete={onDelete} />}
    </div>
  )
}
