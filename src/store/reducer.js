import { buildInitialState } from '../data/seed.js'
import { STATUS, allValidated } from '../lib/routing.js'

// ---------------------------------------------------------------------------
// The single reducer that runs the whole mockup. Every routing / intake
// transition is expressed here, and every one of them writes an AuditEntry.
// ---------------------------------------------------------------------------

export const ACTIONS = {
  SET_PERSONA: 'SET_PERSONA',
  SET_SCREEN: 'SET_SCREEN',
  UPLOAD_SHEET: 'UPLOAD_SHEET', // fresh upload of a NOT_SUBMITTED sheet
  REUPLOAD_CLEAN: 'REUPLOAD_CLEAN', // corrected re-upload of a FLAGGED sheet
  SUBMIT_BROADSHEET: 'SUBMIT_BROADSHEET',
  APPROVE: 'APPROVE',
  RETURN: 'RETURN',
  RESET: 'RESET',
}

let auditSeq = 0
function makeAudit(entry) {
  auditSeq += 1
  return {
    id: `run_${Date.now()}_${auditSeq}`,
    timestamp: Date.now(),
    ...entry,
  }
}

const activePersona = (state) =>
  state.personas.find((p) => p.id === state.activePersonaId)

// After any intake change, flip COLLATING -> READY_TO_SUBMIT the moment every
// sheet is validated (this is the "automatic" transition in the brief).
function reconcileReadiness(state, extraAudit = []) {
  const { broadsheet } = state
  const audit = [...state.audit, ...extraAudit]
  if (broadsheet.status === STATUS.COLLATING && allValidated(broadsheet.courseSheets)) {
    return {
      ...state,
      broadsheet: { ...broadsheet, status: STATUS.READY },
      audit: [
        ...audit,
        makeAudit({
          actorName: 'System',
          role: 'System',
          fromStatus: 'Collation',
          toStatus: 'Ready to submit',
          action: 'All 12 course sheets validated — broadsheet ready to submit',
          scope: 'broadsheet',
        }),
      ],
    }
  }
  return { ...state, audit }
}

function updateSheet(state, courseCode, patch, auditEntry) {
  const courseSheets = state.broadsheet.courseSheets.map((s) =>
    s.courseCode === courseCode ? { ...s, ...patch } : s,
  )
  const next = {
    ...state,
    broadsheet: { ...state.broadsheet, courseSheets },
  }
  return reconcileReadiness(next, [makeAudit(auditEntry)])
}

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_PERSONA: {
      const persona = state.personas.find((p) => p.id === action.personaId)
      if (!persona) return state
      return { ...state, activePersonaId: persona.id, screen: persona.home }
    }

    case ACTIONS.SET_SCREEN:
      return { ...state, screen: action.screen }

    case ACTIONS.UPLOAD_SHEET: {
      const persona = activePersona(state)
      const sheet = state.broadsheet.courseSheets.find(
        (s) => s.courseCode === action.courseCode,
      )
      if (!sheet || sheet.status !== 'NOT_SUBMITTED') return state
      return updateSheet(
        state,
        action.courseCode,
        { status: 'VALIDATED', rows: sheet.cleanRows, flags: [] },
        {
          actorName: persona?.name ?? 'Lecturer',
          role: 'Lecturer',
          fromStatus: 'Not submitted',
          toStatus: 'Validated',
          action: `Uploaded ${action.courseCode} — passed validation`,
          scope: 'intake',
          courseCode: action.courseCode,
        },
      )
    }

    case ACTIONS.REUPLOAD_CLEAN: {
      const persona = activePersona(state)
      const sheet = state.broadsheet.courseSheets.find(
        (s) => s.courseCode === action.courseCode,
      )
      if (!sheet || sheet.status !== 'FLAGGED') return state
      return updateSheet(
        state,
        action.courseCode,
        { status: 'VALIDATED', rows: sheet.cleanRows, flags: [] },
        {
          actorName: persona?.name ?? 'Lecturer',
          role: 'Lecturer',
          fromStatus: 'Flagged',
          toStatus: 'Validated',
          action: `Re-uploaded corrected ${action.courseCode} — flags cleared`,
          scope: 'intake',
          courseCode: action.courseCode,
        },
      )
    }

    case ACTIONS.SUBMIT_BROADSHEET: {
      const persona = activePersona(state)
      const { broadsheet, university } = state
      if (broadsheet.status !== STATUS.READY) return state
      const target = university.approvalChain[0]
      return {
        ...state,
        broadsheet: {
          ...broadsheet,
          status: STATUS.IN_REVIEW,
          stageIndex: 0,
          stageEnteredAt: Date.now(),
        },
        audit: [
          ...state.audit,
          makeAudit({
            actorName: persona?.name ?? 'Exam Officer',
            role: 'Exam Officer',
            fromStatus: 'Collation',
            toStatus: target,
            action: `Submitted broadsheet to ${target}`,
            scope: 'broadsheet',
          }),
        ],
      }
    }

    case ACTIONS.APPROVE: {
      const persona = activePersona(state)
      const { broadsheet, university } = state
      if (broadsheet.status !== STATUS.IN_REVIEW) return state
      const chain = university.approvalChain
      const i = broadsheet.stageIndex
      const isLast = i === chain.length - 1

      if (isLast) {
        return {
          ...state,
          broadsheet: {
            ...broadsheet,
            status: STATUS.PUBLISHED,
            stageIndex: null,
            stageEnteredAt: Date.now(),
          },
          audit: [
            ...state.audit,
            makeAudit({
              actorName: persona?.name ?? chain[i],
              role: chain[i],
              fromStatus: chain[i],
              toStatus: 'Published',
              action: 'Ratified and published results',
              scope: 'broadsheet',
            }),
          ],
        }
      }

      return {
        ...state,
        broadsheet: {
          ...broadsheet,
          stageIndex: i + 1,
          stageEnteredAt: Date.now(),
        },
        audit: [
          ...state.audit,
          makeAudit({
            actorName: persona?.name ?? chain[i],
            role: chain[i],
            fromStatus: chain[i],
            toStatus: chain[i + 1],
            action: `Approved — advanced to ${chain[i + 1]}`,
            scope: 'broadsheet',
          }),
        ],
      }
    }

    case ACTIONS.RETURN: {
      const persona = activePersona(state)
      const { broadsheet, university } = state
      if (broadsheet.status !== STATUS.IN_REVIEW) return state
      const comment = (action.comment ?? '').trim()
      if (!comment) return state // returns require a reason
      const chain = university.approvalChain
      const i = broadsheet.stageIndex

      if (i === 0) {
        // Back to collation. reconcileReadiness will re-arm READY_TO_SUBMIT
        // since nothing is flagged.
        const returned = {
          ...state,
          broadsheet: {
            ...broadsheet,
            status: STATUS.COLLATING,
            stageIndex: null,
            stageEnteredAt: Date.now(),
          },
        }
        return reconcileReadiness(returned, [
          makeAudit({
            actorName: persona?.name ?? chain[i],
            role: chain[i],
            fromStatus: chain[i],
            toStatus: 'Collation',
            action: 'Returned to Exam Officer',
            comment,
            scope: 'broadsheet',
          }),
        ])
      }

      return {
        ...state,
        broadsheet: {
          ...broadsheet,
          stageIndex: i - 1,
          stageEnteredAt: Date.now(),
        },
        audit: [
          ...state.audit,
          makeAudit({
            actorName: persona?.name ?? chain[i],
            role: chain[i],
            fromStatus: chain[i],
            toStatus: chain[i - 1],
            action: `Returned to ${chain[i - 1]}`,
            comment,
            scope: 'broadsheet',
          }),
        ],
      }
    }

    case ACTIONS.RESET:
      return buildInitialState()

    default:
      return state
  }
}
