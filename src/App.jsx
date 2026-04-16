import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import LoginPage from './pages/LoginPage'
import AppLayout from './components/AppLayout'
import HomePage from './pages/HomePage'
import BookPage from './pages/BookPage'
import RecordsPage from './pages/RecordsPage'
import MedsPage from './pages/MedsPage'
import VaccinesPage from './pages/VaccinesPage'
import EmergencyPage from './pages/EmergencyPage'
import QRPage from './pages/QRPage'
import AppointmentsPage from './pages/AppointmentsPage'
import ProfilePage from './pages/ProfilePage'
import DoctorScanPage from './pages/DoctorScanPage'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{ display:'flex',alignItems:'center',justifyContent:'center',minHeight:'100vh' }}>
      <div className="spinner" style={{ width:32,height:32,borderColor:'var(--border)',borderTopColor:'var(--primary)' }} />
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/doctor" element={<DoctorScanPage />} />
          <Route path="/" element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }>
            <Route index element={<HomePage />} />
            <Route path="book" element={<BookPage />} />
            <Route path="records" element={<RecordsPage />} />
            <Route path="meds" element={<MedsPage />} />
            <Route path="vaccines" element={<VaccinesPage />} />
            <Route path="emergency" element={<EmergencyPage />} />
            <Route path="qr" element={<QRPage />} />
            <Route path="appointments" element={<AppointmentsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
