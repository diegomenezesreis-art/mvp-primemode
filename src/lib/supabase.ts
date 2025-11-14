import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Tipos do banco de dados
export interface UserProfile {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface BiohackingMetrics {
  id: string
  user_id: string
  date: string
  sleep: number
  water: number
  sun_exposure: number
  meal_quality: number
  energy: number
  focus: number
  discipline: number
  hydration: number
  created_at: string
}

export interface FocusSession {
  id: string
  user_id: string
  duration: number
  completed: boolean
  date: string
  type: 'focus' | 'break'
  created_at: string
}

export interface Goal {
  id: string
  user_id: string
  title: string
  completed: boolean
  created_at: string
}

export interface UserSettings {
  id: string
  user_id: string
  theme: 'light' | 'dark'
  notifications_enabled: boolean
  pomodoro_duration: number
  break_duration: number
  daily_goal_minutes: number
  created_at: string
  updated_at: string
}
