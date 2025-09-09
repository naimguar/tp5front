import React, { useState, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Plus, Edit, Trash2, ArrowLeft, Clock, Search, Filter } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { useAppointments } from "@/contexts/appointments-context"
import { useClients } from "@/contexts/clients-context"

export default function AppointmentsPage() {
  const { user, logout } = useAuth()
  const { appointments, deleteAppointment } = useAppointments()
  const { clients } = useClients()
  const navigate = useNavigate()
  
  // Estados para búsqueda y filtros
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [sortBy, setSortBy] = useState("appointment_date")
  const [sortOrder, setSortOrder] = useState("asc")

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

  // Filtrar y ordenar turnos
  const filteredAndSortedAppointments = useMemo(() => {
    let filtered = appointments.filter(appointment => {
      const clientName = getClientName(appointment)
      const matchesSearch = clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (appointment.reason || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (appointment.reason || "").toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesStatus = statusFilter === "all" || appointment.status === statusFilter
      
      return matchesSearch && matchesStatus
    })

    filtered.sort((a, b) => {
      let aValue, bValue
      
      if (sortBy === "appointment_date") {
        aValue = new Date(a.appointment_date || a.date)
        bValue = new Date(b.appointment_date || b.date)
      } else if (sortBy === "client_name") {
        aValue = getClientName(a)
        bValue = getClientName(b)
      } else {
        aValue = a[sortBy]
        bValue = b[sortBy]
      }
      
      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

    return filtered
  }, [appointments, searchTerm, statusFilter, sortBy, sortOrder, clients])

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  const handleDelete = (id) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este turno?")) {
      deleteAppointment(id)
    }
  }

  const formatTime = (time) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "scheduled":
        return <Badge variant="secondary">Programado</Badge>
      case "completed":
        return <Badge className="bg-green-100 text-green-800">Completado</Badge>
      case "cancelled":
        return <Badge variant="destructive">Cancelado</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-black text-xl text-foreground">Turnos</h1>
                <p className="text-sm text-muted-foreground">Gestiona la agenda de turnos</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button className="bg-violet-600 hover:bg-violet-700" onClick={() => navigate("/appointments/new")}>
                <Plus className="w-4 h-4 mr-2" />
                Nuevo Turno
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Salir
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Buscador y Filtros */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Buscar por cliente, motivo o servicio..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[130px]">
                      <SelectValue placeholder="Estado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="scheduled">Programado</SelectItem>
                      <SelectItem value="completed">Completado</SelectItem>
                      <SelectItem value="cancelled">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Ordenar por" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="appointment_date">Fecha</SelectItem>
                      <SelectItem value="client_name">Cliente</SelectItem>
                      <SelectItem value="status">Estado</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                  >
                    {sortOrder === "asc" ? "↑" : "↓"}
                  </Button>
                </div>
              </div>
              {(searchTerm || statusFilter !== "all") && (
                <div className="mt-2 flex gap-2">
                  <Badge variant="secondary">
                    {filteredAndSortedAppointments.length} turno{filteredAndSortedAppointments.length !== 1 ? "s" : ""} encontrado{filteredAndSortedAppointments.length !== 1 ? "s" : ""}
                  </Badge>
                  {(searchTerm || statusFilter !== "all") && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => {
                        setSearchTerm("")
                        setStatusFilter("all")
                      }}
                    >
                      Limpiar filtros
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {filteredAndSortedAppointments.length === 0 && (searchTerm || statusFilter !== "all") ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No se encontraron turnos</h3>
                <p className="text-muted-foreground mb-4">Intenta con otros términos de búsqueda o filtros</p>
                <Button variant="outline" onClick={() => {
                  setSearchTerm("")
                  setStatusFilter("all")
                }}>
                  Limpiar filtros
                </Button>
              </CardContent>
            </Card>
          ) : appointments.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No hay turnos programados</h3>
                <p className="text-muted-foreground mb-4">Comienza agregando tu primer turno</p>
                <Button onClick={() => navigate("/appointments/new")}>
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Turno
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredAndSortedAppointments.map((appointment) => (
                  <Card key={appointment.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-lg">{getClientName(appointment)}</h3>
                            {getStatusBadge(appointment.status)}
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              {appointment.appointment_date ? formatDate(appointment.appointment_date) : formatDate(appointment.date)}
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span className="text-pink-600 font-medium">
                                {appointment.appointment_date ? formatTime(formatDateTime(appointment.appointment_date).time) : formatTime(appointment.time)}
                              </span> ({appointment.duration || 60} min)
                            </div>
                          </div>
                          <p className="text-foreground mt-1">{appointment.reason}</p>
                          {appointment.notes && (
                            <p className="text-sm text-muted-foreground mt-2">{appointment.notes}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/appointments/${appointment.id}/edit`)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(appointment.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
