import { Plus } from 'lucide-react'
import { ConfirmButton, NumberField, TextField } from '../components/ui'
import { tl } from '../lib/format'
import { crewFromRole, newId } from '../lib/store'
import type { ExtraCost, Job, JobCrew, Settings } from '../lib/types'

export function CrewTab({ job, settings, onChange }: {
  job: Job
  settings: Settings
  onChange: (job: Job) => void
}) {
  const setCrew = (id: string, patch: Partial<JobCrew>) =>
    onChange({ ...job, crew: job.crew.map((c) => (c.id === id ? { ...c, ...patch } : c)) })
  const setExtra = (id: string, patch: Partial<ExtraCost>) =>
    onChange({ ...job, extraCosts: job.extraCosts.map((e) => (e.id === id ? { ...e, ...patch } : e)) })

  return (
    <div className="stack">
      <h2 className="section-title">Kendi ekibim</h2>
      <p className="hint">Kişi ve gün sayısını gir. Yevmiye ile yemek ve yol parası çarpılır, üstüne yevmiyenin %{job.rates.insurance}'i kadar SGK eklenir.</p>

      {job.crew.length > 0 && (
        <ul className="ledger">
          {job.crew.map((c) => (
            <li key={c.id}>
              <div className="ledger-row">
                <span className="title">{c.name}</span>
                <span className="amount">{tl(c.people * c.days * (c.dailyWage + c.dailyExpense))}</span>
              </div>
              <div className="ledger-body grid-2">
                <NumberField label="Kişi" value={c.people} testId={`people-${c.roleId}`} onChange={(v) => setCrew(c.id, { people: v })} />
                <NumberField label="Gün" value={c.days} testId={`days-${c.roleId}`} onChange={(v) => setCrew(c.id, { days: v })} />
                <NumberField label="Yevmiye" value={c.dailyWage} suffix="TL" onChange={(v) => setCrew(c.id, { dailyWage: v })} />
                <NumberField label="Yemek ve yol" value={c.dailyExpense} suffix="TL/gün" onChange={(v) => setCrew(c.id, { dailyExpense: v })} />
                <ConfirmButton className="btn-link danger" onConfirm={() => onChange({ ...job, crew: job.crew.filter((x) => x.id !== c.id) })}>
                  Ekipten çıkar
                </ConfirmButton>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="chips">
        {settings.crewRoles.map((role) => (
          <button key={role.id} type="button" className="chip" onClick={() => onChange({ ...job, crew: [...job.crew, crewFromRole(role, 1, 1)] })}>
            <Plus size={18} /> {role.name}
          </button>
        ))}
      </div>

      <h2 className="section-title">Ek giderler</h2>
      {job.extraCosts.length > 0 && (
        <ul className="ledger">
          {job.extraCosts.map((e) => (
            <li key={e.id} className="extra">
              <TextField label="Gider" value={e.name} onChange={(v) => setExtra(e.id, { name: v })} />
              <NumberField label="Tutar" value={e.amount} suffix="TL" onChange={(v) => setExtra(e.id, { amount: v })} />
              <ConfirmButton className="btn-link danger" onConfirm={() => onChange({ ...job, extraCosts: job.extraCosts.filter((x) => x.id !== e.id) })}>
                Gideri çıkar
              </ConfirmButton>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        className="add-row"
        onClick={() => onChange({ ...job, extraCosts: [...job.extraCosts, { id: newId(), name: 'Yeni gider', amount: 0 }] })}
      >
        <Plus size={20} /> Gider ekle
      </button>
    </div>
  )
}
