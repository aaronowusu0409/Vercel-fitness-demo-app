'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidateTag } from 'next/cache'
import type { Workout, Exercise, WorkoutSession, ExerciseLog, ExerciseTemplate } from './types'

// Workout Actions
export async function getWorkouts(): Promise<Workout[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('workouts')
    .select('*, exercises(*)')
    .order('created_at', { ascending: false })
  
  if (error) throw error
  return data || []
}

export async function getWorkout(id: string): Promise<Workout | null> {
  const supabase = await createClient()
  
  // First get the workout
  const { data: workoutData, error: workoutError } = await supabase
    .from('workouts')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  
  if (workoutError || !workoutData) return null
  
  // Then get exercises separately
  const { data: exercisesData, error: exercisesError } = await supabase
    .from('exercises')
    .select('*')
    .eq('workout_id', id)
    .order('sort_order', { ascending: true })
  
  if (exercisesError) return null
  
  return {
    ...workoutData,
    exercises: exercisesData || []
  }
}

export async function createWorkout(name: string, description?: string): Promise<Workout> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('workouts')
    .insert({ name, description })
    .select()
    .single()
  
  if (error) throw error
  revalidateTag('workouts', 'max')
  return data
}

export async function updateWorkout(id: string, name: string, description?: string): Promise<Workout> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('workouts')
    .update({ name, description, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  
  if (error) throw error
  revalidateTag('workouts', 'max')
  return data
}

export async function deleteWorkout(id: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('workouts')
    .delete()
    .eq('id', id)
  
  if (error) throw error
  revalidateTag('workouts', 'max')
}

// Exercise Actions
export async function createExercise(
  workoutId: string,
  name: string,
  description?: string,
  targetSets?: number,
  targetReps?: number,
  targetWeight?: number
): Promise<Exercise> {
  const supabase = await createClient()
  
  // Get the highest sort order for this workout
  const { data: existing } = await supabase
    .from('exercises')
    .select('sort_order')
    .eq('workout_id', workoutId)
    .order('sort_order', { ascending: false })
    .limit(1)
  
  const sortOrder = existing && existing.length > 0 ? existing[0].sort_order + 1 : 0
  
  const { data, error } = await supabase
    .from('exercises')
    .insert({
      workout_id: workoutId,
      name,
      description,
      target_sets: targetSets ?? 3,
      target_reps: targetReps ?? 10,
      target_weight: targetWeight ?? 0,
      sort_order: sortOrder
    })
    .select()
    .single()
  
  if (error) throw error
  revalidateTag('workouts', 'max')
  return data
}

export async function updateExercise(
  id: string,
  name: string,
  description?: string,
  targetSets?: number,
  targetReps?: number,
  targetWeight?: number
): Promise<Exercise> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('exercises')
    .update({
      name,
      description,
      target_sets: targetSets,
      target_reps: targetReps,
      target_weight: targetWeight,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single()
  
  if (error) throw error
  revalidateTag('workouts', 'max')
  return data
}

export async function deleteExercise(id: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('exercises')
    .delete()
    .eq('id', id)
  
  if (error) throw error
  revalidateTag('workouts', 'max')
}

export async function bulkCreateExercises(
  workoutId: string,
  exercises: Array<{
    name: string
    description?: string
    targetSets?: number
    targetReps?: number
    targetWeight?: number
  }>
): Promise<Exercise[]> {
  if (exercises.length === 0) return []
  
  const supabase = await createClient()
  
  const exercisesToInsert = exercises.map((ex, index) => ({
    workout_id: workoutId,
    name: ex.name,
    description: ex.description,
    target_sets: ex.targetSets ?? 3,
    target_reps: ex.targetReps ?? 10,
    target_weight: ex.targetWeight ?? 0,
    sort_order: index
  }))
  
  const { data, error } = await supabase
    .from('exercises')
    .insert(exercisesToInsert)
    .select()
  
  if (error) throw error
  revalidateTag('workouts', 'max')
  return data || []
}

// Workout Session Actions
export async function startWorkoutSession(workoutId: string): Promise<WorkoutSession> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('workout_sessions')
    .insert({ workout_id: workoutId })
    .select('*, workout:workouts(*)')
    .single()
  
  if (error) throw error
  return data
}

export async function getWorkoutSession(id: string): Promise<WorkoutSession | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('workout_sessions')
    .select('*, workout:workouts(*, exercises(*))')
    .eq('id', id)
    .limit(1)
  
  if (error) return null
  
  if (!data || data.length === 0) return null
  return data[0]
}

export async function getActiveSession(): Promise<WorkoutSession | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('workout_sessions')
    .select('*, workout:workouts(*, exercises(*))')
    .is('completed_at', null)
    .order('started_at', { ascending: false })
    .limit(1)
  
  if (error || !data || data.length === 0) return null
  return data[0]
}

export async function completeWorkoutSession(id: string, notes?: string): Promise<WorkoutSession> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('workout_sessions')
    .update({ 
      completed_at: new Date().toISOString(),
      notes 
    })
    .eq('id', id)
    .select()
    .single()
  
  if (error) throw error
  revalidateTag('sessions', 'max')
  return data
}

export async function getSessionHistory(): Promise<WorkoutSession[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('workout_sessions')
    .select('*, workout:workouts(name)')
    .not('completed_at', 'is', null)
    .order('completed_at', { ascending: false })
    .limit(20)
  
  if (error) throw error
  return data || []
}

export async function getSessionDetails(id: string): Promise<{
  session: WorkoutSession
  logs: ExerciseLog[]
} | null> {
  const supabase = await createClient()
  
  // Get session with workout and exercises
  const { data: sessionData, error: sessionError } = await supabase
    .from('workout_sessions')
    .select('*, workout:workouts(*, exercises(*))')
    .eq('id', id)
    .maybeSingle()
  
  if (sessionError || !sessionData) return null
  
  // Get all exercise logs for this session
  const { data: logsData, error: logsError } = await supabase
    .from('exercise_logs')
    .select('*, exercise:exercises(*)')
    .eq('workout_session_id', id)
    .order('exercise_id', { ascending: true })
    .order('set_number', { ascending: true })
  
  if (logsError) return null
  
  return {
    session: sessionData,
    logs: logsData || []
  }
}

// Exercise Log Actions
export async function getExerciseLogs(sessionId: string): Promise<ExerciseLog[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('exercise_logs')
    .select('*, exercise:exercises(*)')
    .eq('workout_session_id', sessionId)
  
  if (error) throw error
  return data || []
}

export async function saveExerciseLog(
  sessionId: string,
  exerciseId: string,
  setNumber: number,
  actualReps: number,
  actualWeight: number,
  completed: boolean = true,
  notes?: string
): Promise<ExerciseLog> {
  const supabase = await createClient()
  
  // Check if a log already exists for this exercise and set in this session
  const { data: existing } = await supabase
    .from('exercise_logs')
    .select('id')
    .eq('workout_session_id', sessionId)
    .eq('exercise_id', exerciseId)
    .eq('set_number', setNumber)
    .maybeSingle()
  
  if (existing) {
    // Update existing log
    const { data, error } = await supabase
      .from('exercise_logs')
      .update({
        actual_reps: actualReps,
        actual_weight: actualWeight,
        completed,
        notes
      })
      .eq('id', existing.id)
      .select()
      .single()
    
    if (error) throw error
    return data
  } else {
    // Create new log
    const { data, error } = await supabase
      .from('exercise_logs')
      .insert({
        workout_session_id: sessionId,
        exercise_id: exerciseId,
        set_number: setNumber,
        actual_reps: actualReps,
        actual_weight: actualWeight,
        completed,
        notes
      })
      .select()
      .single()
    
    if (error) throw error
    return data
  }
}

// Exercise Template Actions
export async function getExerciseTemplates(): Promise<ExerciseTemplate[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('exercise_templates')
    .select('*')
    .order('name', { ascending: true })
  
  if (error) return []
  return data || []
}

export async function createExerciseTemplate(
  name: string,
  description?: string,
  icon?: string
): Promise<ExerciseTemplate> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('exercise_templates')
    .insert({ 
      name, 
      description, 
      icon: icon || 'dumbbell' 
    })
    .select()
    .single()
  
  if (error) throw error
  revalidateTag('exercise_templates', 'max')
  return data
}

export async function updateExerciseTemplate(
  id: string,
  name: string,
  description?: string,
  icon?: string
): Promise<ExerciseTemplate> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('exercise_templates')
    .update({ 
      name, 
      description, 
      icon,
      updated_at: new Date().toISOString() 
    })
    .eq('id', id)
    .select()
    .single()
  
  if (error) throw error
  revalidateTag('exercise_templates', 'max')
  return data
}

export async function deleteExerciseTemplate(id: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('exercise_templates')
    .delete()
    .eq('id', id)
  
  if (error) throw error
  revalidateTag('exercise_templates', 'max')
}
