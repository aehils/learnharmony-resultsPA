// ---------------------------------------------------------------------------
// The routing engine. Everything about the approval pipeline is derived from
// the university's `approvalChain` config array — no stage is hard-coded. Add a
// tier to the chain and the stepper, queues and review actions all pick it up.
// ---------------------------------------------------------------------------

export const STATUS = {
  COLLATING: 'COLLATING',
  READY: 'READY_TO_SUBMIT',
  IN_REVIEW: 'IN_REVIEW',
  PUBLISHED: 'PUBLISHED',
}

// Build the ordered, human-facing pipeline for a given approval chain.
// -> [Collation, ...each tier..., Published]
export function buildPipeline(approvalChain) {
  return [
    { id: 'collation', label: 'Collation', kind: 'collation' },
    ...approvalChain.map((tier, i) => ({
      id: `review:${i}`,
      label: tier,
      kind: 'review',
      chainIndex: i,
    })),
    { id: 'published', label: 'Published', kind: 'terminal' },
  ]
}

// The pipeline index (0 = collation) the broadsheet currently sits at.
export function pipelineIndex(broadsheet) {
  switch (broadsheet.status) {
    case STATUS.COLLATING:
    case STATUS.READY:
      return 0
    case STATUS.IN_REVIEW:
      return broadsheet.stageIndex + 1
    case STATUS.PUBLISHED:
      return -1 // terminal — handled specially by the stepper
    default:
      return 0
  }
}

// A short, human label for the broadsheet's current position.
export function currentStageLabel(broadsheet, approvalChain) {
  switch (broadsheet.status) {
    case STATUS.COLLATING:
      return 'Collation'
    case STATUS.READY:
      return 'Ready to submit'
    case STATUS.IN_REVIEW:
      return approvalChain[broadsheet.stageIndex]
    case STATUS.PUBLISHED:
      return 'Published'
    default:
      return 'Collation'
  }
}

// Is this reviewer persona the one who can act on the broadsheet right now?
export function personaCanAct(persona, broadsheet, approvalChain) {
  if (!persona || persona.kind !== 'reviewer') return false
  if (broadsheet.status !== STATUS.IN_REVIEW) return false
  return approvalChain[broadsheet.stageIndex] === persona.chainTier
}

// What the "advance" action is called at a given tier. The final tier ratifies
// & publishes; every earlier tier approves.
export function forwardActionLabel(stageIndex, approvalChain) {
  const isLast = stageIndex === approvalChain.length - 1
  return isLast ? 'Ratify & Publish' : 'Approve'
}

// Where an approval sends the broadsheet next (for helper copy).
export function forwardTargetLabel(stageIndex, approvalChain) {
  const isLast = stageIndex === approvalChain.length - 1
  return isLast ? 'Published' : approvalChain[stageIndex + 1]
}

// Where a "return with reason" sends the broadsheet (one stage back).
export function returnTargetLabel(stageIndex, approvalChain) {
  return stageIndex === 0 ? 'Collation' : approvalChain[stageIndex - 1]
}

// --- Course-intake helpers -------------------------------------------------
export function intakeSummary(courseSheets) {
  const clean = courseSheets.filter((s) => s.status === 'VALIDATED').length
  const flagged = courseSheets.filter((s) => s.status === 'FLAGGED').length
  const awaiting = courseSheets.filter((s) => s.status === 'NOT_SUBMITTED').length
  return { clean, flagged, awaiting, total: courseSheets.length }
}

export function allValidated(courseSheets) {
  return courseSheets.every((s) => s.status === 'VALIDATED')
}
