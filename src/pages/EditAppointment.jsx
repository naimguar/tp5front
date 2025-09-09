import React, { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calendar, ArrowLeft, Save } from "lucide-react"
import { useAppointments } from "@/contexts/appointments-context"
import { useClients } from "@/contexts/clients-context"

export default function EditAppointmentPage() {
  const [formData, setFormData] = useState({
    client_id: "",
    clientName: "",
    date: "",
    time: "",
    duration: 60,
    reason: "",
    status: "scheduled"
  })
  const { id } = useParams()
  const { updateAppointment, getAppointment } = useAppointments()
  const { clients } = useClients()
  const navigate = useNavigate()

  useEffect(() => {
    const appointment = getAppointment(id)
    if (appointment) {
      console.log("Loading appointment for edit:", appointment)
      
      // Extraer fecha y hora del campo appointment_date
      let date = ""
      let time = ""
      
      if (appointment.appointment_date) {
        const appointmentDateTime = new Date(appointment.appointment_date)
        // Obtener fecha en formato YYYY-MM-DD
        date = appointmentDateTime.toISOString().split('T')[0]
        // Obtener hora en formato HH:MM
        time = appointmentDateTime.toTimeString().slice(0, 5)
      } else if (appointment.date && appointment.time) {
        // Fallback si tiene campos separados
        date = appointment.date
        time = appointment.time
      }
      
      setFormData({
        client_id: appointment.client_id || appointment.clientId || "",
        clientName: appointment.clientName || "",
        date: date,
        time: time,
        duration: appointment.duration || 60,
        reason: appointment.reason || "",
        status: appointment.status || "scheduled"
      })
      
      console.log("Form data set:", {
        client_id: appointment.client_id || appointment.clientId || "",
        date: date,
        time: time,
        reason: appointment.reason || ""
      })
    }
  }, [id, getAppointment])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.client_id || !formData.date || !formData.time || !formData.reason) {
      alert("Por favor completa todos los campos obligatorios")
      return
    }

    try {
      // Combinar fecha y hora en formato datetime para el backend
      const appointmentData = {
        ...formData,
        appointment_date: `${formData.date} ${formData.time}:00`, // Formato: YYYY-MM-DD HH:MM:SS
        // Remover los campos separados que no necesita el backend
        date: undefined,
        time: undefined,
        clientName: undefined
      }
      
      console.log("Updating appointment with data:", appointmentData)
      await updateAppointment(id, appointmentData)
      navigate("/appointments")
    } catch (error) {
      console.error("Error updating appointment:", error)
      alert("Error al actualizar la cita")
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleClientChange = (e) => {
    const clientId = e.target.value
    const client = clients.find(c => c.id === clientId)
    setFormData({
      ...formData,
      client_id: clientId,
      clientName: client ? client.name : ""
    })
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/appointments")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
                        <h1 className="text-3xl font-bold text-gray-900">Editar Cita</h1>
              <p className="text-sm text-muted-foreground">Programa un nuevo turno</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>              Modificar información de la cita</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="clientId">Cliente *</Label>
                  <select
                    id="clientId"
                    name="clientId"
                    value={formData.client_id}
                    onChange={handleClientChange}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    required
                  >
                    <option value="">Selecciona un cliente</option>
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="date">Fecha *</Label>
                    <Input
                      id="date"
                      name="date"
                      type="date"
                      value={formData.date}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="time">Hora *</Label>
                    <Input
                      id="time"
                      name="time"
                      type="time"
                      value={formData.time}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duración (minutos)</Label>
                    <Input
                      id="duration"
                      name="duration"
                      type="number"
                      value={formData.duration}
                      onChange={handleChange}
                      min="15"
                      step="15"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Estado</Label>
                    <select
                      id="status"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="scheduled">Programado</option>
                      <option value="completed">Completado</option>
                      <option value="cancelled">Cancelado</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reason">Motivo *</Label>
                  <Input
                    id="reason"
                    name="reason"
                    value={formData.reason}
                    onChange={handleChange}
                    placeholder="Ej: Consulta General, Seguimiento, etc."
                    required
                  />
                </div>

                <div className="flex gap-2 pt-4">
                  <Button type="submit" className="flex-1 bg-violet-600 hover:bg-violet-700">
                    <Save className="w-4 h-4 mr-2" />
                    Guardar Turno
                  </Button>
                  <Button type="button" variant="outline" onClick={() => navigate("/appointments")}>
                    Cancelar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
