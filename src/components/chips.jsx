import { CheckCircle2, AlertTriangle, Circle } from 'lucide-react'

// State chip for a course intake sheet.
export function IntakeChip({ status, className = '' }) {
  const map = {
    VALIDATED: {
      label: 'Clean',
      icon: CheckCircle2,
      cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    },
    FLAGGED: {
      label: 'Flagged',
      icon: AlertTriangle,
      cls: 'bg-amber-50 text-amber-700 ring-amber-200',
    },
    NOT_SUBMITTED: {
      label: 'Awaiting',
      icon: Circle,
      cls: 'bg-slate-100 text-slate-500 ring-slate-200',
    },
  }
  const conf = map[status] ?? map.NOT_SUBMITTED
  const Icon = conf.icon
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${conf.cls} ${className}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {conf.label}
    </span>
  )
}

// Generic pill.
export function Pill({ children, tone = 'slate', className = '' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-600 ring-slate-200',
    brand: 'bg-brand-50 text-brand-700 ring-brand-200',
    emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    amber: 'bg-amber-50 text-amber-700 ring-amber-200',
    rose: 'bg-rose-50 text-rose-700 ring-rose-200',
    indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  )
}
