"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { apiClient } from "@/lib/api"

interface User {
  id: string
  email: string
  name: string
  carbonFootprint: number
  points: number
  level: number
  streak: number
  achievements: string[]
  activeMissions: string[]
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string) => Promise<void>
  logout: () => void
  loading: boolean
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("ecotrack-token")
      if (token) {
        apiClient.setToken(token)
        await refreshUser()
      }
      setLoading(false)
    }
    initAuth()
  }, [])

  const refreshUser = async () => {
    try {
      const response = await apiClient.getProfile()
      if (response.success && response.data) {
        setUser(response.data)
      } else {
        // Token might be invalid, clear it
        logout()
      }
    } catch (error) {
      console.error("Failed to refresh user:", error)
      logout()
    }
  }

  const login = async (email: string, password: string) => {
    setLoading(true)
    try {
      const response = await apiClient.login(email, password)
      if (response.success && response.data) {
        // Handle both nested and direct response formats
        const responseData = response.data
        const userData = responseData.user || responseData
        const token = responseData.token
        
        if (token && userData) {
          apiClient.setToken(token)
          setUser(userData)
        } else {
          throw new Error("Invalid response format")
        }
      } else {
        throw new Error(response.error || "Login failed")
      }
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : "Login failed")
    } finally {
      setLoading(false)
    }
  }

  const register = async (email: string, password: string, name: string) => {
    setLoading(true)
    try {
      const response = await apiClient.register(email, password, name)
      if (response.success && response.data) {
        // Handle both nested and direct response formats
        const responseData = response.data
        const userData = responseData.user || responseData
        const token = responseData.token
        
        if (token && userData) {
          apiClient.setToken(token)
          setUser(userData)
        } else {
          throw new Error("Invalid response format")
        }
      } else {
        throw new Error(response.error || "Registration failed")
      }
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : "Registration failed")
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    apiClient.setToken(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, refreshUser }}>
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
