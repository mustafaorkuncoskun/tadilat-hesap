import { Mic, Square } from 'lucide-react'
import { useState } from 'react'
import { useDictation } from '../components/useDictation'
import { ConfirmButton } from '../components/ui'
import { dateTime } from '../lib/format'
import { analyzeNotes, type NoteAnalysis } from '../lib/noteAnalysis'
import { newId } from '../lib/store'
import type { Job, Settings } from '../lib/types'
import { AnalysisPanel } from './AnalysisPanel'

export function NotesTab({ job, settings, onChange }: {
  job: Job
  settings: Settings
  onChange: (job: Job) => void
}) {
  const [draft, setDraft] = useState('')
  const [analysis, setAnalysis] = useState<NoteAnalysis | null>(null)
  const dictation = useDictation((text) => setDraft((d) => (d ? `${d} ${text}` : text)))

  function saveDraft(): Job {
    if (!draft.trim()) return job
    const updated = { ...job, notes: [...job.notes, { id: newId(), createdAt: new Date().toISOString(), text: draft.trim() }] }
    onChange(updated)
    setDraft('')
    return updated
  }

  function analyze() {
    dictation.stop()
    const current = saveDraft()
    setAnalysis(analyzeNotes(current.notes.map((n) => n.text), settings.catalog, settings.crewRoles))
  }

  return (
    <div className="stack">
      <div className="sheet">
        <textarea
          rows={5}
          value={draft}
          data-testid="note-draft"
          aria-label="Not"
          placeholder="Keşifte ne gördüysen yaz ya da söyle: salon 25 metrekare boya, banyo fayans 12 m2, 3 iç kapı, 1 usta 2 işçi 5 gün."
          onChange={(e) => setDraft(e.target.value)}
        />
        {dictation.listening && (
          <p className="dictation"><span className="rec-dot" aria-hidden /> <span className="interim">{dictation.interim || 'Dinleniyor'}</span></p>
        )}
        {dictation.error && <p className="warn">{dictation.error}</p>}
        <div className="actions">
          {dictation.supported ? (
            <button
              type="button"
              className={`btn ${dictation.listening ? 'btn-recording' : 'btn-secondary'}`}
              onClick={dictation.listening ? dictation.stop : dictation.start}
            >
              {dictation.listening ? <><Square size={18} fill="currentColor" /> Durdur</> : <><Mic size={20} /> Sesle yaz</>}
            </button>
          ) : (
            <small className="hint">Sesle yazmak için klavyedeki mikrofon tuşunu kullan.</small>
          )}
          <button type="button" className="btn btn-primary" disabled={!draft.trim()} onClick={() => { dictation.stop(); saveDraft() }}>
            Notu kaydet
          </button>
        </div>
      </div>

      <button type="button" className="btn btn-accent wide" disabled={job.notes.length === 0 && !draft.trim()} onClick={analyze}>
        Notları analiz et
      </button>

      {analysis && (
        <AnalysisPanel analysis={analysis} job={job} settings={settings} onChange={onChange} onClose={() => setAnalysis(null)} />
      )}

      {job.notes.length > 0 && (
        <ul className="notes">
          {[...job.notes].reverse().map((note) => (
            <li key={note.id}>
              <time dateTime={note.createdAt}>{dateTime(note.createdAt)}</time>
              <p>{note.text}</p>
              <ConfirmButton className="btn-link danger" onConfirm={() => onChange({ ...job, notes: job.notes.filter((n) => n.id !== note.id) })}>
                Notu sil
              </ConfirmButton>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
