import { Check } from 'lucide-react'
import { useState } from 'react'
import { NumberField } from '../components/ui'
import { applyAll, applyCrew, applyItem } from '../lib/applySuggestions'
import { summarize } from '../lib/calc'
import { qty, tl } from '../lib/format'
import type { NoteAnalysis } from '../lib/noteAnalysis'
import type { Job, LaborSource, Settings } from '../lib/types'

export function AnalysisPanel({ analysis: initial, job, settings, onChange, onClose }: {
  analysis: NoteAnalysis
  job: Job
  settings: Settings
  onChange: (job: Job) => void
  onClose: () => void
}) {
  const [analysis, setAnalysis] = useState(initial)
  const hasCrew = analysis.crew.length > 0 || job.crew.length > 0
  const [laborSource, setLaborSource] = useState<LaborSource>(hasCrew ? 'crew' : 'unit')
  const askLabor = hasCrew && analysis.items.length > 0
  const nothingFound = analysis.items.length === 0 && analysis.crew.length === 0
  const preview = summarize(applyAll(job, analysis, settings, laborSource))

  function setQuantity(index: number, quantity: number) {
    const items = analysis.items.map((item, i) => (i === index ? { ...item, quantity, missingQuantity: false } : item))
    setAnalysis({ ...analysis, items })
  }

  return (
    <section className="sheet analysis" data-testid="analysis">
      <header className="analysis-head">
        <h2>Notlardan çıkanlar</h2>
        <button type="button" className="btn btn-link" onClick={onClose}>Kapat</button>
      </header>

      {nothingFound && (
        <p className="empty">Notlarda fiyat listesindeki kalemlerden biri geçmiyor. Kalemin notta nasıl söylendiğini Fiyat Listesi'nde ekle.</p>
      )}

      {askLabor && (
        <div className="labor-question" data-testid="labor-question">
          <strong>Bu kalemlerin işçiliğini kim yapacak?</strong>
          <div className="segmented">
            <button type="button" className={laborSource === 'crew' ? 'active' : ''} onClick={() => setLaborSource('crew')}>
              Kendi ekibim (yevmiye)
            </button>
            <button type="button" className={laborSource === 'unit' ? 'active' : ''} onClick={() => setLaborSource('unit')}>
              Taşeron (m² fiyatı)
            </button>
          </div>
          <small className="hint">
            {laborSource === 'crew'
              ? 'İşçilik yalnız ekip yevmiyesinden sayılır, kalemlerden yalnız malzeme gelir.'
              : 'Kalemlerin işçiliği m² fiyatından sayılır; ekip ayrıca ekleniyorsa işçilik iki kez sayılır.'}
          </small>
        </div>
      )}

      {analysis.items.length > 0 && <h3>Kalemler</h3>}
      {analysis.items.map((item, index) => {
        const existing = job.lines.find((l) => l.catalogId === item.catalogId)
        const same = existing?.quantity === item.quantity && existing.laborSource === laborSource
        return (
          <div key={item.catalogId} className="suggestion">
            <div className="suggestion-main">
              <strong>{item.name}</strong>
              <NumberField label="Miktar" value={item.quantity} suffix={item.unit} onChange={(v) => setQuantity(index, v)} />
            </div>
            <small className="sources">{item.sources.map((s) => `“${s}”`).join(', ')}</small>
            {item.missingQuantity && <small className="warn">Notta miktar yok, yukarıya yaz.</small>}
            <button
              type="button"
              className="btn btn-secondary"
              disabled={same || item.quantity === 0}
              onClick={() => onChange(applyItem(job, item, settings, laborSource))}
            >
              {same ? <><Check size={18} /> İşte var</> : existing ? `Güncelle: ${qty(existing.quantity)} yerine ${qty(item.quantity)}` : 'İşe ekle'}
            </button>
          </div>
        )
      })}

      {analysis.crew.length > 0 && <h3>Ekip</h3>}
      {analysis.crew.map((crew) => {
        const existing = job.crew.find((c) => c.roleId === crew.roleId)
        const same = existing?.people === crew.people && existing?.days === crew.days
        return (
          <div key={crew.roleId + crew.source} className="suggestion">
            <div className="suggestion-main">
              <strong>{crew.people} {crew.name} × {crew.days} gün</strong>
            </div>
            <small className="sources">“{crew.source}”</small>
            <button type="button" className="btn btn-secondary" disabled={same} onClick={() => onChange(applyCrew(job, crew, settings))}>
              {same ? <><Check size={18} /> İşte var</> : existing ? 'Güncelle' : 'İşe ekle'}
            </button>
          </div>
        )
      })}

      {analysis.important.length > 0 && (
        <>
          <h3>Dikkat</h3>
          <ul className="bullets important">{analysis.important.map((t) => <li key={t}>{t}</li>)}</ul>
        </>
      )}

      {analysis.other.length > 0 && (
        <>
          <h3>Diğer notlar</h3>
          <ul className="bullets">{analysis.other.map((t) => <li key={t}>{t}</li>)}</ul>
        </>
      )}

      {!nothingFound && (
        <div className="analysis-foot">
          <p>Hepsi eklenirse teklif KDV dahil <strong data-testid="analysis-preview">{tl(preview.offerIncVat)}</strong> olur.</p>
          <button type="button" className="btn btn-primary wide" onClick={() => onChange(applyAll(job, analysis, settings, laborSource))}>
            Hepsini işe ekle
          </button>
        </div>
      )}
    </section>
  )
}
