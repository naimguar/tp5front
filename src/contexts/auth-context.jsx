import React, { createContext, useContext, useState, useEffect } from "react"
import { login as apiLogin, logout as apiLogout, getCurrentUser } from "@/apiClient"

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    if (initialized) return // Evitar ejecución múltiple
    
    setInitialized(true)
    // Verificar si hay un token y obtener usuario actual
    const token = localStorage.getItem("access_token")
    if (token) {
      getCurrentUser()
        .then((userData) => {
          setUser(userData)
        })
        .catch((error) => {
          console.error("Error getting current user:", error)
          localStorage.removeItem("access_token")
        })
        .finally(() => {
          setIsLoading(false)
        })
    } else {
      setIsLoading(false)
    }
  }, [initialized])

  const login = async (email, password) => {
    try {
      setIsLoading(true)
      const { user, token } = await apiLogin(email, password)
      setUser(user)
      return true
    } catch (error) {
      console.error("Login failed:", error)
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      await apiLogout()
    } catch (error) {
      console.error("Logout error:", error)
    } finally {
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
