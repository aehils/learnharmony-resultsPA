import { Settings2, GripVertical, Lock, ArrowDown, Building2 } from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'

// Read-only, but styled to look configurable — this is the differentiator made
// visible: the approval chain is data, not hard-coded logic.
export default function ConfigPeek() {
  const { state } = useStore()
  const { university } = state
  const chain = university.approvalChain

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
            <Settings2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
              Configuration
            </p>
            <h1 className="text-xl font-bold text-slate-900">Approval chain</h1>
          </div>
        </div>
        <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
          <Building2 className="h-4 w-4" />
          {university.name}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-700">
            This university’s routing order
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
            <Lock className="h-3.5 w-3.5" />
            Read-only in demo
          </span>
        </div>

        <ol className="space-y-2">
          <ConfigRow index={0} label="Collation (Exam Officer)" fixed />
          {chain.map((tier, i) => (
            <ConfigRow key={tier} index={i + 1} label={tier} />
          ))}
          <ConfigRow index={chain.length + 1} label="Published" fixed terminal />
        </ol>

        <p className="mt-4 rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-800">
          The stepper, approval queues and reviewer actions across the whole product are
          generated from this list. Re-order it, add a tier (e.g. a Provost stage) or
          remove one, and every screen re-shapes to match — no code changes.
        </p>
      </div>
    </div>
  )
}

function ConfigRow({ index, label, fixed = false, terminal = false }) {
  return (
    <li>
      <div
        className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${
          fixed ? 'border-slate-100 bg-slate-50' : 'border-slate-200 bg-white shadow-sm'
        }`}
      >
        <GripVertical
          className={`h-4 w-4 ${fixed ? 'text-slate-200' : 'text-slate-300'}`}
        />
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
            terminal
              ? 'bg-emerald-100 text-emerald-700'
              : fixed
                ? 'bg-slate-200 text-slate-500'
                : 'bg-brand-600 text-white'
          }`}
        >
          {index + 1}
        </span>
        <span
          className={`flex-1 text-sm font-medium ${
            fixed ? 'text-slate-500' : 'text-slate-800'
          }`}
        >
          {label}
        </span>
        {fixed && <span className="text-[11px] uppercase tracking-wide text-slate-300">fixed</span>}
      </div>
      {!terminal && (
        <div className="flex justify-center py-0.5">
          <ArrowDown className="h-3.5 w-3.5 text-slate-300" />
        </div>
      )}
    </li>
  )
}
