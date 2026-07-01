# LearnHarmony · Results Routing

An interactive, **frontend-only mockup** of a university **results collation and
approval-routing** system for Nigerian universities. It is a sales / validation
prototype — there is **no backend, database, real auth, real file parsing or real
notifications**. Everything runs in the browser on seeded, in-memory data and
resets on refresh (or via **Reset Demo**).

The mockup exists to show two things convincingly:

1. **The collation bottleneck removed** — an exam officer sees, at a glance,
   which lecturers are in, which are flagged, and who they're still waiting on.
2. **The routing engine** — a collated departmental broadsheet travelling a
   **configurable** approval chain (Department Board → Faculty Board → Senate →
   Published) with a stamped audit trail and return-with-reason loops.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build && npm run preview   # production build preview
```

Stack: **React + Vite + Tailwind CSS**, `lucide-react` for icons. State lives in
a React **context + reducer** (`src/store/`). No persistence — in-memory only.

## Demo script (the acceptance path)

Use the **Role Switcher** (top-right) to move between personas.

1. **Mrs. Adeyemi — Exam Officer** → Collation Dashboard opens on **9 clean, 2
   flagged (CSC 303, CSC 311), 1 awaiting (CSC 305)**. The *Submit* button is
   disabled with helper text explaining exactly what's blocking it.
2. **Prof. J. Bello (CSC 303)** → see the *3 students missing scores* flag →
   **Re-upload corrected sheet** → flags clear, sheet turns Clean.
3. **Dr. B. Ade (CSC 311)** → see the *score over 100* + *student not on
   register* flags → **Re-upload** → clears.
4. **Dr. C. Okafor (CSC 305)** → **Upload score sheet** → validates clean.
5. Back to **Exam Officer** → dashboard is now **12/12 clean** → **Submit to
   Department Board** enables → click → broadsheet enters review.
6. **Dr. Nwosu — Department Board** → open queue → review → **Approve**.
7. **Prof. Ibrahim — Faculty Board** → **Return with reason** (demo the loop) →
   back to Department Board → **Approve** again → back to Faculty → **Approve**.
8. **Senate Secretariat** → **Ratify & Publish**.
9. Open **Status Tracker** and **Audit Log** → the full stamped history,
   including the return and its reason, is visible.

> The upload steps open a real file picker — the file **contents are ignored**;
> any selection triggers the pre-seeded validation result.

## How the routing is config-driven

The entire pipeline is derived from one array —
`university.approvalChain` in `src/data/seed.js`:

```js
approvalChain: ['Department Board', 'Faculty Board', 'Senate']
```

`src/lib/routing.js` builds the stepper, the per-role approval queues, and the
review actions (Approve vs. Ratify, and where a return lands) from that list.
Re-order it, add a tier (e.g. a *Provost* stage) or remove one, and every screen
re-shapes to match — no other code changes. The **Config** screen surfaces this
to a buyer.

## State model

**Layer A — course intake** (per score sheet):

```
NOT_SUBMITTED → (upload) → VALIDATED
                        ↘ FLAGGED → (re-upload clean) → VALIDATED
```

**Layer B — broadsheet routing** (one broadsheet per class set):

```
COLLATING → READY_TO_SUBMIT → [approval chain…] → PUBLISHED
```

`COLLATING → READY_TO_SUBMIT` is automatic the moment every course sheet is
validated — that gate is the whole point. Each forward step is an actor action;
each tier can **Return with reason** (a non-empty comment is required), which
moves the broadsheet back one stage. Every transition writes an audit entry.

## Project layout

```
src/
  data/seed.js          # deterministic fixtures: courses, roster, sheets, personas, config
  store/
    reducer.js          # the two-layer state machine — every transition audited
    StoreContext.jsx    # context + reducer provider
  lib/
    routing.js          # config-driven pipeline / stage / action helpers
    format.js           # date & relative-duration formatting
    nav.js              # per-persona screen registry
  components/           # TopBar, NavTabs, Toasts, chips, BroadsheetTable
  screens/
    CollationDashboard.jsx   # exam officer — the gate
    UploadValidation.jsx     # lecturer — upload + validation checklist
    ApprovalQueue.jsx        # reusable, config-driven review core
    StatusTracker.jsx        # horizontal stepper + returns
    AuditLog.jsx             # full transition history
    ConfigPeek.jsx           # the approval chain, made visible
```

## The seeded scenario

**300 Level Computer Science · First Semester 2024/2025** — 12 courses, a roster
of 35 students, opening on **9 clean · 2 flagged · 1 awaiting**. Anomalies are
deterministic so a re-upload visibly clears them:

- **CSC 303** — 3 students with blank exam scores.
- **CSC 311** — one total of 105 (over 100) and one student not on the register.
- **CSC 305** — no sheet uploaded yet (the missing lecturer).

## Out of scope

Real auth, GPA/CGPA computation, real file parsing, real notifications, a
student-facing portal, transcripts, bulk import/integration, and multi-department
or multi-semester runs are intentionally **not** built — this is one class set,
end to end.
