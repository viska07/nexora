export const rupiah = (n) =>
  Number(n) === 0 ? 'Gratis'
  : new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n ?? 0)

export const fmtDate = (d) =>
  d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '-'

export const fmtShortDate = (d) =>
  d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'

export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'

export const fmtTime = (t) => (t ? t.slice(0, 5) : '')

// Backend menolak booking jika eventDate bukan setelah hari ini
export const isBookable = (ev) => {
  if (!ev || ev.status !== 'PUBLISHED') return false
  const today = new Date(); today.setHours(0, 0, 0, 0)
  return new Date(ev.eventDate + 'T00:00:00') > today
}

export const statusColor = (s) => ({
  PUBLISHED: 'bg-emerald-100 text-emerald-700',
  DRAFT: 'bg-amber-100 text-amber-800',
  PENDING: 'bg-amber-100 text-amber-800',
  PAID: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-800',
}[s] || 'bg-slate-100 text-slate-700')
