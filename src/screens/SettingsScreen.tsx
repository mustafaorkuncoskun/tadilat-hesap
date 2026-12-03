import { ChevronDown, ChevronRight, Download, Plus, Upload } from 'lucide-react'
import { useState } from 'react'
import { ConfirmButton, NumberField, Tabs, TextField } from '../components/ui'
import { defaultSettings } from '../lib/defaults'
import { tl } from '../lib/format'
import { newId, parseData } from '../lib/store'
import type { AppData, CatalogItem, CrewRole, ExtraCost, Rates, Settings, Unit } from '../lib/types'

type Tab = 'catalog' | 'crew' | 'rates' | 'backup'
const UNITS: Unit[] = ['m²', 'mt', 'adet', 'götürü']

export function SettingsScreen({ data, onChange }: { data: AppData; onChange: (data: AppData) => void }) {
  const [tab, setTab] = useState<Tab>('catalog')
  const settings = data.settings
  const setSettings = (patch: Partial<Settings>) => onChange({ ...data, settings: { ...settings, ...patch } })

  return (
    <div className="screen">
      <header className="top plain">
        <div className="top-row"><h1>Fiyat Listesi</h1></div>
      </header>
      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'catalog', label: 'Kalemler' },
          { id: 'crew', label: 'Ekip' },
          { id: 'rates', label: 'Oranlar' },
          { id: 'backup', label: 'Yedek' },
        ]}
      />
      {tab === 'catalog' && <CatalogEditor items={settings.catalog} onChange={(catalog) => setSettings({ catalog })} />}
      {tab === 'crew' && <CrewEditor roles={settings.crewRoles} onChange={(crewRoles) => setSettings({ crewRoles })} />}
      {tab === 'rates' && (
        <RatesEditor
          rates={settings.rates}
          extras={settings.extraCosts}
          onRates={(rates) => setSettings({ rates })}
          onExtras={(extraCosts) => setSettings({ extraCosts })}
        />
      )}
      {tab === 'backup' && <Backup data={data} onChange={onChange} />}
    </div>
  )
}

function keywordsText(keywords: string[]) {
  return keywords.join(', ')
}

function parseKeywords(text: string) {
  return text.split(',').map((k) => k.trim()).filter(Boolean)
}

function CatalogEditor({ items, onChange }: { items: CatalogItem[]; onChange: (items: CatalogItem[]) => void }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const set = (id: string, patch: Partial<CatalogItem>) => onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)))

  return (
    <div className="stack">
      <p className="hint">Fiyatları bir kere yaz, yeni işlere kendiliğinden gelir. Önceden açılmış işlerin fiyatı değişmez.</p>
      <ul className="ledger">
      {items.map((item) => (
        <li key={item.id}>
          <button type="button" className="ledger-row" aria-expanded={openId === item.id} onClick={() => setOpenId(openId === item.id ? null : item.id)}>
            <span className="title">{item.name}</span>
            <span className="amount">{tl(item.material + item.labor)}/{item.unit}</span>
            {openId === item.id ? <ChevronDown size={20} aria-hidden /> : <ChevronRight size={20} aria-hidden />}
          </button>
          {openId === item.id && (
            <div className="ledger-body form">
              <TextField label="Kalem adı" value={item.name} onChange={(v) => set(item.id, { name: v })} />
              <label className="field">
                <span>Birim</span>
                <select value={item.unit} onChange={(e) => set(item.id, { unit: e.target.value as Unit })}>
                  {UNITS.map((u) => <option key={u}>{u}</option>)}
                </select>
              </label>
              <div className="grid-2">
                <NumberField label="Malzeme" value={item.material} suffix="TL" onChange={(v) => set(item.id, { material: v })} />
                <NumberField label="İşçilik" value={item.labor} suffix="TL" onChange={(v) => set(item.id, { labor: v })} />
              </div>
              <label className="check">
                <input type="checkbox" checked={item.vatIncluded} onChange={(e) => set(item.id, { vatIncluded: e.target.checked })} />
                Fiyatlar KDV dahil
              </label>
              <TextField
                label="Notta geçen adları (virgülle)"
                value={keywordsText(item.keywords)}
                placeholder="ör. fayans, seramik"
                onChange={(v) => set(item.id, { keywords: parseKeywords(v) })}
              />
              <ConfirmButton onConfirm={() => onChange(items.filter((i) => i.id !== item.id))}>Kalemi listeden sil</ConfirmButton>
            </div>
          )}
        </li>
      ))}
      </ul>
      <button
        type="button"
        className="add-row"
        onClick={() => {
          const id = newId()
          onChange([...items, { id, name: 'Yeni kalem', unit: 'm²', material: 0, labor: 0, vatIncluded: false, keywords: [] }])
          setOpenId(id)
        }}
      >
        <Plus size={20} /> Kalem ekle
      </button>
    </div>
  )
}

function CrewEditor({ roles, onChange }: { roles: CrewRole[]; onChange: (roles: CrewRole[]) => void }) {
  const set = (id: string, patch: Partial<CrewRole>) => onChange(roles.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  return (
    <div className="stack">
      <ul className="ledger">
      {roles.map((role) => (
        <li key={role.id} className="ledger-body form padded">
          <TextField label="Görev" value={role.name} onChange={(v) => set(role.id, { name: v })} />
          <div className="grid-2">
            <NumberField label="Yevmiye" value={role.dailyWage} suffix="TL" onChange={(v) => set(role.id, { dailyWage: v })} />
            <NumberField label="Yemek ve yol" value={role.dailyExpense} suffix="TL" onChange={(v) => set(role.id, { dailyExpense: v })} />
          </div>
          <TextField label="Notta geçen adları (virgülle)" value={keywordsText(role.keywords)} onChange={(v) => set(role.id, { keywords: parseKeywords(v) })} />
          <ConfirmButton className="btn-link danger" onConfirm={() => onChange(roles.filter((r) => r.id !== role.id))}>Görevi sil</ConfirmButton>
        </li>
      ))}
      </ul>
      <button
        type="button"
        className="add-row"
        onClick={() => onChange([...roles, { id: newId(), name: 'Yeni görev', dailyWage: 0, dailyExpense: 0, keywords: [] }])}
      >
        <Plus size={20} /> Görev ekle
      </button>
    </div>
  )
}

function RatesEditor({ rates, extras, onRates, onExtras }: {
  rates: Rates
  extras: ExtraCost[]
  onRates: (rates: Rates) => void
  onExtras: (extras: ExtraCost[]) => void
}) {
  const setRate = (key: keyof Rates, value: number) => onRates({ ...rates, [key]: value })
  const setExtra = (id: string, patch: Partial<ExtraCost>) => onExtras(extras.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  return (
    <div className="stack">
      <p className="hint">Yeni açılan işler bu oranlarla başlar.</p>
      <div className="sheet grid-2">
        <NumberField label="KDV" value={rates.vat} suffix="%" onChange={(v) => setRate('vat', v)} />
        <NumberField label="Kâr" value={rates.profit} suffix="%" onChange={(v) => setRate('profit', v)} />
        <NumberField label="Malzeme firesi" value={rates.waste} suffix="%" onChange={(v) => setRate('waste', v)} />
        <NumberField label="SGK (ekip üzerinden)" value={rates.insurance} suffix="%" onChange={(v) => setRate('insurance', v)} />
        <NumberField label="Öngörülmeyen" value={rates.contingency} suffix="%" onChange={(v) => setRate('contingency', v)} />
      </div>
      <h2 className="section-title">Her işe eklenen giderler</h2>
      <ul className="ledger">
      {extras.map((e) => (
        <li key={e.id} className="extra">
          <TextField label="Gider" value={e.name} onChange={(v) => setExtra(e.id, { name: v })} />
          <NumberField label="Tutar" value={e.amount} suffix="TL" onChange={(v) => setExtra(e.id, { amount: v })} />
          <ConfirmButton className="btn-link danger" onConfirm={() => onExtras(extras.filter((x) => x.id !== e.id))}>Gideri sil</ConfirmButton>
        </li>
      ))}
      </ul>
      <button type="button" className="add-row" onClick={() => onExtras([...extras, { id: newId(), name: 'Yeni gider', amount: 0 }])}>
        <Plus size={20} /> Gider ekle
      </button>
    </div>
  )
}

function Backup({ data, onChange }: { data: AppData; onChange: (data: AppData) => void }) {
  const [message, setMessage] = useState('')

  function download() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `tadilat-yedek-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  async function restore(file: File) {
    try {
      onChange(parseData(await file.text()))
      setMessage('Yedek yüklendi.')
    } catch {
      setMessage('Bu dosya okunamadı. Bu uygulamadan indirilen .json yedek dosyasını seç.')
    }
  }

  return (
    <div className="stack">
      <p className="hint">Veriler yalnız bu telefonda durur. Telefon değişirse ya da tarayıcı verisi silinirse kaybolur, bu yüzden arada bir yedek indir.</p>
      <button type="button" className="btn btn-primary wide" onClick={download}><Download size={20} /> Yedeği indir</button>
      <label className="btn btn-secondary wide file">
        <Upload size={20} /> Yedekten geri yükle
        <input type="file" accept="application/json" onChange={(e) => e.target.files?.[0] && restore(e.target.files[0])} />
      </label>
      {message && <p className="hint">{message}</p>}
      <div className="danger-zone">
        <ConfirmButton onConfirm={() => onChange({ ...data, settings: defaultSettings() })}>
          Fiyat listesini örnek değerlere döndür
        </ConfirmButton>
      </div>
    </div>
  )
}
