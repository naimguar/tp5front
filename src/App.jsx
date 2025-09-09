import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/auth-context'
import { ClientsProvider } from './contexts/clients-context'
import { AppointmentsProvider } from './contexts/appointments-context'
import { useAuth } from './contexts/auth-context'

// Import pages
import LoginPage from './pages/Login'
import DashboardPage from './pages/Dashboard'
import ClientsPage from './pages/Clients'
import NewClientPage from './pages/NewClient'
import EditClientPage from './pages/EditClient'
import AppointmentsPage from './pages/Appointments'
import NewAppointmentPage from './pages/NewAppointment'
import EditAppointmentPage from './pages/EditAppointment'

// Protected Route component
function ProtectedRoute({ children }) {
  const { user, isLoading } = useAuth()
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    )
  }
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  return children
}

function AppContent() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/clients" 
        element={
          <ProtectedRoute>
            <ClientsPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/clients/new" 
        element={
          <ProtectedRoute>
            <NewClientPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/clients/:id/edit" 
        element={
          <ProtectedRoute>
            <EditClientPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/appointments" 
        element={
          <ProtectedRoute>
            <AppointmentsPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/appointments/new" 
        element={
          <ProtectedRoute>
            <NewAppointmentPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/appointments/:id/edit" 
        element={
          <ProtectedRoute>
            <EditAppointmentPage />
          </ProtectedRoute>
        } 
      />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <ClientsProvider>
        <AppointmentsProvider>
          <AppContent />
        </AppointmentsProvider>
      </ClientsProvider>
    </AuthProvider>
  )
}

export default App
