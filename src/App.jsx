import {
  BrowserRouter as Router,
  Route,
  Routes,
} from 'react-router-dom'


import PageLogin from "./pages/pagelogin"
import { NotificationProvider } from './composants/notification'
import { LoadingProvider } from './composants/LoadingProvider'
import { ConfirmationProvider } from './composants/ConfirmationProvider'
import ProfessionalDashboard from './pages/professionalDashboard'

function App() {
  return (
    <NotificationProvider>
      <LoadingProvider>
        <ConfirmationProvider>
          <Router>
            <Routes>
              <Route path="/" element={<PageLogin />} />
              <Route path="/pagemedecin" element={<ProfessionalDashboard />} />
            </Routes>
          </Router>
        </ConfirmationProvider>
      </LoadingProvider>
    </NotificationProvider>
  )
}

export default App
