import { useStore } from '../store/StoreContext.jsx'
import { SCREENS, navForPersona } from '../lib/nav.js'

export default function NavTabs() {
  const { state, dispatch, ACTIONS, activePersona } = useStore()
  const screens = navForPersona(activePersona)

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-2 sm:px-6">
        {screens.map((id) => {
          const screen = SCREENS[id]
          const Icon = screen.icon
          const active = state.screen === id
          return (
            <button
              key={id}
              onClick={() => dispatch({ type: ACTIONS.SET_SCREEN, screen: id })}
              className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition ${
                active
                  ? 'border-brand-600 text-brand-700'
                  : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
              }`}
            >
              <Icon className="h-4 w-4" />
              {screen.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
