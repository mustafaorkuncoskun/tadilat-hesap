import { useEffect, useState, type ReactNode } from 'react'

export function NumberField({ label, value, onChange, suffix, testId }: {
  label: string
  value: number
  onChange: (value: number) => void
  suffix?: string
  testId?: string
}) {
  const [text, setText] = useState(format(value))
  useEffect(() => {
    if (parse(text) !== value) setText(format(value))
  }, [value])

  return (
    <label className="field">
      <span>{label}</span>
      <div className="field-input">
        <input
          inputMode="decimal"
          value={text}
          data-testid={testId}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            setText(e.target.value)
            const parsed = parse(e.target.value)
            if (!Number.isNaN(parsed)) onChange(parsed)
          }}
        />
        {suffix && <em>{suffix}</em>}
      </div>
    </label>
  )
}

function parse(text: string): number {
  const trimmed = text.trim()
  if (trimmed === '') return 0
  return Number(trimmed.includes(',') ? trimmed.replace(/\./g, '').replace(',', '.') : trimmed)
}

function format(value: number): string {
  return String(value).replace('.', ',')
}

export function TextField({ label, value, onChange, placeholder, testId }: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  testId?: string
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input value={value} placeholder={placeholder} data-testid={testId} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

export function ConfirmButton({ children, onConfirm, className = 'btn-danger' }: {
  children: ReactNode
  onConfirm: () => void
  className?: string
}) {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!armed) return
    const timer = setTimeout(() => setArmed(false), 3000)
    return () => clearTimeout(timer)
  }, [armed])

  return (
    <button
      type="button"
      className={`btn ${className}`}
      onClick={() => (armed ? onConfirm() : setArmed(true))}
    >
      {armed ? 'Emin misin?' : children}
    </button>
  )
}

export function Tabs<T extends string>({ tabs, active, onChange }: {
  tabs: { id: T; label: string }[]
  active: T
  onChange: (id: T) => void
}) {
  return (
    <nav className="tabs">
      {tabs.map((t) => (
        <button key={t.id} type="button" className={t.id === active ? 'active' : ''} onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </nav>
  )
}

export function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`row ${strong ? 'strong' : ''}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}
