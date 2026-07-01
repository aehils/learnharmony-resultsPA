import { useMemo } from 'react'

// Read-only collated broadsheet: students down the side, courses across the top,
// grade in each cell. This is the object that travels the approval chain.
export default function BroadsheetTable({ students, courses, courseSheets }) {
  const lookup = useMemo(() => {
    const map = {}
    courseSheets.forEach((sheet) => {
      map[sheet.courseCode] = {}
      sheet.rows.forEach((r) => {
        map[sheet.courseCode][r.matricNo] = r
      })
    })
    return map
  }, [courseSheets])

  return (
    <div className="scroll-slim overflow-auto rounded-lg border border-slate-200">
      <table className="min-w-full border-collapse text-xs">
        <thead>
          <tr className="bg-slate-50">
            <th className="sticky left-0 z-10 border-b border-r border-slate-200 bg-slate-50 px-3 py-2 text-left font-semibold text-slate-500">
              Matric No
            </th>
            <th className="border-b border-r border-slate-200 px-3 py-2 text-left font-semibold text-slate-500">
              Student
            </th>
            {courses.map((c) => (
              <th
                key={c.code}
                className="border-b border-slate-200 px-2 py-2 text-center font-semibold text-slate-500"
                title={c.title}
              >
                {c.code.replace(' ', ' ')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.map((s, i) => (
            <tr key={s.matricNo} className={i % 2 ? 'bg-slate-50/40' : 'bg-white'}>
              <td className="sticky left-0 z-10 border-r border-slate-200 bg-inherit px-3 py-1.5 font-mono text-[11px] text-slate-600">
                {s.matricNo}
              </td>
              <td className="border-r border-slate-100 px-3 py-1.5 text-slate-700">
                {s.name}
              </td>
              {courses.map((c) => {
                const row = lookup[c.code]?.[s.matricNo]
                return (
                  <td key={c.code} className="px-2 py-1.5 text-center">
                    {row ? (
                      <span className="inline-flex items-baseline gap-1">
                        <span className={`font-semibold ${gradeColor(row.grade)}`}>
                          {row.grade}
                        </span>
                        <span className="text-[10px] text-slate-400 tabular-nums">
                          {row.total}
                        </span>
                      </span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function gradeColor(grade) {
  if (grade === 'A' || grade === 'B') return 'text-emerald-600'
  if (grade === 'C' || grade === 'D') return 'text-amber-600'
  if (grade === 'E') return 'text-orange-600'
  if (grade === 'F') return 'text-rose-600'
  return 'text-slate-500'
}
