const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

class ApiClient {
  private baseURL: string
  private token: string | null = null

  constructor(baseURL: string) {
    this.baseURL = baseURL
    // Get token from localStorage on initialization
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("ecotrack-token")
    }
  }

  setToken(token: string | null) {
    this.token = token
    if (typeof window !== "undefined") {
      if (token) {
        localStorage.setItem("ecotrack-token", token)
      } else {
        localStorage.removeItem("ecotrack-token")
      }
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string> || {}),
    }

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`
    }

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      let data
      try {
        data = await response.json()
      } catch (jsonError) {
        return {
          success: false,
          error: `Invalid JSON response: ${response.statusText}`,
        }
      }

      if (!response.ok) {
        // Handle specific HTTP status codes
        switch (response.status) {
          case 401:
            // Token expired or invalid, clear it
            this.setToken(null)
            return {
              success: false,
              error: "Authentication expired. Please log in again.",
            }
          case 403:
            return {
              success: false,
              error: "Access denied. You don't have permission to perform this action.",
            }
          case 404:
            return {
              success: false,
              error: "Resource not found.",
            }
          case 429:
            return {
              success: false,
              error: "Too many requests. Please try again later.",
            }
          case 500:
            return {
              success: false,
              error: "Server error. Please try again later.",
            }
          default:
            return {
              success: false,
              error: data.error || data.message || `HTTP ${response.status}: ${response.statusText}`,
            }
        }
      }

      const result = {
        success: true,
        data: data.data || data,
        message: data.message,
      }
      
      // Debug logging for auth endpoints
      if (endpoint.includes('/auth/')) {
        console.log('API Response:', { endpoint, data, result })
      }
      
      return result
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return {
            success: false,
            error: "Request timeout. Please check your connection and try again.",
          }
        }
        return {
          success: false,
          error: error.message.includes('fetch') ? "Network error. Please check your connection." : error.message,
        }
      }
      return {
        success: false,
        error: "An unexpected error occurred.",
      }
    }
  }

  // Authentication methods
  async login(email: string, password: string) {
    return this.request<{ user: any; token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })
  }

  async register(email: string, password: string, name: string) {
    return this.request<{ user: any; token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ 
        email, 
        password, 
        name,
        username: name  // Send both name and username for backward compatibility
      }),
    })
  }

  async getProfile() {
    return this.request<any>("/auth/me")
  }

  // Carbon footprint methods
  async calculateCarbon(data: any) {
    return this.request<any>("/carbon/calculate", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async getCarbonHistory() {
    return this.request<any[]>("/carbon/history")
  }

  // Mission methods
  async getMissions(category?: string) {
    const query = category ? `?category=${category}` : ""
    const response = await this.request<{ missions: any[] }>(`/missions${query}`)
    if (response.success && response.data) {
      // Handle both direct array response and nested missions response
      const missions = Array.isArray(response.data) ? response.data : response.data.missions || []
      return { ...response, data: missions }
    }
    return response
  }

  async startMission(missionId: string) {
    return this.request<any>(`/missions/${missionId}/start`, {
      method: "POST",
    })
  }

  async updateMissionProgress(missionId: string, progress: number) {
    return this.request<any>(`/missions/${missionId}/progress`, {
      method: "PUT",
      body: JSON.stringify({ progress }),
    })
  }

  // Social methods
  async getPosts() {
    return this.request<any[]>("/social/posts")
  }

  async createPost(content: string, type: string, data?: any) {
    return this.request<any>("/social/posts", {
      method: "POST",
      body: JSON.stringify({ content, type, data }),
    })
  }

  async likePost(postId: string) {
    return this.request<any>(`/social/posts/${postId}/like`, {
      method: "POST",
    })
  }

  // Admin methods
  async getAdminStats() {
    return this.request<any>("/admin/stats")
  }

  async getUsers() {
    return this.request<any[]>("/admin/users")
  }
}

export const apiClient = new ApiClient(API_BASE_URL)
export default apiClient
