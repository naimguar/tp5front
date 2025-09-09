import React, { createContext, useContext, useState, useEffect } from "react"
import { 
  getAppointments as apiGetAppointments, 
  createAppointment as apiCreateAppointment, 
  updateAppointment as apiUpdateAppointment, 
  deleteAppointment as apiDeleteAppointment 
} from "@/apiClient"
import { useAuth } from "./auth-context"

const AppointmentsContext = createContext()

export function AppointmentsProvider({ children }) {
  const [appointments, setAppointments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const { user } = useAuth()

  // Cargar citas solo cuando hay un usuario autenticado
  useEffect(() => {
    if (user) {
      loadAppointments()
    } else {
      setAppointments([])
      setIsLoading(false)
    }
  }, [user])

  const loadAppointments = async (retryCount = 0) => {
    try {
      setIsLoading(true)
      setError(null)
      console.log("Loading appointments...")
      const appointmentsData = await apiGetAppointments()
      console.log("Appointments loaded:", appointmentsData)
      
      // Manejar diferentes formatos de respuesta
      let processedAppointments = []
      if (Array.isArray(appointmentsData)) {
        processedAppointments = appointmentsData
      } else if (appointmentsData?.data && Array.isArray(appointmentsData.data)) {
        processedAppointments = appointmentsData.data
      } else if (appointmentsData?.appointments && Array.isArray(appointmentsData.appointments)) {
        processedAppointments = appointmentsData.appointments
      }
      
      setAppointments(processedAppointments)
      console.log("Appointments set in state:", processedAppointments)
    } catch (error) {
      console.error("Error loading appointments:", error)
      setError(error)
      
      // Retry hasta 2 veces si falla
      if (retryCount < 2) {
        console.log(`Retrying to load appointments... Attempt ${retryCount + 1}`)
        setTimeout(() => loadAppointments(retryCount + 1), 1000)
        return
      }
      
      setAppointments([])
    } finally {
      setIsLoading(false)
    }
  }

  const addAppointment = async (appointmentData) => {
    try {
      const newAppointment = await apiCreateAppointment(appointmentData)
      // Hacer un fetch completo para asegurar sincronización con el backend
      await loadAppointments()
      return newAppointment
    } catch (error) {
      console.error("Error creating appointment:", error)
      throw error
    }
  }

  const updateAppointment = async (id, appointmentData) => {
    try {
      const updatedAppointment = await apiUpdateAppointment(id, appointmentData)
      // Hacer un fetch completo para asegurar sincronización con el backend
      await loadAppointments()
      return updatedAppointment
    } catch (error) {
      console.error("Error updating appointment:", error)
      throw error
    }
  }

  const deleteAppointment = async (id) => {
    try {
      await apiDeleteAppointment(id)
      // Hacer un fetch completo para asegurar sincronización con el backend
      await loadAppointments()
    } catch (error) {
      console.error("Error deleting appointment:", error)
      throw error
    }
  }

  const getAppointment = (id) => {
    return appointments.find(appointment => appointment.id === id || appointment.id === parseInt(id))
  }

  const getAppointmentsByDate = (date) => {
    return appointments.filter(appointment => {
      if (!appointment.date) return false
      const appointmentDate = new Date(appointment.date).toDateString()
      const targetDate = new Date(date).toDateString()
      return appointmentDate === targetDate
    })
  }

  const getAppointmentsByClient = (clientId) => {
    return appointments.filter(appointment => 
      appointment.client_id === clientId || appointment.client_id === parseInt(clientId)
    )
  }

  const refreshAppointments = () => {
    loadAppointments()
  }

  return (
    <AppointmentsContext.Provider value={{ 
      appointments, 
      addAppointment, 
      updateAppointment, 
      deleteAppointment, 
      getAppointment,
      getAppointmentsByDate,
      getAppointmentsByClient,
      refreshAppointments,
      isLoading,
      error
    }}>
      {children}
    </AppointmentsContext.Provider>
  )
}

export function useAppointments() {
  const context = useContext(AppointmentsContext)
  if (context === undefined) {
    throw new Error("useAppointments must be used within an AppointmentsProvider")
  }
  return context
}
