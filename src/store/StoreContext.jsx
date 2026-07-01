import { createContext, useContext, useReducer, useMemo } from 'react'
import { reducer, ACTIONS } from './reducer.js'
import { buildInitialState } from '../data/seed.js'

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, buildInitialState)

  const value = useMemo(() => {
    const activePersona = state.personas.find((p) => p.id === state.activePersonaId)
    return { state, dispatch, ACTIONS, activePersona }
  }, [state])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within a StoreProvider')
  return ctx
}
