import { useState, useRef, useEffect } from 'react'
import {
  GraduationCap,
  RotateCcw,
  ChevronDown,
  Check,
  UserCircle2,
} from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { useToast } from './Toasts.jsx'

export default function TopBar() {
  const { state, dispatch, ACTIONS, activePersona } = useStore()
  const { push } = useToast()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const selectPersona = (id) => {
    dispatch({ type: ACTIONS.SET_PERSONA, personaId: id })
    setOpen(false)
  }

  const handleReset = () => {
    dispatch({ type: ACTIONS.RESET })
    push({ title: 'Demo reset', body: 'Seed data restored to its starting state.' })
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-slate-900">LearnHarmony</p>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Results Routing
            </p>
          </div>
          <span className="ml-2 hidden rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500 sm:inline">
            {state.university.shortName}
          </span>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          {/* Role switcher */}
          <div className="relative" ref={ref}>
            <button
              onClick={() => setOpen((o) => !o)}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left transition hover:border-slate-300 hover:bg-slate-50"
            >
              <UserCircle2 className="h-5 w-5 text-brand-600" />
              <span className="hidden leading-tight sm:block">
                <span className="block text-sm font-semibold text-slate-800">
                  {activePersona.name}
                </span>
                <span className="block text-[11px] text-slate-500">
                  {activePersona.role}
                </span>
              </span>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </button>

            {open && (
              <div className="absolute right-0 z-40 mt-2 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl ring-1 ring-black/5">
                <p className="border-b border-slate-100 px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Switch persona
                </p>
                <ul className="max-h-96 overflow-auto py-1">
                  {state.personas.map((p) => {
                    const active = p.id === activePersona.id
                    return (
                      <li key={p.id}>
                        <button
                          onClick={() => selectPersona(p.id)}
                          className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-slate-50 ${
                            active ? 'bg-brand-50/60' : ''
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              active
                                ? 'bg-brand-600 text-white'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {initials(p.name)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-slate-800">
                              {p.name}
                            </span>
                            <span className="block truncate text-xs text-slate-500">
                              {p.role} · {p.context}
                            </span>
                          </span>
                          {active && <Check className="h-4 w-4 text-brand-600" />}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>

          {/* Reset */}
          <button
            onClick={handleReset}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
            title="Restore the demo to its starting state"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
        </div>
      </div>
    </header>
  )
}

function initials(name) {
  const parts = name.replace(/^(Dr\.|Prof\.|Mr\.|Mrs\.|Ms\.)\s*/i, '').split(' ')
  return (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')
}
