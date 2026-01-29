export interface Workout {
  id: string
  name: string
  description: string | null
  created_at: string
  updated_at: string
  exercises?: Exercise[]
}

export interface Exercise {
  id: string
  workout_id: string
  name: string
  description: string | null
  target_sets: number
  target_reps: number
  target_weight: number
  sort_order: number
  created_at: string
  updated_at: string
}

export interface WorkoutSession {
  id: string
  workout_id: string
  started_at: string
  completed_at: string | null
  notes: string | null
  created_at: string
  workout?: Workout
}

export interface ExerciseLog {
  id: string
  workout_session_id: string
  exercise_id: string
  set_number: number
  actual_reps: number | null
  actual_weight: number | null
  completed: boolean
  notes: string | null
  created_at: string
  exercise?: Exercise
}

export interface ExerciseTemplate {
  id: string
  name: string
  description: string | null
  icon: string
  created_at: string
  updated_at: string
}
