import { useRef, useState } from 'react'
import {
  Upload,
  CheckCircle2,
  XCircle,
  Loader2,
  FileSpreadsheet,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { useToast } from '../components/Toasts.jsx'
import { IntakeChip } from '../components/chips.jsx'
import { VALIDATION_CHECKS, isOnRoster } from '../data/seed.js'

export default function UploadValidation() {
  const { state, activePersona } = useStore()
  const { broadsheet, courses } = state

  const myCourses = courses.filter((c) => c.lecturerId === activePersona.lecturerId)

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Lecturer intake
        </p>
        <h1 className="mt-1 text-xl font-bold text-slate-900">
          Upload &amp; validate your score sheet
        </h1>
        <p className="text-sm text-slate-500">
          Upload a completed score sheet — the system standardises it, runs validation
          and routes it into the departmental broadsheet.
        </p>
      </div>

      {myCourses.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          This persona has no courses to submit. Switch to a lecturer persona.
        </div>
      )}

      {myCourses.map((course) => {
        const sheet = broadsheet.courseSheets.find((s) => s.courseCode === course.code)
        return <CourseUploadCard key={course.code} course={course} sheet={sheet} />
      })}
    </div>
  )
}

function CourseUploadCard({ course, sheet }) {
  const { dispatch, ACTIONS, state } = useStore()
  const { push } = useToast()
  const inputRef = useRef(null)
  const [validating, setValidating] = useState(false)

  const failedChecks = new Set(sheet.flags.flatMap((f) => f.checks))

  const nameFor = (matricNo) => {
    const rostered = state.students.find((s) => s.matricNo === matricNo)
    if (rostered) return rostered.name
    const row = sheet.rows.find((r) => r.matricNo === matricNo)
    return row?.name ?? 'Unknown'
  }

  const runUpload = (kind) => {
    setValidating(true)
    setTimeout(() => {
      setValidating(false)
      if (kind === 'fresh') {
        dispatch({ type: ACTIONS.UPLOAD_SHEET, courseCode: course.code })
        push({ title: `${course.code} validated`, body: 'Score sheet passed all checks.' })
      } else {
        dispatch({ type: ACTIONS.REUPLOAD_CLEAN, courseCode: course.code })
        push({ title: `${course.code} corrected`, body: 'All flags cleared — sheet is clean.' })
      }
    }, 850)
  }

  const onPick = (kind) => (e) => {
    // The file itself is ignored in this demo — any selection triggers the
    // pre-seeded validation result.
    e.target.value = ''
    runUpload(kind)
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Card header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">
              {course.code} · {course.title}
            </p>
            <p className="text-xs text-slate-500">
              {state.classSet.label} · {course.units} units
            </p>
          </div>
        </div>
        <IntakeChip status={sheet.status} />
      </div>

      <div className="p-5">
        {validating ? (
          <Validating />
        ) : sheet.status === 'NOT_SUBMITTED' ? (
          <NotSubmitted inputRef={inputRef} onPick={onPick('fresh')} />
        ) : (
          <>
            <StatusBanner status={sheet.status} flags={sheet.flags} />
            <Checklist failedChecks={failedChecks} />
            {sheet.status === 'FLAGGED' && (
              <FlagDetails flags={sheet.flags} nameFor={nameFor} />
            )}
            {sheet.status === 'FLAGGED' && (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <input
                  ref={inputRef}
                  type="file"
                  className="hidden"
                  onChange={onPick('reupload')}
                />
                <button
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
                >
                  <RefreshCw className="h-4 w-4" />
                  Re-upload corrected sheet
                </button>
                <span className="text-xs text-slate-400">
                  Loads the corrected version and re-runs validation.
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function Validating() {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-slate-50 px-4 py-6 text-slate-600">
      <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
      <span className="text-sm font-medium">Standardising and validating score sheet…</span>
    </div>
  )
}

function NotSubmitted({ inputRef, onPick }) {
  return (
    <div className="rounded-lg border-2 border-dashed border-slate-200 bg-slate-50/60 px-6 py-8 text-center">
      <Upload className="mx-auto h-8 w-8 text-slate-400" />
      <p className="mt-3 text-sm font-semibold text-slate-700">No sheet uploaded yet</p>
      <p className="mt-1 text-xs text-slate-500">
        Upload your completed score sheet (.xlsx / .csv). Contents are simulated for this demo.
      </p>
      <input ref={inputRef} type="file" className="hidden" onChange={onPick} />
      <button
        onClick={() => inputRef.current?.click()}
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
      >
        <Upload className="h-4 w-4" />
        Upload score sheet
      </button>
    </div>
  )
}

function StatusBanner({ status, flags }) {
  if (status === 'VALIDATED') {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
        <p className="text-sm font-semibold text-emerald-800">
          Validated — this sheet is clean and counted in the broadsheet.
        </p>
      </div>
    )
  }
  const count = flags.length
  return (
    <div className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
      <XCircle className="h-5 w-5 text-amber-600" />
      <p className="text-sm font-semibold text-amber-800">
        {count} issue{count > 1 ? 's' : ''} found — sheet returned for correction.
      </p>
    </div>
  )
}

function Checklist({ failedChecks }) {
  return (
    <div className="mt-4">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
        <ShieldCheck className="h-3.5 w-3.5" />
        Validation checks
      </p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {VALIDATION_CHECKS.map((check) => {
          const failed = failedChecks.has(check.id)
          return (
            <li
              key={check.id}
              className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${
                failed
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-slate-100 bg-slate-50 text-slate-600'
              }`}
            >
              {failed ? (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              )}
              <span>{check.label}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function FlagDetails({ flags, nameFor }) {
  return (
    <div className="mt-4 space-y-3">
      {flags.map((flag) => (
        <div key={flag.id} className="rounded-lg border border-amber-200 bg-amber-50/60 p-4">
          <p className="text-sm font-semibold text-amber-800">{flag.label}</p>
          <p className="mt-0.5 text-xs text-amber-700">{flag.detail}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {flag.students.map((matricNo) => (
              <span
                key={matricNo}
                className="inline-flex items-center gap-1.5 rounded-md bg-white px-2 py-1 text-xs ring-1 ring-amber-200"
              >
                <span className="font-mono text-[11px] text-slate-600">{matricNo}</span>
                <span className="text-slate-500">{nameFor(matricNo)}</span>
                {!isOnRoster(matricNo) && (
                  <span className="rounded bg-rose-100 px-1 text-[10px] font-semibold text-rose-600">
                    not registered
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
