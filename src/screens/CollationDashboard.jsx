import {
  AlertTriangle,
  BellRing,
  Send,
  CheckCircle2,
  ArrowRight,
  Clock3,
} from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { useToast } from '../components/Toasts.jsx'
import { IntakeChip } from '../components/chips.jsx'
import { lecturerName } from '../data/seed.js'
import { STATUS, intakeSummary } from '../lib/routing.js'

export default function CollationDashboard() {
  const { state, dispatch, ACTIONS } = useStore()
  const { push } = useToast()
  const { broadsheet, courses, university } = state
  const sheets = broadsheet.courseSheets
  const summary = intakeSummary(sheets)

  const courseFor = (code) => courses.find((c) => c.code === code)
  const awaiting = sheets.filter((s) => s.status === 'NOT_SUBMITTED')

  const nudge = (code) => {
    const course = courseFor(code)
    push({
      variant: 'nudge',
      title: `Nudge sent to ${lecturerName(course.lecturerId)}`,
      body: `Reminder to submit / correct ${code}.`,
    })
  }

  const inPipeline =
    broadsheet.status === STATUS.IN_REVIEW || broadsheet.status === STATUS.PUBLISHED

  return (
    <div className="space-y-6">
      {/* Scope + progress */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
              Departmental Broadsheet
            </p>
            <h1 className="mt-1 text-xl font-bold text-slate-900">
              {state.department.name} · {state.classSet.level}
            </h1>
            <p className="text-sm text-slate-500">
              {state.classSet.semester} {state.classSet.session}
            </p>
          </div>
          <ProgressSummary summary={summary} />
        </div>

        <ProgressBar summary={summary} />
      </div>

      {/* Awaiting banner */}
      {awaiting.length > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-800">
              Awaiting {awaiting.length} lecturer{awaiting.length > 1 ? 's' : ''}
            </p>
            <p className="text-sm text-amber-700">
              {awaiting
                .map((s) => `${lecturerName(courseFor(s.courseCode).lecturerId)} — ${s.courseCode}`)
                .join(' · ')}
            </p>
          </div>
        </div>
      )}

      {/* Course grid */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <h2 className="text-sm font-semibold text-slate-700">
            Course score sheets ({sheets.length})
          </h2>
          <span className="text-xs text-slate-400">
            Sorted by intake state — problems first
          </span>
        </div>
        <ul className="divide-y divide-slate-100">
          {[...sheets]
            .sort((a, b) => stateRank(a.status) - stateRank(b.status))
            .map((sheet) => {
              const course = courseFor(sheet.courseCode)
              return (
                <li
                  key={sheet.courseCode}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <IntakeChip status={sheet.status} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {sheet.courseCode} · {course.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {lecturerName(course.lecturerId)} · {course.units} units
                      </p>
                      {sheet.status === 'FLAGGED' && (
                        <ul className="mt-1.5 space-y-1">
                          {sheet.flags.map((f) => (
                            <li
                              key={f.id}
                              className="flex items-center gap-1.5 text-xs text-amber-700"
                            >
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                              {f.label}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {(sheet.status === 'FLAGGED' || sheet.status === 'NOT_SUBMITTED') && (
                    <button
                      onClick={() => nudge(sheet.courseCode)}
                      className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 sm:self-center"
                    >
                      <BellRing className="h-3.5 w-3.5" />
                      Nudge lecturer
                    </button>
                  )}
                </li>
              )
            })}
        </ul>
      </div>

      {/* The gate */}
      <SubmitGate
        summary={summary}
        broadsheet={broadsheet}
        inPipeline={inPipeline}
        firstTier={university.approvalChain[0]}
        onSubmit={() => dispatch({ type: ACTIONS.SUBMIT_BROADSHEET })}
        goToStatus={() => dispatch({ type: ACTIONS.SET_SCREEN, screen: 'status' })}
      />
    </div>
  )
}

function ProgressSummary({ summary }) {
  return (
    <div className="flex items-center gap-4">
      <Stat value={`${summary.clean}/${summary.total}`} label="clean" tone="emerald" />
      <Stat value={summary.flagged} label="flagged" tone="amber" />
      <Stat value={summary.awaiting} label="awaiting" tone="slate" />
    </div>
  )
}

function Stat({ value, label, tone }) {
  const colors = {
    emerald: 'text-emerald-600',
    amber: 'text-amber-600',
    slate: 'text-slate-500',
  }
  return (
    <div className="text-center">
      <p className={`text-2xl font-bold tabular-nums ${colors[tone]}`}>{value}</p>
      <p className="text-[11px] uppercase tracking-wide text-slate-400">{label}</p>
    </div>
  )
}

function ProgressBar({ summary }) {
  const pct = (n) => `${(n / summary.total) * 100}%`
  return (
    <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
      <div className="bg-emerald-500" style={{ width: pct(summary.clean) }} />
      <div className="bg-amber-400" style={{ width: pct(summary.flagged) }} />
      <div className="bg-slate-300" style={{ width: pct(summary.awaiting) }} />
    </div>
  )
}

function SubmitGate({ summary, broadsheet, inPipeline, firstTier, onSubmit, goToStatus }) {
  if (inPipeline) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-6 w-6 text-emerald-600" />
          <div>
            <p className="text-sm font-semibold text-emerald-800">
              Broadsheet submitted — now in the approval pipeline
            </p>
            <p className="text-sm text-emerald-700">
              It has left collation and is travelling the approval chain.
            </p>
          </div>
        </div>
        <button
          onClick={goToStatus}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          View status <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    )
  }

  const ready = broadsheet.status === STATUS.READY
  const blockers = []
  if (summary.flagged > 0)
    blockers.push(`${summary.flagged} sheet${summary.flagged > 1 ? 's' : ''} flagged`)
  if (summary.awaiting > 0)
    blockers.push(`${summary.awaiting} not submitted`)

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">
            Submit broadsheet to {firstTier}
          </h3>
          {ready ? (
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
              All {summary.total} sheets clean — the gate is open.
            </p>
          ) : (
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-amber-600">
              <AlertTriangle className="h-4 w-4" />
              Blocked: {blockers.join(', ')}. The chain can’t start until every sheet is clean.
            </p>
          )}
        </div>
        <button
          disabled={!ready}
          onClick={onSubmit}
          className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition ${
            ready
              ? 'bg-brand-600 text-white shadow-sm hover:bg-brand-700'
              : 'cursor-not-allowed bg-slate-100 text-slate-400'
          }`}
        >
          <Send className="h-4 w-4" />
          Submit to {firstTier}
        </button>
      </div>
    </div>
  )
}

// Ordering: flagged first, then awaiting, then clean.
function stateRank(status) {
  return { FLAGGED: 0, NOT_SUBMITTED: 1, VALIDATED: 2 }[status] ?? 3
}
