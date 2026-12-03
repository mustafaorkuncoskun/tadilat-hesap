import { ClipboardList, Ruler } from 'lucide-react'
import { useState } from 'react'
import { createJob, useAppData } from './lib/store'
import type { Job } from './lib/types'
import { JobScreen } from './screens/JobScreen'
import { JobsScreen } from './screens/JobsScreen'
import { SettingsScreen } from './screens/SettingsScreen'

type View = { name: 'jobs' } | { name: 'job'; id: string } | { name: 'settings' }

export default function App() {
  const [data, setData] = useAppData()
  const [view, setView] = useState<View>({ name: 'jobs' })

  const updateJob = (job: Job) => setData((d) => ({ ...d, jobs: d.jobs.map((j) => (j.id === job.id ? job : j)) }))
  const openJob = view.name === 'job' ? data.jobs.find((j) => j.id === view.id) : undefined

  return (
    <div className="app">
      <main>
        {view.name === 'jobs' && (
          <JobsScreen
            jobs={data.jobs}
            onOpen={(id) => setView({ name: 'job', id })}
            onCreate={(name) => {
              const job = createJob(data, name)
              setData((d) => ({ ...d, jobs: [...d.jobs, job], nextOfferNo: d.nextOfferNo + 1 }))
              setView({ name: 'job', id: job.id })
            }}
          />
        )}
        {openJob && (
          <JobScreen
            key={openJob.id}
            job={openJob}
            settings={data.settings}
            onChange={updateJob}
            onBack={() => setView({ name: 'jobs' })}
            onDelete={() => {
              setData((d) => ({ ...d, jobs: d.jobs.filter((j) => j.id !== openJob.id) }))
              setView({ name: 'jobs' })
            }}
          />
        )}
        {view.name === 'settings' && <SettingsScreen data={data} onChange={setData} />}
      </main>

      <nav className="bottom-nav no-print">
        <button type="button" className={view.name !== 'settings' ? 'active' : ''} onClick={() => setView({ name: 'jobs' })}>
          <ClipboardList size={24} aria-hidden />İşler
        </button>
        <button type="button" className={view.name === 'settings' ? 'active' : ''} onClick={() => setView({ name: 'settings' })}>
          <Ruler size={24} aria-hidden />Fiyat Listesi
        </button>
      </nav>
    </div>
  )
}
