import { Plus } from 'lucide-react'
import { useState } from 'react'
import { DoubleLaborWarning } from '../components/DoubleLaborWarning'
import { ConfirmButton, NumberField } from '../components/ui'
import { lineDirectCost } from '../lib/calc'
import { tl } from '../lib/format'
import { lineFromCatalog } from '../lib/store'
import type { Job, JobLine, Settings } from '../lib/types'

export function LinesTab({ job, settings, onChange }: {
  job: Job
  settings: Settings
  onChange: (job: Job) => void
}) {
  const [picking, setPicking] = useState(false)
  const [search, setSearch] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)

  const setLine = (id: string, patch: Partial<JobLine>) =>
    onChange({ ...job, lines: job.lines.map((l) => (l.id === id ? { ...l, ...patch } : l)) })

  const term = search.toLocaleLowerCase('tr-TR')
  const choices = settings.catalog.filter((c) => c.name.toLocaleLowerCase('tr-TR').includes(term))

  return (
    <div className="stack">
      <DoubleLaborWarning job={job} onChange={onChange} />

      {job.lines.length === 0 && !picking && (
        <p className="empty">Bu işte kalem yok. Fiyat listesinden seç ya da notları analiz et.</p>
      )}

      {job.lines.length > 0 && (
        <ul className="ledger">
          {job.lines.map((line) => (
            <li key={line.id}>
              <div className="ledger-row">
                <span className="title">{line.name}</span>
                <span className="amount">{tl(lineDirectCost(line, job.rates))}</span>
              </div>
              <div className="ledger-body">
                <div className="line-qty">
                  <NumberField label="Miktar" value={line.quantity} suffix={line.unit} testId={`qty-${line.catalogId}`} onChange={(v) => setLine(line.id, { quantity: v })} />
                  <button type="button" className="btn btn-link" onClick={() => setOpenId(openId === line.id ? null : line.id)}>
                    {openId === line.id ? 'Fiyatı kapat' : 'Fiyatı değiştir'}
                  </button>
                </div>
                <div className="segmented" role="group" aria-label="İşçiliği kim yapıyor">
                  <button type="button" className={line.laborSource === 'unit' ? 'active' : ''} onClick={() => setLine(line.id, { laborSource: 'unit' })}>
                    Taşeron (m² fiyatı)
                  </button>
                  <button type="button" className={line.laborSource === 'crew' ? 'active' : ''} onClick={() => setLine(line.id, { laborSource: 'crew' })}>
                    Kendi ekibim
                  </button>
                </div>
                {openId === line.id && (
                  <div className="line-prices">
                    <p className="hint">Yalnız bu işin fiyatı değişir, fiyat listesi aynı kalır.</p>
                    <div className="grid-2">
                      <NumberField label="Malzeme" value={line.material} suffix={`TL/${line.unit}`} onChange={(v) => setLine(line.id, { material: v })} />
                      <NumberField label="İşçilik" value={line.labor} suffix={`TL/${line.unit}`} onChange={(v) => setLine(line.id, { labor: v })} />
                    </div>
                    <label className="check">
                      <input type="checkbox" checked={line.vatIncluded} onChange={(e) => setLine(line.id, { vatIncluded: e.target.checked })} />
                      Fiyatlar KDV dahil
                    </label>
                    <ConfirmButton onConfirm={() => onChange({ ...job, lines: job.lines.filter((l) => l.id !== line.id) })}>
                      Kalemi işten çıkar
                    </ConfirmButton>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {picking ? (
        <div className="sheet picker">
          <input autoFocus value={search} aria-label="Kalem ara" placeholder="Kalem ara" onChange={(e) => setSearch(e.target.value)} />
          <ul>
            {choices.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="pick"
                  onClick={() => {
                    onChange({ ...job, lines: [...job.lines, lineFromCatalog(item, item.unit === 'adet' || item.unit === 'götürü' ? 1 : 0)] })
                    setPicking(false)
                    setSearch('')
                  }}
                >
                  <span>{item.name}</span>
                  <small>{tl(item.material + item.labor)}/{item.unit}</small>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-link" onClick={() => setPicking(false)}>Vazgeç</button>
        </div>
      ) : (
        <button type="button" className="add-row" onClick={() => setPicking(true)}><Plus size={20} /> Kalem ekle</button>
      )}
    </div>
  )
}
