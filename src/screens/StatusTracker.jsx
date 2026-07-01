import {
  Check,
  Circle,
  Loader2,
  CornerUpLeft,
  PartyPopper,
} from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { formatDateTime, relativeDuration } from '../lib/format.js'
import { STATUS, buildPipeline, pipelineIndex } from '../lib/routing.js'

export default function StatusTracker() {
  const { state } = useStore()
  const { broadsheet, university, audit } = state
  const chain = university.approvalChain
  const pipeline = buildPipeline(chain)
  const published = broadsheet.status === STATUS.PUBLISHED
  const currentIdx = published ? pipeline.length - 1 : pipelineIndex(broadsheet)

  const routingAudit = audit.filter((a) => a.scope === 'broadsheet')
  const returns = routingAudit.filter((a) => /Returned/.test(a.action))

  // Find the actor+time that moved the broadsheet forward OUT of a stage.
  const stampFor = (stageLabel) => {
    const matches = routingAudit.filter(
      (a) =>
        a.fromStatus === stageLabel &&
        /^(Approved|Submitted|Ratified)/.test(a.action),
    )
    return matches.length ? matches[matches.length - 1] : null
  }
  const publishStamp = routingAudit.find((a) => a.toStatus === 'Published')

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Status Tracker
        </p>
        <h1 className="mt-1 text-xl font-bold text-slate-900">{broadsheet.scope}</h1>
        <p className="text-sm text-slate-500">
          Live position of the departmental broadsheet along the approval chain.
        </p>
      </div>

      {/* Stepper */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-0">
          {pipeline.map((stage, idx) => {
            const status =
              published && stage.kind === 'terminal'
                ? 'done'
                : idx < currentIdx
                  ? 'done'
                  : idx === currentIdx
                    ? 'current'
                    : 'upcoming'
            const stamp =
              stage.kind === 'terminal' ? publishStamp : stampFor(stage.label)
            const isLast = idx === pipeline.length - 1
            return (
              <div key={stage.id} className="flex flex-1 items-start lg:flex-col">
                <div className="flex items-center lg:w-full">
                  <StepNode status={status} terminal={stage.kind === 'terminal'} />
                  {!isLast && <Connector done={idx < currentIdx} />}
                </div>
                <div className="ml-3 pb-2 lg:ml-0 lg:mt-3 lg:pr-4">
                  <p
                    className={`text-sm font-semibold ${
                      status === 'upcoming' ? 'text-slate-400' : 'text-slate-800'
                    }`}
                  >
                    {stage.label}
                  </p>
                  {status === 'current' && !published && (
                    <p className="mt-0.5 text-xs font-medium text-brand-600">
                      {broadsheet.stageEnteredAt
                        ? `Sitting here · ${relativeDuration(broadsheet.stageEnteredAt)}`
                        : 'In progress'}
                    </p>
                  )}
                  {stamp && status === 'done' && (
                    <p className="mt-0.5 text-xs text-slate-500">
                      {stamp.actorName}
                      <br />
                      {formatDateTime(stamp.timestamp)}
                    </p>
                  )}
                  {status === 'upcoming' && (
                    <p className="mt-0.5 text-xs text-slate-400">Pending</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {published && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
            <PartyPopper className="h-5 w-5 text-emerald-600" />
            Results published{publishStamp ? ` · ${formatDateTime(publishStamp.timestamp)}` : ''}.
          </div>
        )}
      </div>

      {/* Returns */}
      {returns.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm">
          <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-amber-700">
            <CornerUpLeft className="h-4 w-4" />
            Returns on this broadsheet ({returns.length})
          </p>
          <ul className="space-y-3">
            {returns.map((r) => (
              <li key={r.id} className="rounded-lg border border-amber-100 bg-amber-50/60 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-amber-800">
                    {r.actorName} ({r.role}) → {r.toStatus}
                  </span>
                  <span className="text-slate-500">{formatDateTime(r.timestamp)}</span>
                </div>
                <p className="mt-1 text-sm italic text-amber-700">“{r.comment}”</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function StepNode({ status, terminal }) {
  const base =
    'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2'
  if (status === 'done')
    return (
      <div className={`${base} border-emerald-500 bg-emerald-500 text-white`}>
        {terminal ? <PartyPopper className="h-4 w-4" /> : <Check className="h-4 w-4" />}
      </div>
    )
  if (status === 'current')
    return (
      <div className={`${base} border-brand-500 bg-brand-50 text-brand-600`}>
        <Loader2 className="h-4 w-4 animate-spin" />
      </div>
    )
  return (
    <div className={`${base} border-slate-200 bg-white text-slate-300`}>
      <Circle className="h-3 w-3" />
    </div>
  )
}

function Connector({ done }) {
  return (
    <div className="mx-1 hidden h-0.5 flex-1 lg:block">
      <div className={`h-full w-full ${done ? 'bg-emerald-400' : 'bg-slate-200'}`} />
    </div>
  )
}
