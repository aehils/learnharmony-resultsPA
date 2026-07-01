import { useState } from 'react'
import { ArrowRight, ScrollText } from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { formatDateTime } from '../lib/format.js'
import { Pill } from '../components/chips.jsx'

const FILTERS = [
  { id: 'all', label: 'All events' },
  { id: 'broadsheet', label: 'Routing' },
  { id: 'intake', label: 'Intake' },
]

export default function AuditLog() {
  const { state } = useStore()
  const [filter, setFilter] = useState('all')

  const entries = [...state.audit]
    .sort((a, b) => b.timestamp - a.timestamp)
    .filter((a) => (filter === 'all' ? true : a.scope === filter))

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <ScrollText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                Audit Log
              </p>
              <h1 className="text-xl font-bold text-slate-900">Full transition history</h1>
            </div>
          </div>
          <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  filter === f.id
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <ul className="divide-y divide-slate-100">
          {entries.map((a) => (
            <li key={a.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-800">{a.actorName}</span>
                  <Pill tone={a.scope === 'broadsheet' ? 'brand' : 'slate'}>{a.role}</Pill>
                  {a.courseCode && <Pill tone="indigo">{a.courseCode}</Pill>}
                </div>
                <p className="mt-1 text-sm text-slate-600">{a.action}</p>
                {a.comment && (
                  <p className="mt-1 text-sm italic text-amber-700">“{a.comment}”</p>
                )}
                <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-400">
                  <span>{a.fromStatus}</span>
                  <ArrowRight className="h-3 w-3" />
                  <span className="font-medium text-slate-600">{a.toStatus}</span>
                </div>
              </div>
              <time className="shrink-0 text-xs text-slate-400">
                {formatDateTime(a.timestamp)}
              </time>
            </li>
          ))}
        </ul>
        {entries.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-slate-400">
            No events for this filter yet.
          </p>
        )}
      </div>
    </div>
  )
}
