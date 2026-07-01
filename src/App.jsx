import { StoreProvider, useStore } from './store/StoreContext.jsx'
import { ToastProvider } from './components/Toasts.jsx'
import TopBar from './components/TopBar.jsx'
import NavTabs from './components/NavTabs.jsx'
import CollationDashboard from './screens/CollationDashboard.jsx'
import UploadValidation from './screens/UploadValidation.jsx'
import ApprovalQueue from './screens/ApprovalQueue.jsx'
import StatusTracker from './screens/StatusTracker.jsx'
import AuditLog from './screens/AuditLog.jsx'
import ConfigPeek from './screens/ConfigPeek.jsx'

const SCREEN_COMPONENTS = {
  dashboard: CollationDashboard,
  upload: UploadValidation,
  queue: ApprovalQueue,
  status: StatusTracker,
  audit: AuditLog,
  config: ConfigPeek,
}

function Screen() {
  const { state } = useStore()
  const Component = SCREEN_COMPONENTS[state.screen] ?? CollationDashboard
  return <Component />
}

export default function App() {
  return (
    <ToastProvider>
      <StoreProvider>
        <div className="flex min-h-full flex-col bg-slate-100">
          <TopBar />
          <NavTabs />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
            <Screen />
          </main>
          <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-400">
            LearnHarmony · Results Routing — interactive prototype. Seeded, in-memory data;
            no live records.
          </footer>
        </div>
      </StoreProvider>
    </ToastProvider>
  )
}
