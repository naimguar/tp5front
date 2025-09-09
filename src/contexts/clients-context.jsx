import React, { createContext, useContext, useState, useEffect, useCallback } from "react"
import { 
  getClients as apiGetClients, 
  createClient as apiCreateClient, 
  updateClient as apiUpdateClient, 
  deleteClient as apiDeleteClient 
} from "@/apiClient"
import { useAuth } from "./auth-context"

const ClientsContext = createContext()

export function ClientsProvider({ children }) {
  const [clients, setClients] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const { user } = useAuth()

  // Cargar clientes solo cuando hay un usuario autenticado
  useEffect(() => {
    if (user) {
      loadClients()
    } else {
      setClients([])
      setIsLoading(false)
    }
  }, [user])

  const loadClients = useCallback(async (retryCount = 0) => {
    try {
      setIsLoading(true)
      setError(null)
      console.log("Loading clients...")
      const clientsData = await apiGetClients()
      console.log("Clients loaded:", clientsData)
      
      // Manejar diferentes formatos de respuesta
      let processedClients = []
      if (Array.isArray(clientsData)) {
        processedClients = clientsData
      } else if (clientsData?.data && Array.isArray(clientsData.data)) {
        processedClients = clientsData.data
      } else if (clientsData?.clients && Array.isArray(clientsData.clients)) {
        processedClients = clientsData.clients
      }
      
      setClients(processedClients)
      console.log("Clients set in state:", processedClients)
    } catch (error) {
      console.error("Error loading clients:", error)
      setError(error)
      
      // Retry hasta 2 veces si falla
      if (retryCount < 2) {
        console.log(`Retrying to load clients... Attempt ${retryCount + 1}`)
        setTimeout(() => loadClients(retryCount + 1), 1000)
        return
      }
      
      setClients([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  const addClient = async (clientData) => {
    try {
      const newClient = await apiCreateClient(clientData)
      setClients(prev => [...prev, newClient.data || newClient])
      return newClient
    } catch (error) {
      console.error("Error creating client:", error)
      throw error
    }
  }

  const updateClient = async (id, clientData) => {
    try {
      console.log("Updating client with ID:", id, "Data:", clientData)
      const updatedClient = await apiUpdateClient(id, clientData)
      console.log("Client updated from API:", updatedClient)
      
      // El servidor devuelve directamente el cliente actualizado
      const clientToUpdate = updatedClient.data || updatedClient
      
      setClients(prev => {
        const newClients = prev.map(client => 
          client.id === parseInt(id) || client.id === id 
            ? clientToUpdate
            : client
        )
        console.log("Updated clients state:", newClients)
        return newClients
      })
      
      return updatedClient
    } catch (error) {
      console.error("Error updating client:", error)
      throw error
    }
  }

  const deleteClient = async (id) => {
    try {
      await apiDeleteClient(id)
      setClients(prev => prev.filter(client => client.id !== id))
    } catch (error) {
      console.error("Error deleting client:", error)
      throw error
    }
  }

  const getClient = (id) => {
    return clients.find(client => client.id === id || client.id === parseInt(id))
  }

  const refreshClients = useCallback(() => {
    loadClients()
  }, [loadClients])

  return (
    <ClientsContext.Provider value={{ 
      clients, 
      addClient, 
      updateClient, 
      deleteClient, 
      getClient,
      refreshClients,
      isLoading,
      error
    }}>
      {children}
    </ClientsContext.Provider>
  )
}

export function useClients() {
  const context = useContext(ClientsContext)
  if (context === undefined) {
    throw new Error("useClients must be used within a ClientsProvider")
  }
  return context
}
