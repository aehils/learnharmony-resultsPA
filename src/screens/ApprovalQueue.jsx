import { useState } from 'react'
import {
  Inbox,
  CheckCircle2,
  CornerUpLeft,
  ShieldCheck,
  Clock3,
  FileCheck2,
  ArrowRight,
} from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { useToast } from '../components/Toasts.jsx'
import BroadsheetTable from '../components/BroadsheetTable.jsx'
import { Pill } from '../components/chips.jsx'
import { relativeDuration } from '../lib/format.js'
import {
  STATUS,
  personaCanAct,
  currentStageLabel,
  forwardActionLabel,
  forwardTargetLabel,
  returnTargetLabel,
} from '../lib/routing.js'

export default function ApprovalQueue() {
  const { state, activePersona } = useStore()
  const { broadsheet, university } = state
  const chain = university.approvalChain
  const canAct = personaCanAct(activePersona, broadsheet, chain)

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
            <Inbox className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
              {activePersona.role} · Approval queue
            </p>
            <h1 className="text-xl font-bold text-slate-900">
              Broadsheets awaiting {activePersona.role}
            </h1>
          </div>
        </div>
      </div>

      {canAct ? (
        <ReviewPanel />
      ) : (
        <EmptyQueue broadsheet={broadsheet} chain={chain} />
      )}
    </div>
  )
}

function EmptyQueue({ broadsheet, chain }) {
  const where =
    broadsheet.status === STATUS.PUBLISHED
      ? 'The results have been published.'
      : `It is currently at: ${currentStageLabel(broadsheet, chain)}.`
  return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center">
      <Inbox className="mx-auto h-10 w-10 text-slate-300" />
      <p className="mt-3 text-sm font-semibold text-slate-700">
        Nothing waiting at your desk
      </p>
      <p className="mt-1 text-sm text-slate-500">{where}</p>
    </div>
  )
}

function ReviewPanel() {
  const { state, dispatch, ACTIONS, activePersona } = useStore()
  const { push } = useToast()
  const { broadsheet, university, students, courses, audit } = state
  const chain = university.approvalChain
  const i = broadsheet.stageIndex

  const [returning, setReturning] = useState(false)
  const [comment, setComment] = useState('')

  const forwardLabel = forwardActionLabel(i, chain)
  const forwardTarget = forwardTargetLabel(i, chain)
  const returnTarget = returnTargetLabel(i, chain)

  const routingAudit = audit.filter((a) => a.scope === 'broadsheet')

  const approve = () => {
    const isLast = i === chain.length - 1
    dispatch({ type: ACTIONS.APPROVE })
    push({
      title: isLast ? 'Results published' : `Approved by ${activePersona.role}`,
      body: isLast
        ? 'The broadsheet has been ratified and published.'
        : `Advanced to ${forwardTarget}.`,
    })
  }

  const submitReturn = () => {
    if (!comment.trim()) return
    dispatch({ type: ACTIONS.RETURN, comment })
    push({
      variant: 'nudge',
      title: `Returned to ${returnTarget}`,
      body: 'The reason has been recorded on the audit trail.',
    })
    setReturning(false)
    setComment('')
  }

  const presets = [
    'Grade anomaly needs departmental re-check before ratification.',
    'External examiner sign-off is missing from the cover sheet.',
    'Two borderline scores require the board’s confirmation.',
  ]

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Queue item header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/60 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-slate-900">{broadsheet.scope}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <Pill tone="brand">
              <FileCheck2 className="h-3.5 w-3.5" />
              {courses.length} courses · {students.length} students
            </Pill>
            <span className="inline-flex items-center gap-1">
              <Clock3 className="h-3.5 w-3.5" />
              With {chain[i]} · {relativeDuration(broadsheet.stageEnteredAt)}
            </span>
          </div>
        </div>
        <div className="text-right text-xs text-slate-500">
          <span className="block">Stage {i + 1} of {chain.length}</span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-600">
            next: {forwardTarget} <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>

      <div className="space-y-5 p-5">
        {/* Validation summary */}
        <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <p className="text-sm font-medium text-emerald-800">
            Validation summary: all {courses.length} sheets validated · {students.length}{' '}
            students · 0 outstanding flags.
          </p>
        </div>

        {/* Collated broadsheet */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Collated broadsheet (read-only)
          </p>
          <BroadsheetTable
            students={students}
            courses={courses}
            courseSheets={broadsheet.courseSheets}
          />
        </div>

        {/* Audit trail so far */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Routing trail so far
          </p>
          <ol className="space-y-1.5">
            {routingAudit.map((a) => (
              <li key={a.id} className="flex items-start gap-2 text-xs text-slate-600">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300" />
                <span>
                  <span className="font-medium text-slate-700">{a.actorName}</span> ·{' '}
                  {a.action}
                  {a.comment && (
                    <span className="italic text-amber-700"> — “{a.comment}”</span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Actions */}
        {returning ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-4">
            <p className="text-sm font-semibold text-amber-800">
              Return to {returnTarget} — a reason is required
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {presets.map((p) => (
                <button
                  key={p}
                  onClick={() => setComment(p)}
                  className="rounded-full border border-amber-200 bg-white px-3 py-1 text-xs text-amber-700 transition hover:bg-amber-100"
                >
                  {p.length > 42 ? p.slice(0, 40) + '…' : p}
                </button>
              ))}
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Explain what needs to change…"
              className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            />
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={submitReturn}
                disabled={!comment.trim()}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  comment.trim()
                    ? 'bg-amber-600 text-white hover:bg-amber-700'
                    : 'cursor-not-allowed bg-slate-100 text-slate-400'
                }`}
              >
                <CornerUpLeft className="h-4 w-4" />
                Confirm return
              </button>
              <button
                onClick={() => {
                  setReturning(false)
                  setComment('')
                }}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:text-slate-700"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
            <button
              onClick={approve}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              {forwardLabel}
            </button>
            <button
              onClick={() => setReturning(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
            >
              <CornerUpLeft className="h-4 w-4" />
              Return with reason
            </button>
            <span className="text-xs text-slate-400">
              Actions are driven by this university’s approval chain configuration.
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
