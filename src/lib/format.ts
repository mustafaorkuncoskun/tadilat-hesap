const money = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 })
const quantity = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 })

export function tl(value: number): string {
  return `${money.format(Math.round(value))} TL`
}

export function qty(value: number): string {
  return quantity.format(value)
}

export function date(iso: string): string {
  return new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function dateTime(iso: string): string {
  return new Date(iso).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}
