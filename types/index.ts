// Global Types and Interfaces

export interface User {
  id: string
  username: string
  email: string
  profile: UserProfile
  gamification: GamificationData
  carbonFootprint: UserCarbonFootprint
  missions: UserMissions
  preferences: UserPreferences
  isAdmin: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface UserProfile {
  firstName?: string
  lastName?: string
  avatar?: string
  bio?: string
  location?: string
}

export interface GamificationData {
  points: number
  level: number
  xp: number
  streak: number
  lastActivity?: string
  achievements: Achievement[]
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  unlockedAt: string
}

export interface UserCarbonFootprint {
  totalEmissions: number
  monthlyEmissions: number
  lastCalculation?: string
  history: CarbonFootprintHistory[]
}

export interface CarbonFootprintHistory {
  date: string
  transport: number
  food: number
  energy: number
  total: number
}

export interface UserMissions {
  active: ActiveMission[]
  completed: CompletedMission[]
}

export interface ActiveMission {
  missionId: string
  startedAt: string
  progress: number
  completed: boolean
}

export interface CompletedMission {
  missionId: string
  completedAt: string
  pointsEarned: number
}

export interface UserPreferences {
  notifications: boolean
  privacy: "public" | "friends" | "private"
  theme: "light" | "dark"
}

export interface CarbonFootprint {
  id: string
  userId: string
  date: string
  transport: TransportEmissions
  food: FoodEmissions
  energy: EnergyEmissions
  totalEmissions: number
  comparisonData: ComparisonData
  recommendations: Recommendation[]
  createdAt: string
  updatedAt: string
}

export interface TransportEmissions {
  car: EmissionData
  publicTransport: EmissionData
  flight: EmissionData
  bike: EmissionData
  walk: EmissionData
  total: number
}

export interface FoodEmissions {
  meat: EmissionData
  dairy: EmissionData
  vegetables: EmissionData
  processed: EmissionData
  total: number
}

export interface EnergyEmissions {
  electricity: EmissionData
  gas: EmissionData
  heating: EmissionData
  cooling: EmissionData
  total: number
}

export interface EmissionData {
  distance?: number
  servings?: number
  usage?: number
  emissions: number
}

export interface ComparisonData {
  nationalAverage: number
  globalAverage: number
  percentile: number
}

export interface Recommendation {
  category: string
  suggestion: string
  potentialSavings: number
}

export interface Mission {
  id: string
  title: string
  description: string
  category: "transport" | "energy" | "food" | "waste" | "water" | "lifestyle"
  difficulty: "easy" | "medium" | "hard"
  points: number
  duration: number
  requirements: MissionRequirement[]
  carbonImpact: number
  icon?: string
  image?: string
  isActive: boolean
  participants: number
  completions: number
  tags: string[]
  createdBy: string
  createdAt: string
  updatedAt: string
  userStatus?: "available" | "active" | "completed"
  progress?: number
}

export interface MissionRequirement {
  type: string
  description: string
  target: number
  unit: string
}

export interface Article {
  id: string
  title: string
  content: string
  excerpt: string
  category: string
  tags: string[]
  author: string
  publishedAt: string
  updatedAt: string
  featuredImage?: string
  readTime: number
  isPublished: boolean
}

export interface Post {
  id: string
  userId: string
  content: string
  type: "text" | "carbon_share" | "achievement_share" | "mission_share"
  metadata?: Record<string, unknown>
  likes: number
  comments: Comment[]
  createdAt: string
  updatedAt: string
}

export interface Comment {
  id: string
  userId: string
  content: string
  createdAt: string
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginationMeta {
  currentPage: number
  totalPages: number
  totalRecords: number
  hasNext: boolean
  hasPrev: boolean
}

export interface PaginatedResponse<T = unknown> extends ApiResponse<T[]> {
  pagination: PaginationMeta
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  username: string
  email: string
  password: string
  firstName?: string
  lastName?: string
}

export interface CarbonCalculationData {
  transport: number
  food: number
  energy: number
  total?: number
}

export interface LeaderboardEntry {
  rank: number
  id: string
  username: string
  name: string
  avatar?: string
  points: number
  level: number
  xp: number
  isCurrentUser: boolean
}

// Error types
export interface ValidationError {
  field: string
  message: string
}

export interface APIError extends Error {
  status: number
  code?: string
  details?: ValidationError[]
}