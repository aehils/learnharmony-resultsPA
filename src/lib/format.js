// Small display helpers. Nothing here is business logic.

export function formatDateTime(ts) {
  if (!ts) return '—'
  return new Date(ts).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDate(ts) {
  if (!ts) return '—'
  return new Date(ts).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// "just now" / "3 min" / "2 hr" / "4 days" — how long since a timestamp.
export function relativeDuration(ts, now = Date.now()) {
  if (!ts) return '—'
  const secs = Math.max(0, Math.floor((now - ts) / 1000))
  if (secs < 45) return 'just now'
  const mins = Math.floor(secs / 60)
  if (mins < 1) return `${secs} sec`
  if (mins < 60) return `${mins} min`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} hr`
  const days = Math.floor(hrs / 24)
  return `${days} day${days === 1 ? '' : 's'}`
}
