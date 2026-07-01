import {
  LayoutDashboard,
  Upload,
  Inbox,
  Route,
  ScrollText,
  Settings2,
} from 'lucide-react'

// Screen registry. `icon` is a lucide component.
export const SCREENS = {
  dashboard: { id: 'dashboard', label: 'Collation Dashboard', icon: LayoutDashboard },
  upload: { id: 'upload', label: 'Upload & Validation', icon: Upload },
  queue: { id: 'queue', label: 'Approval Queue', icon: Inbox },
  status: { id: 'status', label: 'Status Tracker', icon: Route },
  audit: { id: 'audit', label: 'Audit Log', icon: ScrollText },
  config: { id: 'config', label: 'Config', icon: Settings2 },
}

// Which screens each persona kind can reach. The "home" screen (from the
// persona) is always first.
export function navForPersona(persona) {
  switch (persona.kind) {
    case 'exam_officer':
      return ['dashboard', 'status', 'audit', 'config']
    case 'lecturer':
      return ['upload', 'status']
    case 'reviewer':
      return ['queue', 'status', 'audit', 'config']
    default:
      return ['status']
  }
}
