import { Routes, Route } from 'react-router-dom'
import Nav from './components/Nav'
import RequestForm from './pages/RequestForm'
import IntakeSummary from './pages/IntakeSummary'
import StatusTracker from './pages/StatusTracker'
import AdminDashboard from './pages/AdminDashboard'

export default function App() {
  return (
    <div className="app-shell">
      <Nav />
      <Routes>
        <Route path="/" element={<RequestForm />} />
        <Route path="/intake/:jobCode" element={<IntakeSummary />} />
        <Route path="/status" element={<StatusTracker />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </div>
  )
}
