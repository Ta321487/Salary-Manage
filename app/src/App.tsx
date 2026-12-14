import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { BottomNav } from './components/BottomNav'
import { AppFeedbackProvider, useAppFeedback } from './context/AppFeedback'
import { DetailPage } from './pages/DetailPage'
import { HomePage } from './pages/HomePage'
import { ImportPage } from './pages/ImportPage'
import { SettingsPage } from './pages/SettingsPage'

function Shell() {
  const location = useLocation()
  const { hideNav: hideNavOverride } = useAppFeedback()
  const hideNav =
    hideNavOverride || location.pathname.startsWith('/month/')

  return (
    <div className="app-shell">
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/import" element={<ImportPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/month/:yearMonth" element={<DetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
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
