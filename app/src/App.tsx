import { Outlet, useLocation } from 'react-router-dom'
import { BottomNav } from './components/BottomNav'
import { AppFeedbackProvider, useAppFeedback } from './context/AppFeedback'

function Shell() {
  const location = useLocation()
  const { hideNav: hideNavOverride } = useAppFeedback()
  const hideNav =
    hideNavOverride || location.pathname.startsWith('/month/')

  return (
    <div className="app-shell">
      <main className="app-main">
        <Outlet />
      </main>
      {!hideNav && <BottomNav />}
    </div>
  )
}

export default function App() {
  return (
    <AppFeedbackProvider>
      <Shell />
    </AppFeedbackProvider>
  )
}
