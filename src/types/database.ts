export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          name: string
          calorie_goal: number
          protein_goal: number
          carbs_goal: number
          fat_goal: number
          water_goal: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name?: string
          calorie_goal?: number
          protein_goal?: number
          carbs_goal?: number
          fat_goal?: number
          water_goal?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          calorie_goal?: number
          protein_goal?: number
          carbs_goal?: number
          fat_goal?: number
          water_goal?: number
          updated_at?: string
        }
      }
      health_logs: {
        Row: {
          id: string
          user_id: string
          date: string
          weight_kg: number | null
          water_ml: number
          sleep_bedtime: string | null
          sleep_waketime: string | null
          sleep_hours: number | null
          sleep_quality: number | null
          whoop_recovery: number | null
          whoop_hrv: number | null
          whoop_rhr: number | null
          whoop_strain: number | null
          mood: number | null
          energy: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          weight_kg?: number | null
          water_ml?: number
          sleep_bedtime?: string | null
          sleep_waketime?: string | null
          sleep_hours?: number | null
          sleep_quality?: number | null
          whoop_recovery?: number | null
          whoop_hrv?: number | null
          whoop_rhr?: number | null
          whoop_strain?: number | null
          mood?: number | null
          energy?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          weight_kg?: number | null
          water_ml?: number
          sleep_bedtime?: string | null
          sleep_waketime?: string | null
          sleep_hours?: number | null
          sleep_quality?: number | null
          whoop_recovery?: number | null
          whoop_hrv?: number | null
          whoop_rhr?: number | null
          whoop_strain?: number | null
          mood?: number | null
          energy?: number | null
          updated_at?: string
        }
      }
      workouts: {
        Row: {
          id: string
          user_id: string
          date: string
          type: string
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          type: string
          notes?: string | null
          created_at?: string
        }
        Update: {
          date?: string
          type?: string
          notes?: string | null
        }
      }
      exercises: {
        Row: {
          id: string
          workout_id: string
          user_id: string
          name: string
          sets: Json
          created_at: string
        }
        Insert: {
          id?: string
          workout_id: string
          user_id: string
          name: string
          sets: Json
          created_at?: string
        }
        Update: {
          name?: string
          sets?: Json
        }
      }
      nutrition_logs: {
        Row: {
          id: string
          user_id: string
          date: string
          meal_name: string
          calories: number
          protein_g: number
          carbs_g: number
          fat_g: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          meal_name: string
          calories: number
          protein_g?: number
          carbs_g?: number
          fat_g?: number
          created_at?: string
        }
        Update: {
          meal_name?: string
          calories?: number
          protein_g?: number
          carbs_g?: number
          fat_g?: number
        }
      }
      journal_entries: {
        Row: {
          id: string
          user_id: string
          date: string
          grateful: string | null
          focus: string | null
          reflection: string | null
          free_write: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          grateful?: string | null
          focus?: string | null
          reflection?: string | null
          free_write?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          grateful?: string | null
          focus?: string | null
          reflection?: string | null
          free_write?: string | null
          updated_at?: string
        }
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type HealthLog = Database['public']['Tables']['health_logs']['Row']
export type Workout = Database['public']['Tables']['workouts']['Row']
export type Exercise = Database['public']['Tables']['exercises']['Row']
export type NutritionLog = Database['public']['Tables']['nutrition_logs']['Row']
export type JournalEntry = Database['public']['Tables']['journal_entries']['Row']

export interface ExerciseSet {
  reps: number
  weight_kg: number
  is_pb?: boolean
}
