// Warna pastel & emoji dekoratif per event (backend tidak menyimpan ini)
const SOFT = [
  ['#cfe0ff', '#e6dcff'], ['#d0f4ea', '#d6ecff'], ['#ffe0d4', '#ffd8e4'],
  ['#fff0c2', '#ffe0c2'], ['#e6dcff', '#ffd8ec'], ['#d2f1ff', '#d0f4ea'],
]
const ACCENT = ['#2f6bff', '#17a88c', '#ee5a5a', '#ec8a1d', '#8e5cf0', '#1f9bd6']
const EMOJI = [
  [/musik|konser|music|band/i, '🎸'], [/tekno|tech|digital|coding/i, '💻'], [/seni|art|budaya|pameran/i, '🎨'],
  [/olahraga|sport|lari|run/i, '🏃'], [/kuliner|food|makan|jajan/i, '🍜'], [/komedi|stand/i, '🎤'],
  [/bisnis|business|konferensi/i, '💼'], [/pendidikan|workshop|edu/i, '📚'], [/film|cinema/i, '🎬'],
]
export const emojiFor = (name = '') => (EMOJI.find(([re]) => re.test(name)) || [, '🎟️'])[1]
export const accentFor = (id = 0) => ACCENT[Math.abs(Number(id)) % ACCENT.length]
export function eventTheme(ev) {
  const i = Math.abs(Number(ev.id)) % SOFT.length
  const [a, b] = SOFT[i]
  return { emoji: emojiFor(ev.categoryName), accent: ACCENT[i], bg: `linear-gradient(135deg, ${a}, ${b})` }
}
export const dayMonth = (d) => {
  const dt = new Date(d + 'T00:00:00')
  return { day: dt.getDate(), mon: dt.toLocaleDateString('id-ID', { month: 'short' }) }
}
