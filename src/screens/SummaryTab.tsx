import { Printer, Share2 } from 'lucide-react'
import { useState } from 'react'
import { DoubleLaborWarning } from '../components/DoubleLaborWarning'
import { ConfirmButton, NumberField, Row, TextField } from '../components/ui'
import { summarize, type JobSummary } from '../lib/calc'
import { date, qty, tl } from '../lib/format'
import type { Job, Rates } from '../lib/types'

export function SummaryTab({ job, onChange, onDelete }: {
  job: Job
  onChange: (job: Job) => void
  onDelete: () => void
}) {
  const [showRates, setShowRates] = useState(false)
  const s = summarize(job)
  const setRate = (key: keyof Rates, value: number) => onChange({ ...job, rates: { ...job.rates, [key]: value } })

  return (
    <div className="stack">
      <DoubleLaborWarning job={job} onChange={onChange} />
      <div className="sheet form no-print">
        <TextField label="İşin adı" value={job.name} onChange={(v) => onChange({ ...job, name: v })} />
        <TextField label="Müşteri" value={job.customer} placeholder="Ad soyad" onChange={(v) => onChange({ ...job, customer: v })} />
        <TextField label="Adres" value={job.address} placeholder="İlçe, mahalle" onChange={(v) => onChange({ ...job, address: v })} />
        <NumberField label="Daire alanı" value={job.area} suffix="m²" onChange={(v) => onChange({ ...job, area: v })} />
      </div>

      <div className="sheet no-print" data-testid="breakdown">
        <h2>Maliyet</h2>
        <Row label="Malzeme" value={tl(s.material)} />
        <Row label={`Fire %${job.rates.waste}`} value={tl(s.waste)} />
        <Row label="İşçilik (birim fiyattan)" value={tl(s.unitLabor)} />
        <Row label="Ekip yevmiyeleri" value={tl(s.crewWages)} />
        <Row label="Ekip yemek + yol" value={tl(s.crewExpenses)} />
        <Row label={`SGK ve sigorta %${job.rates.insurance}`} value={tl(s.insurance)} />
        <Row label="Ek giderler" value={tl(s.extraCosts)} />
        <Row label={`Öngörülmeyen %${job.rates.contingency}`} value={tl(s.contingency)} />
        <Row label="Toplam maliyet" value={tl(s.cost)} strong />
        {job.area > 0 && <Row label="m² başı maliyet" value={tl(s.cost / job.area)} />}
        <Row label={`Kâr %${job.rates.profit}`} value={tl(s.profit)} />
        <Row label="Teklif (KDV hariç)" value={tl(s.offerExVat)} strong />
        <Row label={`KDV %${job.rates.vat}`} value={tl(s.vat)} />
        <Row label="Teklif (KDV dahil)" value={tl(s.offerIncVat)} strong />

        <button type="button" className="btn btn-link" onClick={() => setShowRates(!showRates)}>
          {showRates ? 'Oranları gizle' : 'Bu işin oranlarını değiştir'}
        </button>
        {showRates && (
          <div className="grid-2">
            <NumberField label="Kâr" value={job.rates.profit} suffix="%" testId="rate-profit" onChange={(v) => setRate('profit', v)} />
            <NumberField label="KDV" value={job.rates.vat} suffix="%" onChange={(v) => setRate('vat', v)} />
            <NumberField label="Fire" value={job.rates.waste} suffix="%" onChange={(v) => setRate('waste', v)} />
            <NumberField label="SGK" value={job.rates.insurance} suffix="%" onChange={(v) => setRate('insurance', v)} />
            <NumberField label="Öngörülmeyen" value={job.rates.contingency} suffix="%" onChange={(v) => setRate('contingency', v)} />
          </div>
        )}
      </div>

      <Offer job={job} summary={s} />

      <div className="actions no-print">
        <button type="button" className="btn btn-secondary" onClick={() => share(job, s)}><Share2 size={20} /> Teklifi paylaş</button>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}><Printer size={20} /> PDF olarak kaydet</button>
      </div>

      <div className="no-print danger-zone">
        <ConfirmButton onConfirm={onDelete}>İşi sil</ConfirmButton>
      </div>
    </div>
  )
}

function Offer({ job, summary }: { job: Job; summary: JobSummary }) {
  return (
    <section className="sheet offer print-area" data-testid="offer">
      <header>
        <div>
          <h2>Teklif</h2>
          {job.customer && <p>{job.customer}</p>}
          <p>{job.name}{job.area > 0 ? `, ${qty(job.area)} m²` : ''}</p>
          {job.address && <p>{job.address}</p>}
        </div>
        <div className="offer-no">
          Teklif No: {String(job.offerNo).padStart(3, '0')}
          <small>{date(new Date().toISOString())}</small>
        </div>
      </header>
      {summary.offerLines.length === 0 ? (
        <p className="empty">Teklif için kalem ya da ekip ekle.</p>
      ) : (
        <table>
          <thead>
            <tr><th>İş kalemi</th><th>Miktar</th><th>Tutar</th></tr>
          </thead>
          <tbody>
            {summary.offerLines.map((l, i) => (
              <tr key={i}>
                <td>{l.name}</td>
                <td>{qty(l.quantity)} {l.unit}</td>
                <td>{tl(l.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Row label="KDV hariç toplam" value={tl(summary.offerExVat)} />
      <Row label={`KDV %${job.rates.vat}`} value={tl(summary.vat)} />
      <div className="offer-total">
        <span>KDV dahil toplam</span>
        <strong data-testid="offer-total">{tl(summary.offerIncVat)}</strong>
      </div>
      <p className="offer-foot">Bu teklif 30 gün geçerlidir.</p>
    </section>
  )
}

function share(job: Job, s: JobSummary) {
  const lines = s.offerLines.map((l) => `• ${l.name} (${qty(l.quantity)} ${l.unit}): ${tl(l.total)}`)
  const text = [
    `Teklif No: ${String(job.offerNo).padStart(3, '0')}`,
    [job.customer, job.name].filter(Boolean).join(' – '),
    '',
    ...lines,
    '',
    `KDV hariç: ${tl(s.offerExVat)}`,
    `KDV %${job.rates.vat}: ${tl(s.vat)}`,
    `KDV dahil toplam: ${tl(s.offerIncVat)}`,
    'Bu teklif 30 gün geçerlidir.',
  ].join('\n')

  if (navigator.share) {
    navigator.share({ title: `Teklif – ${job.name}`, text }).catch(() => {})
  } else {
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank')
  }
}
