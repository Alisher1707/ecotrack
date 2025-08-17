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

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    }

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      })

      const data = await response.json()

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "An error occurred",
        }
      }

      return {
        success: true,
        data: data.data || data,
        message: data.message,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Network error",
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
      body: JSON.stringify({ email, password, name }),
    })
  }

  async getProfile() {
    return this.request<any>("/auth/profile")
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
    return this.request<any[]>(`/missions${query}`)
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
