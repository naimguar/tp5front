import React, { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Users, Clock, LogOut, Plus, ArrowRight, Bell } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { useClients } from "@/contexts/clients-context"
import { useAppointments } from "@/contexts/appointments-context"

export default function DashboardPage() {
  const { user, logout, isLoading } = useAuth()
  const { clients, isLoading: clientsLoading } = useClients()
  const { appointments, isLoading: appointmentsLoading } = useAppointments()
  const navigate = useNavigate()

  const getClientName = (appointment) => {
    if (appointment.client?.name) return appointment.client.name
    if (appointment.clientName) return appointment.clientName
    const client = clients.find(c => c.id === appointment.client_id || c.id === appointment.clientId)
    return client ? client.name : "Cliente no encontrado"
  }

  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString)
    return {
      date: date.toISOString().split('T')[0],
      time: date.toTimeString().slice(0, 5)
    }
  }

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/login", { replace: true })
    }
  }, [user, isLoading, navigate])

  if (isLoading || clientsLoading || appointmentsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">
            {isLoading ? "Cargando usuario..." : 
             clientsLoading ? "Cargando clientes..." : 
             appointmentsLoading ? "Cargando turnos..." : "Cargando..."}
          </p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const handleLogout = () => {
    logout()
    navigate("/login", { replace: true })
  }

  // Calculate stats
  const today = new Date().toISOString().split("T")[0]
  const todayAppointments = appointments.filter((apt) => {
    const appointmentDate = apt.appointment_date 
      ? formatDateTime(apt.appointment_date).date 
      : apt.date
    return appointmentDate === today && apt.status === "scheduled"
  })

  const upcomingToday = todayAppointments.sort((a, b) => {
    const timeA = a.appointment_date 
      ? formatDateTime(a.appointment_date).time 
      : a.time
    const timeB = b.appointment_date 
      ? formatDateTime(b.appointment_date).time 
      : b.time
    return timeA.localeCompare(timeB)
  }).slice(0, 3)

  const formatTime = (time) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-black text-xl text-foreground">Sistema de Turnos</h1>
                <p className="text-sm text-muted-foreground">Bienvenido, {user.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Salir
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {todayAppointments.length > 0 && (
            <Card className="mb-6 border-violet-500 bg-violet-500/10">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-violet-700" />
                  <div>
                    <p className="font-medium text-foreground">
                      Tienes {todayAppointments.length} turno{todayAppointments.length !== 1 ? "s" : ""} programado
                      {todayAppointments.length !== 1 ? "s" : ""} para hoy
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Próximo turno: {getClientName(upcomingToday[0])} a las {formatTime(upcomingToday[0]?.appointment_date ? formatDateTime(upcomingToday[0].appointment_date).time : upcomingToday[0]?.time)}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="ml-auto bg-violet-600 hover:bg-violet-700 text-white"
                    onClick={() => navigate("/appointments")}
                  >
                    Ver Agenda
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            <Card
              className="hover:shadow-lg transition-shadow cursor-pointer border-sky-200 hover:border-sky-300"
              onClick={() => navigate("/clients/new")}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-lg mb-2 text-sky-700">Nuevo Cliente</h3>
                    <p className="text-muted-foreground text-sm">Registra un cliente nuevo</p>
                  </div>
                  <div className="w-12 h-12 bg-sky-500 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card
              className="hover:shadow-lg transition-shadow cursor-pointer border-violet-200 hover:border-violet-300"
              onClick={() => navigate("/appointments/new")}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-lg mb-2 text-violet-700">Nuevo Turno</h3>
                    <p className="text-muted-foreground text-sm">Programa una nueva cita</p>
                  </div>
                  <div className="w-12 h-12 bg-violet-500 rounded-lg flex items-center justify-center">
                    <Plus className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-1 gap-6 mb-8">
            {/* Feature Cards */}
            <div>
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <Card className="hover:shadow-lg transition-shadow border-sky-200 hover:border-sky-300">
                  <CardHeader>
                    <div className="w-12 h-12 bg-sky-500 rounded-lg flex items-center justify-center mb-4">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="font-bold text-sky-700">Gestión de Clientes</CardTitle>
                    <CardDescription>Administra la información de tus clientes</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full bg-sky-600 hover:bg-sky-700" onClick={() => navigate("/clients")}>
                      Ver Clientes
                    </Button>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow border-violet-200 hover:border-violet-300">
                  <CardHeader>
                    <div className="w-12 h-12 bg-violet-500 rounded-lg flex items-center justify-center mb-4">
                      <Calendar className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="font-bold text-violet-700">Agenda de Turnos</CardTitle>
                    <CardDescription>Programa y organiza los turnos</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="secondary" className="w-full bg-violet-600 hover:bg-violet-700 text-white" onClick={() => navigate("/appointments")}>
                      Ver Agenda
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-bold">Próximos Turnos de Hoy</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => navigate("/appointments")}>
                      Ver todos
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {upcomingToday.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No hay turnos programados para hoy</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {upcomingToday.map((appointment) => (
                        <div key={appointment.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                          <div>
                            <p className="font-medium text-foreground">{getClientName(appointment)}</p>
                            <p className="text-sm text-muted-foreground">{appointment.reason || appointment.service}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-pink-600">{formatTime(appointment.appointment_date ? formatDateTime(appointment.appointment_date).time : appointment.time)}</p>
                            <p className="text-sm text-muted-foreground">{appointment.duration || 60} min</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              {/* Espacio para futuras características */}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
