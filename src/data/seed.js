// ---------------------------------------------------------------------------
// Seed fixtures for the LearnHarmony Results Routing mockup.
//
// Everything here is deterministic and in-memory. There is no backend, no file
// parsing and no real computation — scores are generated once at module load
// from a fixed formula so the demo looks identical on every refresh.
// ---------------------------------------------------------------------------

export const university = {
  name: 'Federal University of Technology, Akure',
  shortName: 'FUTA',
  // THE config that drives the routing engine. Change this array and the whole
  // approval pipeline (stepper, queues, review actions) re-shapes itself.
  approvalChain: ['Department Board', 'Faculty Board', 'Senate'],
}

export const department = { id: 'csc', name: 'Computer Science', faculty: 'Faculty of Computing' }

export const classSet = {
  id: '300L-CSC-2024-1',
  level: '300 Level',
  programme: 'Computer Science',
  session: '2024/2025',
  semester: 'First Semester',
  label: '300 Level Computer Science · First Semester 2024/2025',
}

// --- Lecturers -------------------------------------------------------------
export const lecturers = [
  { id: 'lec_musa', name: 'Dr. A. Musa', role: 'Lecturer' },
  { id: 'lec_bello', name: 'Prof. J. Bello', role: 'Lecturer' },
  { id: 'lec_okafor', name: 'Dr. C. Okafor', role: 'Lecturer' },
  { id: 'lec_eze', name: 'Dr. F. Eze', role: 'Lecturer' },
  { id: 'lec_adeyemi', name: 'Mr. K. Adeyemi', role: 'Lecturer' },
  { id: 'lec_ade', name: 'Dr. B. Ade', role: 'Lecturer' },
  { id: 'lec_uche', name: 'Dr. G. Uche', role: 'Lecturer' },
  { id: 'lec_danladi', name: 'Prof. H. Danladi', role: 'Lecturer' },
  { id: 'lec_obi', name: 'Dr. L. Obi', role: 'Lecturer' },
  { id: 'lec_yakubu', name: 'Dr. S. Yakubu', role: 'Lecturer' },
  { id: 'lec_ojo', name: 'Mrs. R. Ojo', role: 'Lecturer' },
  { id: 'lec_bassey', name: 'Dr. T. Bassey', role: 'Lecturer' },
]

const lecturerName = (id) => lecturers.find((l) => l.id === id)?.name ?? id
export { lecturerName }

// --- Courses ---------------------------------------------------------------
export const courses = [
  { code: 'CSC 301', title: 'Data Structures & Algorithms', lecturerId: 'lec_musa', units: 3 },
  { code: 'CSC 303', title: 'Operating Systems', lecturerId: 'lec_bello', units: 3 },
  { code: 'CSC 305', title: 'Database Management Systems', lecturerId: 'lec_okafor', units: 3 },
  { code: 'CSC 307', title: 'Computer Architecture', lecturerId: 'lec_eze', units: 2 },
  { code: 'CSC 309', title: 'Web Application Development', lecturerId: 'lec_adeyemi', units: 3 },
  { code: 'CSC 311', title: 'Artificial Intelligence', lecturerId: 'lec_ade', units: 3 },
  { code: 'CSC 313', title: 'Software Engineering', lecturerId: 'lec_uche', units: 3 },
  { code: 'CSC 315', title: 'Compiler Construction', lecturerId: 'lec_danladi', units: 2 },
  { code: 'CSC 317', title: 'Computer Networks', lecturerId: 'lec_obi', units: 3 },
  { code: 'MTH 301', title: 'Numerical Analysis', lecturerId: 'lec_yakubu', units: 2 },
  { code: 'GST 301', title: 'Entrepreneurship', lecturerId: 'lec_ojo', units: 2 },
  { code: 'CSC 319', title: 'Theory of Computation', lecturerId: 'lec_bassey', units: 3 },
]

// --- Students (roster of 35) ----------------------------------------------
const studentNames = [
  'Adebayo Ogunleye',
  'Chinwe Okoro',
  'Ibrahim Sani',
  'Ngozi Eze',
  'Emeka Nwankwo',
  'Fatima Bello',
  'Oluwaseun Adeyemi',
  'Amaka Obi',
  'Yusuf Abdullahi',
  'Blessing Okon',
  'Tunde Bakare',
  'Zainab Yusuf',
  'Chukwuemeka Nnaji',
  'Halima Mohammed',
  'Segun Afolabi',
  'Ifeoma Okeke',
  'Musa Danjuma',
  'Grace Etim',
  'Kelechi Nwosu',
  'Aisha Garba',
  'Damilola Balogun',
  'Uchechi Anyanwu',
  'Nasir Aliyu',
  'Peace Udoh',
  'Babatunde Fashola',
  'Rukayat Lawal',
  'Obinna Chukwu',
  'Hauwa Idris',
  'Femi Ojo',
  'Chidinma Eze',
  'Sadiq Umar',
  'Titilayo Adeyinka',
  'Ekene Okafor',
  'Maryam Suleiman',
  'Gbenga Ayoola',
]

const pad = (n) => String(n).padStart(4, '0')

export const students = studentNames.map((name, i) => ({
  matricNo: `CSC/21/${pad(i + 1)}`,
  name,
}))

const rosterMatrics = new Set(students.map((s) => s.matricNo))
export const isOnRoster = (matricNo) => rosterMatrics.has(matricNo)

// --- Grade banding ---------------------------------------------------------
export function gradeFor(total) {
  if (total == null) return null
  if (total >= 70) return 'A'
  if (total >= 60) return 'B'
  if (total >= 50) return 'C'
  if (total >= 45) return 'D'
  if (total >= 40) return 'E'
  return 'F'
}

// Deterministic pseudo-random score per (student index, course index). Static
// for the life of the demo — never recomputed, never "real".
function scoreFor(studentIdx, courseIdx) {
  const seed = (studentIdx * 37 + courseIdx * 101 + 13) * 2654435761
  const r = (seed >>> 8) % 55 // 0..54
  const total = 42 + r // 42..96
  const ca = Math.min(40, Math.round(total * 0.4))
  const exam = total - ca
  return { ca, exam, total, grade: gradeFor(total) }
}

// Build a clean set of rows for a course (one row per rostered student).
function cleanRows(courseIdx) {
  return students.map((s, studentIdx) => {
    const { ca, exam, total, grade } = scoreFor(studentIdx, courseIdx)
    return { matricNo: s.matricNo, name: s.name, ca, exam, total, grade }
  })
}

// ---------------------------------------------------------------------------
// The six validation checks the product advertises. Flags reference these by id
// so the Upload screen can render a full pass/fail checklist.
// ---------------------------------------------------------------------------
export const VALIDATION_CHECKS = [
  { id: 'roster-complete', label: 'Every registered student has a score' },
  { id: 'no-extras', label: 'No unregistered students on the sheet' },
  { id: 'arithmetic-range', label: 'CA + Exam = Total, and Total ≤ 100' },
  { id: 'grade-consistency', label: 'Grade matches its score band' },
  { id: 'no-blanks-dupes', label: 'No blank cells or duplicate matric numbers' },
  { id: 'metadata-present', label: 'Course code, session & semester present' },
]

// ---------------------------------------------------------------------------
// Course score sheets. Each carries its CURRENT rows + status, and — for the
// two flagged sheets and the missing one — a `cleanRows` payload that a
// re-upload / upload loads to clear the flags.
// ---------------------------------------------------------------------------
function buildCourseSheets() {
  return courses.map((course, courseIdx) => {
    const clean = cleanRows(courseIdx)

    // CSC 303 — Operating Systems: 3 students missing exam scores.
    if (course.code === 'CSC 303') {
      const missing = ['CSC/21/0007', 'CSC/21/0019', 'CSC/21/0031']
      const rows = clean.map((r) =>
        missing.includes(r.matricNo)
          ? { ...r, exam: null, total: null, grade: null }
          : r,
      )
      return {
        courseCode: course.code,
        status: 'FLAGGED',
        rows,
        cleanRows: clean,
        flags: [
          {
            id: 'csc303-missing',
            checks: ['roster-complete', 'no-blanks-dupes'],
            label: '3 students missing scores',
            detail: 'Exam column is blank for 3 registered students.',
            students: missing,
          },
        ],
      }
    }

    // CSC 311 — Artificial Intelligence: one over-100 total + one stray student.
    if (course.code === 'CSC 311') {
      const strayRow = {
        matricNo: 'CSC/21/0099',
        name: 'Uche Nwodo (not on register)',
        ca: 38,
        exam: 41,
        total: 79,
        grade: 'A',
      }
      const rows = clean.map((r) =>
        r.matricNo === 'CSC/21/0012'
          ? { ...r, ca: 45, exam: 60, total: 105, grade: gradeFor(105) }
          : r,
      )
      rows.splice(12, 0, strayRow) // insert the extra student mid-sheet
      return {
        courseCode: course.code,
        status: 'FLAGGED',
        rows,
        cleanRows: clean,
        flags: [
          {
            id: 'csc311-range',
            checks: ['arithmetic-range'],
            label: '1 score exceeds 100',
            detail: 'CA 45 + Exam 60 = 105, which is above the 100 ceiling.',
            students: ['CSC/21/0012'],
          },
          {
            id: 'csc311-extra',
            checks: ['no-extras'],
            label: '1 student not on course register',
            detail: 'A matric number appears that is not registered for this class set.',
            students: ['CSC/21/0099'],
          },
        ],
      }
    }

    // CSC 305 — Database Management Systems: nothing uploaded yet.
    if (course.code === 'CSC 305') {
      return {
        courseCode: course.code,
        status: 'NOT_SUBMITTED',
        rows: [],
        cleanRows: clean,
        flags: [],
      }
    }

    // Everything else is already validated and clean.
    return {
      courseCode: course.code,
      status: 'VALIDATED',
      rows: clean,
      cleanRows: clean,
      flags: [],
    }
  })
}

// ---------------------------------------------------------------------------
// Personas for the role switcher. Reviewer personas carry a `chainTier` that
// must match an entry in university.approvalChain — that's how the routing
// engine knows which persona can act at which stage.
// ---------------------------------------------------------------------------
export const personas = [
  {
    id: 'p_examofficer',
    name: 'Mrs. Adeyemi',
    role: 'Exam Officer',
    kind: 'exam_officer',
    context: 'Computer Science',
    home: 'dashboard',
  },
  {
    id: 'p_bello',
    name: 'Prof. J. Bello',
    role: 'Lecturer',
    kind: 'lecturer',
    lecturerId: 'lec_bello',
    context: 'CSC 303 · Operating Systems',
    home: 'upload',
  },
  {
    id: 'p_ade',
    name: 'Dr. B. Ade',
    role: 'Lecturer',
    kind: 'lecturer',
    lecturerId: 'lec_ade',
    context: 'CSC 311 · Artificial Intelligence',
    home: 'upload',
  },
  {
    id: 'p_okafor',
    name: 'Dr. C. Okafor',
    role: 'Lecturer',
    kind: 'lecturer',
    lecturerId: 'lec_okafor',
    context: 'CSC 305 · Database Management Systems',
    home: 'upload',
  },
  {
    id: 'p_nwosu',
    name: 'Dr. Nwosu',
    role: 'Department Board',
    kind: 'reviewer',
    chainTier: 'Department Board',
    context: 'Head of Department',
    home: 'queue',
  },
  {
    id: 'p_ibrahim',
    name: 'Prof. Ibrahim',
    role: 'Faculty Board',
    kind: 'reviewer',
    chainTier: 'Faculty Board',
    context: 'Dean of Computing',
    home: 'queue',
  },
  {
    id: 'p_senate',
    name: 'Senate Secretariat',
    role: 'Senate',
    kind: 'reviewer',
    chainTier: 'Senate',
    context: 'Central Senate',
    home: 'queue',
  },
]

// A few historical intake stamps so the audit log looks alive from the start.
function seedAudit(courseSheets) {
  const entries = []
  const baseDay = new Date('2025-01-12T09:00:00Z').getTime()
  const dayMs = 24 * 60 * 60 * 1000

  entries.push({
    id: 'a_created',
    timestamp: baseDay,
    actorName: 'System',
    role: 'System',
    fromStatus: '—',
    toStatus: 'Collation',
    action: 'Broadsheet opened for collation',
    scope: 'broadsheet',
  })

  courseSheets
    .filter((s) => s.status === 'VALIDATED')
    .forEach((sheet, i) => {
      const course = courses.find((c) => c.code === sheet.courseCode)
      entries.push({
        id: `a_intake_${sheet.courseCode.replace(/\s/g, '')}`,
        timestamp: baseDay + (i + 1) * dayMs * 0.35,
        actorName: lecturerName(course.lecturerId),
        role: 'Lecturer',
        fromStatus: 'Not submitted',
        toStatus: 'Validated',
        action: `Uploaded & validated ${sheet.courseCode}`,
        scope: 'intake',
        courseCode: sheet.courseCode,
      })
    })

  return entries.sort((a, b) => a.timestamp - b.timestamp)
}

// ---------------------------------------------------------------------------
// The full initial state produced fresh on load and on every "Reset Demo".
// ---------------------------------------------------------------------------
export function buildInitialState() {
  const courseSheets = buildCourseSheets()
  return {
    university,
    department,
    classSet,
    courses,
    students,
    lecturers,
    personas,
    activePersonaId: 'p_examofficer',
    screen: 'dashboard',
    broadsheet: {
      scope: classSet.label,
      // COLLATING | READY_TO_SUBMIT | IN_REVIEW | PUBLISHED
      status: 'COLLATING',
      stageIndex: null, // index into approvalChain while IN_REVIEW
      stageEnteredAt: null,
      courseSheets,
    },
    audit: seedAudit(courseSheets),
  }
}
